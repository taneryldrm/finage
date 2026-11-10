/**
 * Output checks (docs/05 §6): every amount / percentage in generated text must exist in the input
 * (rounding allowed), and investment / credit advice is rejected.
 */

/** Collects every number in the input. `*Minor` fields (kuruş) are also added in lira. */
export function inputNumbers(input: unknown, out = new Set<number>()): Set<number> {
  const walk = (v: unknown, key = '') => {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out.add(v);
      if (/minor$/i.test(key)) out.add(v / 100);
    } else if (typeof v === 'string') {
      for (const n of numbersIn(v)) out.add(n.value);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(input);
  return out;
}

type Found = { value: number; kind: 'amount' | 'percent' };

/** Turkish formatted numbers: 12.450,75 ₺ · %16 · 16% · 1.680 ₺ */
export function numbersIn(text: string): Found[] {
  const res: Found[] = [];
  const re = /(%\s?)?(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(\s?(?:₺|TL|%))?/g;
  for (const m of text.matchAll(re)) {
    const value = Number(m[2].replace(/\./g, '').replace(',', '.'));
    const pct = Boolean(m[1]) || m[3]?.trim() === '%';
    const money = /₺|TL/.test(m[3] ?? '') || /\./.test(m[2]);
    if (pct) res.push({ value, kind: 'percent' });
    else if (money) res.push({ value, kind: 'amount' });
  }
  return res;
}

const close = (a: number, b: number, kind: Found['kind']) => {
  const tol = kind === 'percent' ? 0.1 : 0.01;
  return Math.abs(a - b) <= tol || Math.abs(Math.round(b) - a) <= tol || Math.abs(Math.round(b * 10) / 10 - a) <= tol;
};

/**
 * `derived`: also accept sums, differences and percentage ratios of any two input numbers — for conversational
 * answers that compare periods ("geçen aya göre 1.250 ₺ / %12 fazla"). Still rejects numbers with no source.
 */
export function unknownNumbers(output: unknown, input: unknown, opts: { derived?: boolean } = {}): number[] {
  const allowed = [...inputNumbers(input)];
  // Ratios given as 0.16 may be written as %16.
  const scaled = allowed.flatMap((n) => (Math.abs(n) <= 1 ? [n, n * 100] : [n]));
  if (opts.derived) {
    const base = [...new Set(allowed.map(Math.abs))].filter((n) => n > 0).slice(0, 400);
    for (let i = 0; i < base.length; i++)
      for (let j = 0; j < base.length; j++) {
        if (i === j) continue;
        const a = base[i];
        const b = base[j];
        if (i < j) scaled.push(a + b, Math.abs(a - b));
        scaled.push((a / b) * 100, ((a - b) / b) * 100);
      }
  }
  const texts: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') texts.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(output);
  const bad: number[] = [];
  for (const t of texts)
    for (const f of numbersIn(t)) if (!scaled.some((a) => close(f.value, Math.abs(a), f.kind))) bad.push(f.value);
  return bad;
}

const ADVICE = [
  /(hisse|fon|altın|döviz|dolar|euro|kripto|bitcoin|coin)\S*[^.!?]{0,60}\b(almalısın|satmalısın|al\b|sat\b|tutmalısın|alın\b|satın\b)/i,
  /\b(almalısın|satmalısın)\b[^.!?]{0,60}(hisse|fon|altın|döviz|dolar|kripto|bitcoin)/i,
  /kredi çek(meli|in\b|ebilirsin)/i,
  /yatırım yap(malısın|man gerek)/i,
];

export function hasAdvice(output: unknown): boolean {
  const s = JSON.stringify(output);
  return ADVICE.some((r) => r.test(s));
}
