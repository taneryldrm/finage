/**
 * End-of-day price sources (docs/06 §4). Every value is TRY per unit.
 * ⚠️ Terms of use for each source must be confirmed and logged in docs/13 before launch.
 */

const FX = ['USD', 'EUR', 'GBP', 'CHF'] as const;
const TROY_OUNCE_G = 31.1034768;

/** Standard Turkish gold coins: gross weight (g) × 22 ayar (0.916). Approximate market value. */
export const GOLD_COINS = {
  XAU_CEYREK: 1.754 * 0.916,
  XAU_YARIM: 3.508 * 0.916,
  XAU_TAM: 7.016 * 0.916,
  XAU_CUMHURIYET: 7.216 * 0.916,
} as const;

export const CRYPTO = ['bitcoin', 'ethereum', 'solana', 'tether'] as const;

async function get(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000), headers: { 'User-Agent': 'Finage/1.0', ...init?.headers } });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res;
}

/** TCMB indicative rates (ForexBuying). */
async function tcmb(): Promise<Record<string, number>> {
  const xml = await (await get('https://www.tcmb.gov.tr/kurlar/today.xml')).text();
  const out: Record<string, number> = {};
  for (const code of FX) {
    const block = xml.match(new RegExp(`<Currency[^>]*CurrencyCode="${code}"[\\s\\S]*?</Currency>`))?.[0];
    const unit = Number(block?.match(/<Unit>(\d+)<\/Unit>/)?.[1] ?? 1);
    const buy = Number(block?.match(/<ForexBuying>([\d.]+)<\/ForexBuying>/)?.[1]);
    if (buy > 0) out[code] = buy / unit;
  }
  if (!out.USD) throw new Error('tcmb: no USD');
  return out;
}

/** Fallback: ECB reference rates via Frankfurter. */
async function frankfurter(): Promise<Record<string, number>> {
  const j = (await (await get('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR,GBP,CHF')).json()) as {
    rates: Record<string, number>;
  };
  const usdTry = j.rates.TRY;
  if (!usdTry) throw new Error('frankfurter: no TRY');
  return {
    USD: usdTry,
    EUR: usdTry / j.rates.EUR,
    GBP: usdTry / j.rates.GBP,
    CHF: usdTry / j.rates.CHF,
  };
}

export async function fxRates() {
  try {
    return { rates: await tcmb(), source: 'TCMB' };
  } catch {
    return { rates: await frankfurter(), source: 'ECB' };
  }
}

async function metalUsdPerOunce(symbol: 'XAU' | 'XAG') {
  const j = (await (await get(`https://api.gold-api.com/price/${symbol}`)).json()) as { price: number };
  if (!(j.price > 0)) throw new Error(`gold-api: ${symbol}`);
  return j.price;
}

export async function metals(usdTry: number) {
  const [xau, xag] = await Promise.all([metalUsdPerOunce('XAU'), metalUsdPerOunce('XAG')]);
  const gram = (xau * usdTry) / TROY_OUNCE_G;
  return {
    XAU_GRAM: gram,
    ...Object.fromEntries(Object.entries(GOLD_COINS).map(([k, g]) => [k, gram * g])),
    XAG_GRAM: (xag * usdTry) / TROY_OUNCE_G,
  } as Record<string, number>;
}

export async function crypto() {
  const j = (await (
    await get(`https://api.coingecko.com/api/v3/simple/price?ids=${CRYPTO.join(',')}&vs_currencies=try`)
  ).json()) as Record<string, { try: number }>;
  return Object.fromEntries(CRYPTO.filter((id) => j[id]?.try).map((id) => [`CG:${id}`, j[id].try])) as Record<string, number>;
}
