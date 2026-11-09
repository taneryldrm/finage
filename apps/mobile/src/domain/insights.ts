import { addDaysLocal, fromLocalDate, toLocalDate, MONTHS_SHORT } from './period';
import { dative } from './tr';

/**
 * On-device insight rules (docs/05 §4). Code computes every number; AI may only rephrase `body`
 * (number check: ADR-C). Each card carries the metrics it was built from.
 */
export type TxLite = { type: string; amount: number; categoryKey: string | null; categoryName: string | null; merchant: string | null; localDate: string };

export type DigestCard = {
  key: string;
  title: string;
  amount: number;
  sign?: 'expense' | 'income' | 'none';
  bars?: { label: string; value: number; current?: boolean }[];
  barsTitle?: string;
  body: string;
  action?: { label: string; href: string; params?: Record<string, string> };
};

export const weekStart = (d: Date) => {
  const day = (d.getDay() + 6) % 7; // Monday = 0
  return toLocalDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() - day));
};
const dm = (s: string) => {
  const d = fromLocalDate(s);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};
const lira = (k: number) => `${Math.round(k / 100).toLocaleString('tr-TR')} ₺`;

function sumBy(txs: TxLite[], from: string, to: string, pred: (t: TxLite) => boolean = () => true) {
  return txs.filter((t) => t.type === 'expense' && t.localDate >= from && t.localDate < to && pred(t)).reduce((s, t) => s + t.amount, 0);
}

/** Paid once a month: comparing them week to week only produces noise ("Kira harcaman azaldı"). */
const MONTHLY_FIXED = new Set(['rent', 'bills', 'subscriptions', 'education', 'tax']);

/** Weekly digest for the week that starts at `week` (YYYY-MM-DD, Monday). */
export function buildWeeklyDigest(txs: TxLite[], week: string): DigestCard[] {
  const next = addDaysLocal(week, 7);
  const weeks = [-3, -2, -1, 0].map((i) => addDaysLocal(week, i * 7));
  const cards: DigestCard[] = [];
  const thisWeek = sumBy(txs, week, next);
  const lastWeek = sumBy(txs, weeks[2], week);

  // 1) Total
  cards.push({
    key: 'total',
    title: thisWeek >= lastWeek ? 'Önceki haftadan biraz fazla harcadın' : 'Önceki haftadan az harcadın',
    amount: thisWeek,
    bars: weeks.map((w, i) => ({ label: dm(w), value: sumBy(txs, w, addDaysLocal(w, 7)), current: i === 3 })),
    barsTitle: 'Son 4 hafta · haftalık toplamlar',
    body: lastWeek
      ? `Önceki hafta ${lira(lastWeek)} harcamıştın; fark ${lira(Math.abs(thisWeek - lastWeek))}.`
      : 'Önceki hafta için yeterli kayıt yok; birkaç hafta sonra karşılaştırma daha anlamlı olacak.',
  });

  // 2) Anomaly — biggest category jump vs previous 3-week average
  const cats = new Map<string, string>();
  for (const t of txs) if (t.categoryKey && t.categoryName && !MONTHLY_FIXED.has(t.categoryKey)) cats.set(t.categoryKey, t.categoryName);
  let best: { key: string; name: string; now: number; avg: number } | null = null;
  for (const [key, name] of cats) {
    const now = sumBy(txs, week, next, (t) => t.categoryKey === key);
    const avg = (weeks.slice(0, 3).reduce((s, w) => s + sumBy(txs, w, addDaysLocal(w, 7), (t) => t.categoryKey === key), 0)) / 3;
    if (now >= 30000 && avg > 0 && now / avg >= 1.5 && (!best || now - avg > best.now - best.avg)) best = { key, name, now, avg };
  }
  if (best) {
    const b = best;
    const ratio = b.now / b.avg;
    const count = txs.filter((t) => t.type === 'expense' && t.categoryKey === b.key && t.localDate >= week && t.localDate < next).length;
    cards.push({
      key: `anomaly:${b.key}`,
      title: `${b.name} ${ratio >= 1.95 ? `${Math.round(ratio)} katına çıktı` : `%${Math.round((ratio - 1) * 100)} arttı`}`,
      amount: b.now,
      bars: weeks.map((w, i) => ({ label: dm(w), value: sumBy(txs, w, addDaysLocal(w, 7), (t) => t.categoryKey === b.key), current: i === 3 })),
      barsTitle: `Son 4 hafta · ${b.name}`,
      body: `Bu hafta ${count} kez ${b.name.toLocaleLowerCase('tr-TR')} harcaması yaptın. Ortalamana dönersen ayda yaklaşık ${lira((b.now - b.avg) * 4)} bırakır.`,
      action: { label: `${dative(b.name)} limit koy`, href: '/limits/new' },
    });
  }

  // 3) Frequent small purchases
  const small = txs.filter((t) => t.type === 'expense' && t.localDate >= week && t.localDate < next && t.amount <= 25000);
  if (small.length >= 5) {
    cards.push({
      key: 'frequent_small',
      title: 'Küçük ama sık',
      amount: small.reduce((s, t) => s + t.amount, 0),
      body: `Bu hafta 250 ₺ altı ${small.length} harcama yaptın. Tek tek küçük, toplamda dikkat çekici.`,
    });
  }

  // 4) Positive — largest decrease
  let pos: { name: string; diff: number } | null = null;
  for (const [key, name] of cats) {
    const now = sumBy(txs, week, next, (t) => t.categoryKey === key);
    const prev = sumBy(txs, weeks[2], week, (t) => t.categoryKey === key);
    if (prev - now >= 20000 && (!pos || prev - now > pos.diff)) pos = { name, diff: prev - now };
  }
  if (pos) cards.push({ key: 'positive', title: `${pos.name} harcaman azaldı`, amount: pos.diff, sign: 'none', body: `${pos.name} için geçen haftaya göre ${lira(pos.diff)} daha az harcadın. Böyle devam!` });

  return cards.slice(0, 5);
}

