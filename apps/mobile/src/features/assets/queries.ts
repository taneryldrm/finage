import { asc, desc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { assets, assetTrades, prices } from '@/db/schema';
import { catalogByCode, holding, valueOf, type AssetType } from '@/domain/assets';

export type AssetView = {
  id: string;
  code: string;
  name: string;
  type: AssetType;
  unitLabel: string;
  qty: number;
  cost: number;
  avgUnitCost: number;
  price: number;
  priceAsOf: string | null;
  value: number;
  pnl: number;
  pnlPct: number;
};

/** Holdings with latest price (server price cache → manual price → last trade price). */
export function useAssets(): AssetView[] {
  const d = useDb();
  const { data: rows } = useLiveQuery(d.select().from(assets).where(isNull(assets.deletedAt)).orderBy(asc(assets.sortOrder)));
  const { data: trades } = useLiveQuery(d.select().from(assetTrades).where(isNull(assetTrades.deletedAt)).orderBy(asc(assetTrades.localDate)));
  const { data: px } = useLiveQuery(d.select().from(prices).orderBy(desc(prices.asOf)));

  return rows
    .map((a) => {
      const ts = trades.filter((t) => t.assetId === a.id);
      const h = holding(ts);
      const latest = px.find((p) => p.code === a.code);
      const lastTrade = ts[ts.length - 1];
      const price = latest?.priceMinor ?? a.manualPriceMinor ?? lastTrade?.unitPriceMinor ?? 0;
      const value = valueOf(h.qty, price);
      const pnl = value - h.cost;
      return {
        id: a.id,
        code: a.code,
        name: a.name,
        type: a.type,
        unitLabel: catalogByCode(a.code)?.unitLabel ?? 'adet',
        qty: h.qty,
        cost: h.cost,
        avgUnitCost: h.avgUnitCost,
        price,
        priceAsOf: latest?.asOf ?? null,
        value,
        pnl,
        pnlPct: h.cost ? (pnl / h.cost) * 100 : 0,
      };
    })
    .filter((a) => a.qty > 0);
}

export function useAssetTrades(assetId: string) {
  const d = useDb();
  return useLiveQuery(d.select().from(assetTrades).where(eq(assetTrades.assetId, assetId)).orderBy(asc(assetTrades.localDate)), [assetId]).data;
}

export function usePriceHistory(code: string) {
  const d = useDb();
  return useLiveQuery(d.select().from(prices).where(eq(prices.code, code)).orderBy(asc(prices.asOf)), [code]).data;
}
