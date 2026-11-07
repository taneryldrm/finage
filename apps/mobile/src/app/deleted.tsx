import { eq, isNotNull, lt } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useEffect } from 'react';
import { Alert, Text, View } from 'react-native';

import { DeletedRow } from '@/components/deleted-row';
import { Group } from '@/components/group';
import { Page } from '@/components/page';
import { SecondaryButton } from '@/components/secondary-button';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { goals, transactions, wallets } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { shortDate } from '@/domain/period';
import { type, useTheme } from '@/theme';

const KEEP_DAYS = 30;
const left = (iso: string) => Math.max(0, KEEP_DAYS - Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));

/** SET-12 — Son silinenler (30-day soft delete, docs/07 §1). */
export default function Deleted() {
  const { colors } = useTheme();
  const d = useDb();
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString();
  useEffect(() => {
    d.delete(transactions).where(lt(transactions.deletedAt, cutoff)).catch(() => {});
    d.delete(goals).where(lt(goals.deletedAt, cutoff)).catch(() => {});
  }, [d, cutoff]);
  const { data: tx } = useLiveQuery(d.select().from(transactions).where(isNotNull(transactions.deletedAt)));
  const { data: gs } = useLiveQuery(d.select().from(goals).where(isNotNull(goals.deletedAt)));
  const { data: ws } = useLiveQuery(d.select().from(wallets).where(isNotNull(wallets.deletedAt)));
  const purgeAll = () =>
    Alert.alert('Tümünü kalıcı sil', 'Bu kayıtlar geri getirilemez.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Kalıcı sil',
        style: 'destructive',
        onPress: async () => {
          await d.delete(transactions).where(isNotNull(transactions.deletedAt));
          await d.delete(goals).where(isNotNull(goals.deletedAt));
          await d.delete(wallets).where(isNotNull(wallets.deletedAt));
        },
      },
    ]);
  const empty = !tx.length && !gs.length && !ws.length;
  return (
    <Page>
      <TopBar title="Son silinenler" />
      <Text style={[type.note, { color: colors.textSecondary }]}>Silinen kayıtlar 30 gün burada kalır, sonra kalıcı olarak silinir.</Text>
      {tx.length ? (
        <Group title="İşlemler" count={String(tx.length)}>
          {tx.map((t) => (
            <DeletedRow
              key={t.id}
              title={t.merchantNormalized ?? (t.type === 'income' ? 'Gelir' : 'Gider')}
              meta={`${t.type === 'income' ? '+' : '−'}${formatMoney(t.amountMinor)} · ${shortDate(t.localDate)} · ${left(t.deletedAt!)} gün kaldı`}
              onRestore={() => d.update(transactions).set({ deletedAt: null }).where(eq(transactions.id, t.id))}
            />
          ))}
        </Group>
      ) : null}
      {gs.length ? (
        <Group title="Hedefler" count={String(gs.length)}>
          {gs.map((g) => (
            <DeletedRow key={g.id} title={g.name} meta={`${formatMoney(g.targetMinor, { cents: false })} hedef · ${left(g.deletedAt!)} gün kaldı`} onRestore={() => d.update(goals).set({ deletedAt: null }).where(eq(goals.id, g.id))} />
          ))}
        </Group>
      ) : null}
      {ws.length ? (
        <Group title="Cüzdanlar" count={String(ws.length)}>
          {ws.map((w) => (
            <DeletedRow key={w.id} title={w.name} meta={`${left(w.deletedAt!)} gün kaldı`} onRestore={() => d.update(wallets).set({ deletedAt: null }).where(eq(wallets.id, w.id))} />
          ))}
        </Group>
      ) : null}
      {empty ? (
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Son 30 günde silinen bir şey yok.</Text>
      ) : (
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton label="Tümünü kalıcı sil" tone="danger" onPress={purgeAll} />
        </View>
      )}
    </Page>
  );
}
