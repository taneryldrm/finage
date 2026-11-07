import type { IconName } from '@/components/icon-data';

/** Asset catalog + holding math. Quantities are stored × 10^8 (docs/07 §1). */
export const QTY = 100_000_000;

export type AssetType = 'fx' | 'gold' | 'silver' | 'fund' | 'stock' | 'crypto' | 'other';
export type AssetUnit = 'piece' | 'gram' | 'share' | 'coin';
export type CatalogItem = { code: string; name: string; type: AssetType; unit: AssetUnit; unitLabel: string; detail?: string };

export const ASSET_GROUPS: { key: string; label: string; types: AssetType[]; icon: IconName; color: string; legend: string }[] = [
  { key: 'gold', label: 'Altın', types: ['gold', 'silver'], icon: 'altin', color: '#D6A93B', legend: 'Altın' },
  { key: 'fx', label: 'Döviz', types: ['fx'], icon: 'doviz', color: '#3BA272', legend: 'Döviz' },
  { key: 'fund', label: 'Fon ve hisse', types: ['fund', 'stock'], icon: 'fon', color: '#5B7FD6', legend: 'Fon' },
  { key: 'crypto', label: 'Kripto', types: ['crypto'], icon: 'kripto', color: '#E07B39', legend: 'Kripto' },
  { key: 'other', label: 'Diğer', types: ['other'], icon: 'kalem', color: '#9AA3AD', legend: 'Diğer' },
];
export const STOCK_COLOR = '#8E6BC9';

export const TYPE_ICON: Record<AssetType, IconName> = {
  fx: 'doviz',
  gold: 'altin',
  silver: 'altin',
  fund: 'fon',
  stock: 'hisse',
  crypto: 'kripto',
  other: 'kalem',
};

/** Built-in catalog. Fund/stock lists are refreshed from the price service (docs/06 §4). */
export const CATALOG: CatalogItem[] = [
  { code: 'USD', name: 'Dolar', type: 'fx', unit: 'piece', unitLabel: 'USD' },
  { code: 'EUR', name: 'Euro', type: 'fx', unit: 'piece', unitLabel: 'EUR' },
  { code: 'GBP', name: 'Sterlin', type: 'fx', unit: 'piece', unitLabel: 'GBP' },
  { code: 'CHF', name: 'İsviçre frangı', type: 'fx', unit: 'piece', unitLabel: 'CHF' },
  { code: 'XAU_GRAM', name: 'Gram altın', type: 'gold', unit: 'gram', unitLabel: 'gr' },
  { code: 'XAU_CEYREK', name: 'Çeyrek altın', type: 'gold', unit: 'piece', unitLabel: 'adet' },
  { code: 'XAU_YARIM', name: 'Yarım altın', type: 'gold', unit: 'piece', unitLabel: 'adet' },
  { code: 'XAU_TAM', name: 'Tam altın', type: 'gold', unit: 'piece', unitLabel: 'adet' },
  { code: 'XAU_CUMHURIYET', name: 'Cumhuriyet altını', type: 'gold', unit: 'piece', unitLabel: 'adet' },
  { code: 'XAG_GRAM', name: 'Gram gümüş', type: 'silver', unit: 'gram', unitLabel: 'gr' },
  { code: 'CG:bitcoin', name: 'Bitcoin', type: 'crypto', unit: 'coin', unitLabel: 'BTC' },
  { code: 'CG:ethereum', name: 'Ethereum', type: 'crypto', unit: 'coin', unitLabel: 'ETH' },
  { code: 'CG:solana', name: 'Solana', type: 'crypto', unit: 'coin', unitLabel: 'SOL' },
  { code: 'CG:tether', name: 'Tether', type: 'crypto', unit: 'coin', unitLabel: 'USDT' },
  { code: 'TEFAS:AFT', name: 'AFT', detail: 'Ak Portföy Yeni Teknolojiler', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:AFA', name: 'AFA', detail: 'Ak Portföy Amerikan Yabancı', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:AFO', name: 'AFO', detail: 'Ak Portföy Altın Fonu', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:AFV', name: 'AFV', detail: 'Ak Portföy Avrupa Yabancı', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:TTE', name: 'TTE', detail: 'İş Portföy BIST Teknoloji', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:IPB', name: 'IPB', detail: 'İstanbul Portföy Birinci Değişken', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:MAC', name: 'MAC', detail: 'Marmara Capital Hisse', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:YAY', name: 'YAY', detail: 'Yapı Kredi Yabancı Teknoloji', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'BIST:THYAO', name: 'THYAO', detail: 'Türk Hava Yolları', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ASELS', name: 'ASELS', detail: 'Aselsan', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:BIMAS', name: 'BIMAS', detail: 'BİM Mağazalar', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:KCHOL', name: 'KCHOL', detail: 'Koç Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SISE', name: 'SISE', detail: 'Şişecam', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TUPRS', name: 'TUPRS', detail: 'Tüpraş', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:FROTO', name: 'FROTO', detail: 'Ford Otosan', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:EREGL', name: 'EREGL', detail: 'Ereğli Demir Çelik', type: 'stock', unit: 'share', unitLabel: 'lot' },
];

export const catalogByCode = (code: string) => CATALOG.find((c) => c.code === code);

export type Trade = { side: 'buy' | 'sell'; qty: number; unitPriceMinor: number; feeMinor: number };

/** Weighted-average cost method; realized P/L on sells (docs/07 §2.5). */
export function holding(trades: Trade[]) {
  let qty = 0;
  let cost = 0; // minor units × QTY-scaled qty / QTY
  for (const t of trades) {
    if (t.side === 'buy') {
      cost += (t.qty / QTY) * t.unitPriceMinor + t.feeMinor;
      qty += t.qty;
    } else {
      const avg = qty ? cost / qty : 0;
      cost -= avg * t.qty;
      qty -= t.qty;
    }
  }
  return { qty, cost: Math.round(cost), avgUnitCost: qty ? Math.round((cost * QTY) / qty) : 0 };
}

export const valueOf = (qty: number, priceMinor: number) => Math.round((qty / QTY) * priceMinor);

/** "42", "0,015", "2.000" — Turkish number with up to 8 decimals. */
export function formatQty(qty: number) {
  const n = qty / QTY;
  return n.toLocaleString('tr-TR', { maximumFractionDigits: 8 });
}

export function parseQty(s: string): number | null {
  const n = Number(s.trim().replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * QTY) : null;
}

export const pct = (v: number) => `${v >= 0 ? '+' : '−'}%${Math.abs(Math.round(v))}`;
