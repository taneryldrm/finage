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

/** Built-in catalog. The full TEFAS fund list comes from the price service (fetchFunds); any BIST ticker can be added by code. */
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
  { code: 'CG:binancecoin', name: 'BNB', type: 'crypto', unit: 'coin', unitLabel: 'BNB' },
  { code: 'CG:ripple', name: 'XRP', type: 'crypto', unit: 'coin', unitLabel: 'XRP' },
  { code: 'CG:usd-coin', name: 'USD Coin', type: 'crypto', unit: 'coin', unitLabel: 'USDC' },
  { code: 'CG:cardano', name: 'Cardano', type: 'crypto', unit: 'coin', unitLabel: 'ADA' },
  { code: 'CG:dogecoin', name: 'Dogecoin', type: 'crypto', unit: 'coin', unitLabel: 'DOGE' },
  { code: 'CG:tron', name: 'TRON', type: 'crypto', unit: 'coin', unitLabel: 'TRX' },
  { code: 'CG:avalanche-2', name: 'Avalanche', type: 'crypto', unit: 'coin', unitLabel: 'AVAX' },
  { code: 'CG:polkadot', name: 'Polkadot', type: 'crypto', unit: 'coin', unitLabel: 'DOT' },
  { code: 'CG:chainlink', name: 'Chainlink', type: 'crypto', unit: 'coin', unitLabel: 'LINK' },
  { code: 'CG:litecoin', name: 'Litecoin', type: 'crypto', unit: 'coin', unitLabel: 'LTC' },
  { code: 'CG:shiba-inu', name: 'Shiba Inu', type: 'crypto', unit: 'coin', unitLabel: 'SHIB' },
  { code: 'CG:the-open-network', name: 'Toncoin', type: 'crypto', unit: 'coin', unitLabel: 'TON' },
  { code: 'CG:sui', name: 'Sui', type: 'crypto', unit: 'coin', unitLabel: 'SUI' },
  { code: 'CG:pepe', name: 'Pepe', type: 'crypto', unit: 'coin', unitLabel: 'PEPE' },
  { code: 'CG:stellar', name: 'Stellar', type: 'crypto', unit: 'coin', unitLabel: 'XLM' },
  { code: 'CG:near', name: 'NEAR Protocol', type: 'crypto', unit: 'coin', unitLabel: 'NEAR' },
  { code: 'TEFAS:AFT', name: 'AFT', detail: 'Ak Portföy Yeni Teknolojiler', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:AFA', name: 'AFA', detail: 'Ak Portföy Amerikan Yabancı', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:AFO', name: 'AFO', detail: 'Ak Portföy Altın Fonu', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:AFV', name: 'AFV', detail: 'Ak Portföy Avrupa Yabancı', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:TTE', name: 'TTE', detail: 'İş Portföy BIST Teknoloji', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:IPB', name: 'IPB', detail: 'İstanbul Portföy Birinci Değişken', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:MAC', name: 'MAC', detail: 'Marmara Capital Hisse', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'TEFAS:YAY', name: 'YAY', detail: 'Yapı Kredi Yabancı Teknoloji', type: 'fund', unit: 'share', unitLabel: 'adet' },
  { code: 'BIST:AEFES', name: 'AEFES', detail: 'Anadolu Efes', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:AGHOL', name: 'AGHOL', detail: 'Anadolu Grubu Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:AKBNK', name: 'AKBNK', detail: 'Akbank', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:AKSEN', name: 'AKSEN', detail: 'Aksa Enerji', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ALARK', name: 'ALARK', detail: 'Alarko Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ARCLK', name: 'ARCLK', detail: 'Arçelik', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ASELS', name: 'ASELS', detail: 'Aselsan', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ASTOR', name: 'ASTOR', detail: 'Astor Enerji', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:BIMAS', name: 'BIMAS', detail: 'BİM Mağazalar', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:BRSAN', name: 'BRSAN', detail: 'Borusan Boru', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:CCOLA', name: 'CCOLA', detail: 'Coca-Cola İçecek', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:CIMSA', name: 'CIMSA', detail: 'Çimsa', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:DOAS', name: 'DOAS', detail: 'Doğuş Otomotiv', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:DOHOL', name: 'DOHOL', detail: 'Doğan Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:EKGYO', name: 'EKGYO', detail: 'Emlak Konut GYO', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ENJSA', name: 'ENJSA', detail: 'Enerjisa Enerji', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ENKAI', name: 'ENKAI', detail: 'Enka İnşaat', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:EREGL', name: 'EREGL', detail: 'Ereğli Demir Çelik', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:FROTO', name: 'FROTO', detail: 'Ford Otosan', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:GARAN', name: 'GARAN', detail: 'Garanti BBVA', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:GESAN', name: 'GESAN', detail: 'Girişim Elektrik', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:GUBRF', name: 'GUBRF', detail: 'Gübre Fabrikaları', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:HALKB', name: 'HALKB', detail: 'Halkbank', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:HEKTS', name: 'HEKTS', detail: 'Hektaş', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ISCTR', name: 'ISCTR', detail: 'İş Bankası (C)', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ISMEN', name: 'ISMEN', detail: 'İş Yatırım', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:KCHOL', name: 'KCHOL', detail: 'Koç Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:KONTR', name: 'KONTR', detail: 'Kontrolmatik', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:KRDMD', name: 'KRDMD', detail: 'Kardemir (D)', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:LOGO', name: 'LOGO', detail: 'Logo Yazılım', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:MAVI', name: 'MAVI', detail: 'Mavi Giyim', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:MGROS', name: 'MGROS', detail: 'Migros', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:MPARK', name: 'MPARK', detail: 'MLP Sağlık', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ODAS', name: 'ODAS', detail: 'Odaş Elektrik', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:OTKAR', name: 'OTKAR', detail: 'Otokar', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:OYAKC', name: 'OYAKC', detail: 'Oyak Çimento', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:PETKM', name: 'PETKM', detail: 'Petkim', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:PGSUS', name: 'PGSUS', detail: 'Pegasus', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SAHOL', name: 'SAHOL', detail: 'Sabancı Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SASA', name: 'SASA', detail: 'Sasa Polyester', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SISE', name: 'SISE', detail: 'Şişecam', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SKBNK', name: 'SKBNK', detail: 'Şekerbank', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SMRTG', name: 'SMRTG', detail: 'Smart Güneş', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:SOKM', name: 'SOKM', detail: 'Şok Marketler', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TABGD', name: 'TABGD', detail: 'TAB Gıda', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TAVHL', name: 'TAVHL', detail: 'TAV Havalimanları', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TCELL', name: 'TCELL', detail: 'Turkcell', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:THYAO', name: 'THYAO', detail: 'Türk Hava Yolları', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TKFEN', name: 'TKFEN', detail: 'Tekfen Holding', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TOASO', name: 'TOASO', detail: 'Tofaş', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TSKB', name: 'TSKB', detail: 'TSKB', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TTKOM', name: 'TTKOM', detail: 'Türk Telekom', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TTRAK', name: 'TTRAK', detail: 'Türk Traktör', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TUPRS', name: 'TUPRS', detail: 'Tüpraş', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:TURSG', name: 'TURSG', detail: 'Türkiye Sigorta', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ULKER', name: 'ULKER', detail: 'Ülker', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:VAKBN', name: 'VAKBN', detail: 'VakıfBank', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:VESTL', name: 'VESTL', detail: 'Vestel', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:YKBNK', name: 'YKBNK', detail: 'Yapı Kredi', type: 'stock', unit: 'share', unitLabel: 'lot' },
  { code: 'BIST:ZOREN', name: 'ZOREN', detail: 'Zorlu Enerji', type: 'stock', unit: 'share', unitLabel: 'lot' },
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
