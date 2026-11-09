import { formatMoney } from './money';
import { addDaysLocal, fromLocalDate } from './period';

/** Local notification planning (SET-03, docs/03 M16). Pure: no Expo imports, so it stays testable. */

export type NotifPrefs = {
  weekly: boolean;
  daily: boolean;
  limits: boolean;
  cardDue: boolean;
  subs: boolean;
  recurring: boolean;
  debts: boolean;
  quiet: [string, string];
};

export type UpcomingLite = {
  key: string;
  kind: 'recurring' | 'subscription' | 'card' | 'installment' | 'debt';
  type: 'expense' | 'income';
  title: string;
  date: string;
  amount: number;
  href: string;
};

/** "Alsam mı?" decisions the user asked to be reminded about. */
export type BuyLite = { id: string; item: string; price: number; remindAt: string };

export type PlannedNotif = { id: string; at: Date; title: string; body: string; url: string };

/** iOS keeps at most 64 pending local notifications; leave room for the weekly repeat. */
const MAX_PLANNED = 60;
const REMIND_HOUR = 10;
const DAILY_HOUR = 21;

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

/** Moves `at` to the end of the quiet window when it falls inside it (window may wrap midnight). */
export function outsideQuiet(at: Date, quiet: [string, string]): Date {
  const [qs, qe] = quiet.map(minutes);
  if (qs === qe) return at;
  const t = at.getHours() * 60 + at.getMinutes();
  const inside = qs < qe ? t >= qs && t < qe : t >= qs || t < qe;
  if (!inside) return at;
  const out = new Date(at);
  out.setHours(Math.floor(qe / 60), qe % 60, 0, 0);
  if (out <= at) out.setDate(out.getDate() + 1);
  return out;
}

const at = (localDate: string, hour: number) => {
  const d = fromLocalDate(localDate);
  d.setHours(hour, 0, 0, 0);
  return d;
};

function forUpcoming(u: UpcomingLite, p: NotifPrefs): PlannedNotif | null {
  const amount = formatMoney(u.amount);
  switch (u.kind) {
    case 'card':
      return p.cardDue ? { id: u.key, at: at(addDaysLocal(u.date, -2), REMIND_HOUR), title: 'Kart son ödemesi 2 gün sonra', body: `${amount} ödenecek`, url: u.href } : null;
    case 'subscription':
      return p.subs ? { id: u.key, at: at(addDaysLocal(u.date, -2), REMIND_HOUR), title: `${u.title} 2 gün sonra yenileniyor`, body: amount, url: u.href } : null;
    case 'recurring':
    case 'installment':
      return p.recurring
        ? { id: u.key, at: at(u.date, REMIND_HOUR), title: u.type === 'income' ? `Bugün beklenen: ${u.title}` : `Bugün ödeme: ${u.title}`, body: u.kind === 'installment' ? `Taksit · ${amount}` : amount, url: u.href }
        : null;
    case 'debt':
      return p.debts ? { id: u.key, at: at(addDaysLocal(u.date, -1), REMIND_HOUR), title: 'Yarın vade günü', body: `${u.title} · ${amount}`, url: u.href } : null;
  }
}

/**
 * Builds the dated (one-shot) notifications for the next weeks. The weekly summary is a repeating trigger and is
 * scheduled separately; limit alerts fire immediately when crossed (see `limitAlerts`).
 */
export function planNotifications(input: { now: Date; today: string; prefs: NotifPrefs; upcoming: UpcomingLite[]; loggedToday: boolean; buys?: BuyLite[] }): PlannedNotif[] {
  const { now, today, prefs, upcoming, loggedToday, buys = [] } = input;
  const out: PlannedNotif[] = [];

  for (const u of upcoming) {
    const n = forUpcoming(u, prefs);
    if (n) out.push({ ...n, at: outsideQuiet(n.at, prefs.quiet) });
  }

  for (const b of buys) {
    // The user explicitly asked for this one ("Sonra hatırlat"), so it is not tied to a category switch.
    out.push({ id: `buy:${b.id}`, at: outsideQuiet(new Date(b.remindAt), prefs.quiet), title: `Hâlâ istiyor musun? ${b.item}`, body: `${formatMoney(b.price, { cents: false })} · Alsam mı? kararını ver`, url: '/buy/history' });
  }

  if (prefs.daily) {
    for (let i = loggedToday ? 1 : 0; i < 7; i++) {
      const day = addDaysLocal(today, i);
      out.push({ id: `daily:${day}`, at: outsideQuiet(at(day, DAILY_HOUR), prefs.quiet), title: 'Bugünü kaydettin mi?', body: 'Harcamalarını yazmak 10 saniye sürer.', url: '/add' });
    }
  }

  return out
    .filter((n) => n.at.getTime() > now.getTime() + 60_000)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_PLANNED);
}

export type LimitLite = { id: string; name: string; amount: number; spent: number };

/** Limit thresholds crossed this period that have not been announced yet. `fired` maps `${id}:${pct}` → periodKey. */
export function limitAlerts(limits: LimitLite[], periodKey: string, fired: Record<string, string>) {
  const out: { firedKey: string; title: string; body: string; url: string }[] = [];
  for (const l of limits) {
    if (l.amount <= 0) continue;
    const ratio = l.spent / l.amount;
    const pct = ratio >= 1 ? 100 : ratio >= 0.8 ? 80 : 0;
    if (!pct) continue;
    const firedKey = `${l.id}:${pct}`;
    if (fired[firedKey] === periodKey) continue;
    out.push({
      firedKey,
      title: pct === 100 ? `${l.name} limitini aştın` : `${l.name} limitinin %80'indesin`,
      body: `${formatMoney(l.spent, { cents: false })} / ${formatMoney(l.amount, { cents: false })}`,
      url: `/limits/${l.id}`,
    });
  }
  return out;
}
