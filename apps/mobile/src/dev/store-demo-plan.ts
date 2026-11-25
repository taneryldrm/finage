/**
 * DEV ONLY — store-screenshot data (pure, no DB). Loaded only through `require` inside `if (__DEV__)`, so
 * production bundles never contain it. See src/app/dev/store-demo.tsx.
 *
 * Six months ending today: ~45.000 ₺ income and 32.000–38.000 ₺ spending per full month (always net positive),
 * 10 expense categories with several entries each, 2 subscriptions, 1 installment plan, 1 savings goal at 40 %.
 * Amounts are kuruş. A fixed seed keeps the numbers identical between runs, so screenshots can be retaken.
 */

export type WalletKey = 'cash' | 'bank' | 'card';
export type PlanTx = {
  date: Date;
  type: 'expense' | 'income' | 'transfer';
  amount: number;
  wallet: WalletKey;
  toWallet?: WalletKey;
  cat: string | null;
  merchant: string;
  note?: string;
  recurring?: 'rent' | 'salary' | 'internet' | 'phone';
  subscription?: 'netflix' | 'spotify';
  installmentNo?: number;
  goal?: true;
};

export const MONTHS_BACK = 5; // current month + 5 previous = 6 months
export const RENT = 1_550_000;
export const SALARY = 4_250_000;
export const INTERNET = 44_990;
export const PHONE = 38_990;
export const NETFLIX_OLD = 18_999;
export const NETFLIX = 22_999;
export const SPOTIFY = 9_999;
/** Netflix raised its price this many months ago (feeds the coach's price-increase card). */
export const NETFLIX_RAISE_BACK = 2;
/** 8 × 1.800 ₺ starting MONTHS_BACK months ago: 6 paid by now, 2 still ahead. */
export const INSTALLMENT = { merchant: 'MediaMarkt', note: 'Robot süpürge', total: 1_440_000, count: 8, firstBack: MONTHS_BACK };
/** ATM withdrawal per month, covers the cash wallet's spending. */
export const ATM = 300_000;
export const GOAL = { name: 'Tatil', emoji: '🏖️', target: 6_000_000, perMonth: 480_000, months: 5 }; // 5 × 4.800 = 24.000 ₺ = 40 %

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildStoreDemoPlan(now: Date): PlanTx[] {
  const rand = rng(20261125);
  const between = (min: number, max: number) => Math.round(min + (max - min) * rand());
  /** Lira amount with kuruş, like a real receipt (₺ in, kuruş out). */
  const kurus = (min: number, max: number) => between(min * 100, max * 100);
  /** Whole-lira amount ending in ,90 / ,00 / ,50 — menus and tickets. */
  const lira = (min: number, max: number) => between(min, max) * 100 - [10, 0, 50][between(0, 2)];

  const out: PlanTx[] = [];
  const y = now.getFullYear();
  const m = now.getMonth();

  for (let back = MONTHS_BACK; back >= 0; back--) {
    const first = new Date(y, m - back, 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cal = first.getMonth(); // 0 = Ocak
    const rows: PlanTx[] = [];
    const add = (day: number, hour: number, t: Omit<PlanTx, 'date'>) => rows.push({ ...t, date: new Date(first.getFullYear(), cal, Math.min(day, last), hour, between(0, 59)) });
    const exp = (day: number, hour: number, cat: string, merchant: string, amount: number, wallet: WalletKey, extra: Partial<PlanTx> = {}) =>
      add(day, hour, { type: 'expense', cat, merchant, amount, wallet, ...extra });

    // Income — salary on the 1st, freelance work in most months.
    add(1, 9, { type: 'income', cat: 'salary', merchant: 'Maaş', amount: SALARY, wallet: 'bank', recurring: 'salary' });
    if (back % 3 !== 1) add(20, 18, { type: 'income', cat: 'side_income', merchant: 'Freelance proje', amount: lira(2_600, 4_200), wallet: 'bank' });

    // Rent & bills (bank account).
    exp(1, 10, 'rent', 'Kira', RENT, 'bank', { recurring: 'rent' });
    exp(8, 11, 'bills', 'Elektrik', kurus(590, 860), 'bank');
    const gas = cal === 11 || cal <= 1 ? [1_550, 2_100] : cal === 2 || cal === 10 ? [850, 1_200] : [280, 420]; // winter heating
    exp(10, 11, 'bills', 'Doğalgaz', kurus(gas[0], gas[1]), 'bank');
    exp(12, 9, 'bills', 'İnternet', INTERNET, 'bank', { recurring: 'internet' });
    exp(14, 9, 'bills', 'Turkcell', PHONE, 'bank', { recurring: 'phone' });
    exp(16, 11, 'bills', 'Su', kurus(210, 310), 'bank');

    // Groceries.
    const markets: [number, string, WalletKey, number, number][] = [
      [3, 'Migros', 'card', 1_050, 1_450],
      [6, 'A101', 'card', 380, 620],
      [9, 'BİM', 'cash', 290, 480],
      [12, 'Migros', 'card', 820, 1_250],
      [16, 'Şok', 'cash', 240, 410],
      [19, 'A101', 'card', 420, 680],
      [23, 'Migros', 'card', 900, 1_350],
      [27, 'BİM', 'card', 330, 560],
    ];
    for (const [day, name, w, lo, hi] of markets) exp(day, between(17, 20), 'market', name, kurus(lo, hi), w);

    // Eating out & coffee.
    exp(4, 20, 'food', 'Yemeksepeti', kurus(390, 560), 'card');
    exp(11, 13, 'food', 'Pide salonu', lira(320, 460), 'cash');
    exp(15, 21, 'food', 'Restoran', lira(1_050, 1_450), 'card', { note: back === 1 ? 'Doğum günü yemeği' : undefined });
    exp(22, 20, 'food', 'Trendyol Yemek', kurus(360, 520), 'card');
    exp(26, 20, 'food', 'Yemeksepeti', kurus(410, 590), 'card');
    for (const [day, name] of [[2, 'Starbucks'], [7, 'Kahve Dünyası'], [13, 'Starbucks'], [18, 'Espresso Lab'], [24, 'Kahve Dünyası'], [28, 'Starbucks']] as const)
      exp(day, between(8, 16), 'cafe', name, lira(125, 195), 'cash');

    // Transport.
    for (const day of [2, 12, 22]) exp(day, 8, 'transport', 'İstanbulkart', lira(400, 500) + 10, 'bank');
    exp(9, 23, 'transport', 'BiTaksi', kurus(210, 340), 'card');
    exp(25, 22, 'transport', 'BiTaksi', kurus(190, 310), 'card');
    exp(17, 14, 'transport', 'Otopark', lira(90, 150), 'cash');

    // Subscriptions (card) — Netflix went up NETFLIX_RAISE_BACK months ago.
    exp(7, 6, 'subscriptions', 'Netflix', back > NETFLIX_RAISE_BACK ? NETFLIX_OLD : NETFLIX, 'card', { subscription: 'netflix' });
    exp(19, 6, 'subscriptions', 'Spotify', SPOTIFY, 'card', { subscription: 'spotify' });

    // Fun & health.
    exp(6, 21, 'entertainment', 'Sinema', lira(280, 420), 'card');
    exp(21, 21, 'entertainment', 'Sinema', lira(280, 420), 'card');
    if (back % 2 === 0) exp(13, 20, 'entertainment', 'Konser bileti', lira(950, 1_400), 'card');
    exp(5, 18, 'health', 'Eczane', kurus(180, 420), 'cash');
    if (back % 2 === 1) exp(24, 12, 'health', 'Eczane', kurus(150, 330), 'card');
    if (back === 3) exp(18, 15, 'health', 'Diş hekimi', 250_000, 'card', { note: 'Dolgu' });

    // Installment (card), one per month from INSTALLMENT.firstBack months ago.
    const no = INSTALLMENT.firstBack - back + 1;
    if (no >= 1) exp(3, 15, 'electronics', INSTALLMENT.merchant, INSTALLMENT.total / INSTALLMENT.count, 'card', { installmentNo: no, note: no === 1 ? INSTALLMENT.note : undefined });

    // Money moves (not spending): ATM cash, card statement payment, goal savings.
    add(5, 12, { type: 'transfer', cat: null, merchant: 'Para çekme', amount: ATM, wallet: 'bank', toWallet: 'cash' });
    if (back >= 1 && back <= GOAL.months) add(2, 10, { type: 'transfer', cat: 'goal_contribution', merchant: `Hedef: ${GOAL.name}`, amount: GOAL.perMonth, wallet: 'bank', goal: true });

    // Nothing after this moment, except installments: those are written for every month up front.
    out.push(...rows.filter((r) => r.date <= now || r.installmentNo));
  }

  // Card statement: on the 9th, pay last month's card spending in full from the bank account.
  for (let back = MONTHS_BACK - 1; back >= 0; back--) {
    const prev = new Date(y, m - back - 1, 1);
    const spent = out
      .filter((r) => r.wallet === 'card' && r.type === 'expense' && r.date.getFullYear() === prev.getFullYear() && r.date.getMonth() === prev.getMonth())
      .reduce((s, r) => s + r.amount, 0);
    const date = new Date(y, m - back, 9, 10, 15);
    if (date <= now) out.push({ date, type: 'transfer', cat: null, merchant: 'Kart ödemesi', amount: spent, wallet: 'bank', toWallet: 'card' });
  }

  // The remaining installment(s) are already on the card (as createInstallments does), dated in the coming month(s).
  for (let no = INSTALLMENT.firstBack + 2; no <= INSTALLMENT.count; no++) {
    const ahead = no - INSTALLMENT.firstBack - 1;
    out.push({ date: new Date(y, m + ahead, 3, 15, 0), type: 'expense', cat: 'electronics', merchant: INSTALLMENT.merchant, amount: INSTALLMENT.total / INSTALLMENT.count, wallet: 'card', installmentNo: no });
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}
