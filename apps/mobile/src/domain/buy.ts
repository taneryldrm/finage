/**
 * "Alsam mı?" impact math (docs/03 M13). All numbers here; AI only adds a sentence later (ADR-C).
 */
export type BuyInput = {
  price: number;
  installments: number | null;
  remaining: number; // period income − expense
  monthlyIncome: number | null;
  goal: { name: string; monthlyPace: number } | null;
  daysLeft: number;
};

const INCOME_MID: Record<string, number> = {
  lt25k: 2000000,
  '25_45k': 3500000,
  '45_70k': 5750000,
  '70_100k': 8500000,
  '100_150k': 12500000,
  gt150k: 17500000,
};
export const incomeFromRange = (r: string | null | undefined) => (r && INCOME_MID[r]) || null;

export function analyzeBuy(i: BuyInput) {
  const firstPayment = i.installments ? Math.ceil(i.price / i.installments) : i.price;
  const after = i.remaining - firstPayment;
  const budgetPct = i.remaining > 0 ? Math.round((firstPayment / i.remaining) * 100) : null;
  const goalDelayDays = i.goal && i.goal.monthlyPace > 0 ? Math.round((i.price / i.goal.monthlyPace) * 30) : null;
  const hourly = i.monthlyIncome ? i.monthlyIncome / 160 : null;
  const laborHours = hourly ? Math.round(i.price / hourly) : null;
  const dailyAfter = Math.floor(after / Math.max(1, i.daysLeft));
  return {
    firstPayment,
    after,
    budgetPct,
    goalDelayDays,
    laborHours,
    turnsNegative: i.remaining >= 0 && after < 0,
    dailyAfter,
    secondHand: Math.round((i.price * 0.6) / 50000) * 50000,
    threeInstallments: Math.ceil(i.price / 3 / 10000) * 10000,
  };
}
