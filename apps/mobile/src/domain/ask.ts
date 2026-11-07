import { DEFAULT_CATEGORIES } from './categories';
import type { TxLite } from './insights';
import { MONTHS, MONTHS_SHORT, toLocalDate } from './period';

/**
 * On-device answers for common questions (docs/05 "Finage'a Sor" tools run on the device).
 * Returns null when the question needs the AI service.
 */
export type Answer = { text: string; chart?: { title: string; bars: { label: string; value: number; current?: boolean }[] } };

const lira = (k: number) => `${Math.round(k / 100).toLocaleString('tr-TR')} ₺`;
const norm = (s: string) => s.toLocaleLowerCase('tr-TR');

function range(q: string, now: Date): { from: string; to: string; label: string; month: number } {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (/geçen ay/.test(q)) return { from: toLocalDate(new Date(y, m - 1, 1)), to: toLocalDate(new Date(y, m, 1)), label: `${MONTHS[(m + 11) % 12]}'de`, month: m - 1 };
  if (/bu hafta/.test(q)) {
    const day = (now.getDay() + 6) % 7;
    return { from: toLocalDate(new Date(y, m, now.getDate() - day)), to: toLocalDate(new Date(y, m, now.getDate() + 1)), label: 'Bu hafta', month: m };
  }
  return { from: toLocalDate(new Date(y, m, 1)), to: toLocalDate(new Date(y, m + 1, 1)), label: 'Bu ay', month: m };
}

export function answerLocally(question: string, txs: TxLite[], now = new Date()): Answer | null {
  const q = norm(question);
  const r = range(q, now);
  const exp = txs.filter((t) => t.type === 'expense');
  const inR = (t: TxLite, from = r.from, to = r.to) => t.localDate >= from && t.localDate < to;

  if (/en çok/.test(q)) {
    const byMerchant = new Map<string, { n: number; s: number }>();
    for (const t of exp.filter((x) => inR(x))) {
      const k = /neye|kategori/.test(q) ? (t.categoryName ?? 'Diğer') : (t.merchant ?? t.categoryName ?? 'Diğer');
      const e = byMerchant.get(k) ?? { n: 0, s: 0 };
      byMerchant.set(k, { n: e.n + 1, s: e.s + t.amount });
    }
    const top = [...byMerchant.entries()].sort((a, b) => b[1].s - a[1].s)[0];
    if (!top) return { text: `${r.label} henüz harcama kaydın yok.` };
    return { text: `${r.label} en çok ${top[0]}: ${top[1].n} kez, ${lira(top[1].s)}.` };
  }

  if (/ne kadar|kaç para|toplam/.test(q)) {
    const cat = DEFAULT_CATEGORIES.find((c) => c.kind === 'expense' && (q.includes(norm(c.name).slice(0, 4)) || c.keywords.some((k) => k.length > 3 && q.includes(k))));
    const merchant = [...new Set(exp.map((t) => t.merchant).filter(Boolean) as string[])].find((mm) => q.includes(norm(mm)));
    const pred = (t: TxLite) => (merchant ? t.merchant === merchant : cat ? t.categoryKey === cat.key : true);
    const list = exp.filter((t) => inR(t) && pred(t));
    const total = list.reduce((s, t) => s + t.amount, 0);
    const name = merchant ?? cat?.name ?? 'toplamda';
    const months = [2, 1, 0].map((b) => {
      const d = new Date(now.getFullYear(), r.month - b, 1);
      const from = toLocalDate(d);
      const to = toLocalDate(new Date(d.getFullYear(), d.getMonth() + 1, 1));
      return { label: MONTHS_SHORT[d.getMonth()], value: exp.filter((t) => inR(t, from, to) && pred(t)).reduce((s, t) => s + t.amount, 0), current: b === 0 };
    });
    const prev = months[1].value;
    const diff = prev ? Math.round(((total - prev) / prev) * 100) : null;
    return {
      text: `${r.label} ${merchant || cat ? `${name} için ` : ''}${lira(total)} harcadın${list.length ? `, ${list.length} işlem` : ''}.${diff !== null && /ay/.test(r.label + q) ? ` Bir önceki aya göre %${Math.abs(diff)} ${diff >= 0 ? 'fazla' : 'az'}.` : ''}`,
      chart: { title: `${merchant ?? cat?.name ?? 'Toplam'} · son 3 ay`, bars: months },
    };
  }
  return null;
}
