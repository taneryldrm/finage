/** Money is stored as integer kuruş (docs/06 §8.1). */
export type Kurus = number;

export const toKurus = (lira: number): Kurus => Math.round(lira * 100);

const group = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Splits an amount into the Figma "big + small" parts: "−1.284" and ",50 ₺".
 * `sign`: 'expense' → "−", 'income' → "+", 'none' → no sign.
 */
export function splitMoney(amount: Kurus, sign: 'expense' | 'income' | 'none' = 'none') {
  const abs = Math.abs(amount);
  const lira = Math.floor(abs / 100);
  const kurus = abs % 100;
  const prefix = sign === 'expense' ? '−' : sign === 'income' ? '+' : amount < 0 ? '−' : '';
  return { whole: `${prefix}${group(lira)}`, fraction: `,${kurus.toString().padStart(2, '0')} ₺` };
}

/** "1.284,50 ₺" */
export function formatMoney(amount: Kurus, opts: { sign?: 'expense' | 'income' | 'none'; cents?: boolean } = {}) {
  if (opts.cents === false) {
    // Round to the nearest lira (not truncate) so shown parts add up: 28.173,49 + 16.826,51 → 28.173 + 16.827.
    const { whole } = splitMoney(Math.round(amount / 100) * 100, opts.sign);
    return `${whole} ₺`;
  }
  const { whole, fraction } = splitMoney(amount, opts.sign);
  return `${whole}${fraction}`;
}

/**
 * Parses Turkish-formatted numbers: "450", "1.284", "1.284,50", "1284,5", "1284.50", "2,5k", "3 bin".
 * Returns kuruş or null.
 */
export function parseAmount(raw: string): Kurus | null {
  let s = raw.trim().toLocaleLowerCase('tr-TR').replace(/\s*(₺|tl|lira)$/, '');
  let mult = 1;
  const k = s.match(/^(.*?)(\s*k|\s*bin)$/);
  if (k) {
    s = k[1].trim();
    mult = 1000;
  }
  if (!/^\d[\d.,]*$/.test(s)) return null;
  let normalized: string;
  if (s.includes(',')) {
    // Turkish: dots = thousands, comma = decimals
    normalized = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    normalized = s.replace(/\./g, ''); // 1.284 → thousands
  } else {
    normalized = s; // 1284.50 → decimal point
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * mult * 100);
}