/** Inflation lens (COACH-03): split a category's month-over-month change into price vs. quantity effect. */
export function inflationLens(txs: TxLite[], categoryKey: string, prevFrom: string, curFrom: string, curTo: string) {
  const inRange = (from: string, to: string) => txs.filter((t) => t.type === 'expense' && t.categoryKey === categoryKey && t.localDate >= from && t.localDate < to);
  const prev = inRange(prevFrom, curFrom);
  const cur = inRange(curFrom, curTo);
  const total = (l: TxLite[]) => l.reduce((s, t) => s + t.amount, 0);
  const prevTotal = total(prev);
  const curTotal = total(cur);
  const prevAvg = prev.length ? prevTotal / prev.length : 0;
  const curAvg = cur.length ? curTotal / cur.length : 0;
  const priceEffect = Math.max(0, Math.round((curAvg - prevAvg) * prev.length));
  const qtyEffect = Math.max(0, curTotal - prevTotal - priceEffect);
  const merchants = new Map<string, { prev: TxLite[]; cur: TxLite[] }>();
  for (const t of [...prev, ...cur]) {
    const m = t.merchant ?? 'Diğer';
    const e = merchants.get(m) ?? { prev: [], cur: [] };
    (prev.includes(t) ? e.prev : e.cur).push(t);
    merchants.set(m, e);
  }
  return {
    prevTotal,
    curTotal,
    diff: curTotal - prevTotal,
    pct: prevTotal ? ((curTotal - prevTotal) / prevTotal) * 100 : 0,
    priceEffect,
    qtyEffect,
    pricePct: prevAvg ? ((curAvg - prevAvg) / prevAvg) * 100 : 0,
    qtyPct: prev.length ? ((cur.length - prev.length) / prev.length) * 100 : 0,
    prevBasket: Math.round(prevAvg),
    curBasket: Math.round(curAvg),
    visitsDiff: cur.length - prev.length,
    merchants: [...merchants.entries()].map(([name, e]) => ({
      name,
      prevBasket: e.prev.length ? Math.round(total(e.prev) / e.prev.length) : 0,
      curBasket: e.cur.length ? Math.round(total(e.cur) / e.cur.length) : 0,
      visits: e.cur.length,
      visitsDiff: e.cur.length - e.prev.length,
    })),
  };
}
