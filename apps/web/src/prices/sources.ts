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

export const CRYPTO = [
  'bitcoin', 'ethereum', 'solana', 'tether', 'binancecoin', 'ripple', 'usd-coin', 'cardano', 'dogecoin', 'tron',
  'avalanche-2', 'polkadot', 'chainlink', 'litecoin', 'shiba-inu', 'the-open-network', 'sui', 'pepe', 'stellar', 'near',
] as const;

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

// ---- TEFAS (funds) -----------------------------------------------------------------------------------------
// The legacy /api/DB/Bind* endpoints were retired in 2026; /api/funds/* takes a plain JSON POST (no cookies).
const BROWSER_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const TEFAS_KINDS = ['YAT', 'EMK', 'BYF'] as const; // yatırım fonları, BES (emeklilik), borsa yatırım fonları
const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');

export type FundInfo = { code: string; name: string; kind: (typeof TEFAS_KINDS)[number] };

/** Latest price of every TEFAS fund (one call per fund kind, last 6 days so weekends/holidays still have a price). */
export async function tefas(): Promise<{ prices: Record<string, number>; funds: FundInfo[] }> {
  const end = new Date();
  const start = new Date(end.getTime() - 6 * 86_400_000);
  const prices: Record<string, number> = {};
  const latest: Record<string, string> = {};
  const funds = new Map<string, FundInfo>();
  await Promise.all(
    TEFAS_KINDS.map(async (kind) => {
      const res = await get('https://www.tefas.gov.tr/api/funds/fonGnlBlgSiraliGetir', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://www.tefas.gov.tr',
          Referer: 'https://www.tefas.gov.tr/tr/fon-verileri',
          'User-Agent': BROWSER_UA,
        },
        body: JSON.stringify({
          fonTipi: kind, fonKodu: '', aramaMetni: null, fonTurKod: null, fonGrubu: null, sfonTurKod: null,
          fonTurAciklama: null, kurucuKod: null, basTarih: ymd(start), bitTarih: ymd(end), basSira: 1, bitSira: 20_000, dil: 'TR',
        }),
      });
      const j = (await res.json()) as { resultList?: { fonKodu: string; fonUnvan: string; tarih: string; fiyat: number }[] | null };
      for (const r of j.resultList ?? []) {
        // Prices are stored in kuruş; a few micro-priced funds (e.g. 0,0001 ₺) can't be represented, so they stay manual.
        if (!(r.fiyat >= 0.05) || !r.fonKodu) continue;
        const code = `TEFAS:${r.fonKodu.toUpperCase()}`;
        if (!latest[code] || r.tarih > latest[code]) {
          latest[code] = r.tarih;
          prices[code] = r.fiyat;
        }
        funds.set(r.fonKodu, { code: r.fonKodu.toUpperCase(), name: r.fonUnvan, kind });
      }
    }),
  );
  if (Object.keys(prices).length < 100) throw new Error(`tefas: only ${Object.keys(prices).length} funds`);
  return { prices, funds: [...funds.values()].sort((a, b) => a.code.localeCompare(b.code)) };
}

// ---- BIST (stocks) via Yahoo Finance chart API (unofficial, ~15 min delayed) ------------------------------------
export const BIST_RE = /^[A-Z0-9]{3,6}$/;

export async function bistQuote(ticker: string): Promise<number> {
  if (!BIST_RE.test(ticker)) throw new Error('bist: bad ticker');
  // A full browser UA without Yahoo's cookies gets 429; the short one is served. query2 is the same API on another host.
  const path = `/v8/finance/chart/${ticker}.IS?range=1d&interval=1d`;
  const init = { headers: { 'User-Agent': 'Mozilla/5.0' } };
  const res = await get(`https://query1.finance.yahoo.com${path}`, init).catch(() => get(`https://query2.finance.yahoo.com${path}`, init));
  const j = (await res.json()) as { chart?: { result?: { meta?: { regularMarketPrice?: number; currency?: string } }[] } };
  const m = j.chart?.result?.[0]?.meta;
  if (!m?.regularMarketPrice || m.regularMarketPrice <= 0 || (m.currency && m.currency !== 'TRY')) throw new Error(`bist: no price for ${ticker}`);
  return m.regularMarketPrice;
}
