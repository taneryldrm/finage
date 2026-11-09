import { and, eq } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { ListRow } from '@/components/list-row';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { Sheet } from '@/components/sheet';
import { Divider } from '@/components/divider';
import { useDb } from '@/db/provider';
import { subscriptions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { dayMonth } from '@/domain/wallets';
import { useDetected } from '@/features/subscriptions/queries';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';
import { dative } from '@/domain/tr';

/** SUB-04 — Abonelik tespiti. */
export default function Detect() {
  const { colors } = useTheme();
  const d = useDb();
  const { merchant } = useLocalSearchParams<{ merchant: string }>();
  const x = useDetected().find((y) => y.merchant === merchant);
  if (!x)
    // Opened without a valid candidate (stale link, already tracked): say so instead of a blank screen.
    return (
      <Sheet title="Abonelik önerisi">
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Bu öneri artık geçerli değil; abonelik zaten takipte ya da yok sayılmış olabilir.</Text>
        <PrimaryButton label="Tamam" onPress={() => router.back()} />
      </Sheet>
    );
  const ignore = async () => {
    const existing = await d.select().from(subscriptions).where(and(eq(subscriptions.merchantNormalized, x.merchant)));
    if (!existing.length)
      await d.insert(subscriptions).values({
        id: uuidv7(),
        name: x.merchant,
        merchantNormalized: x.merchant,
        amountMinor: x.avg,
        cycle: 'monthly',
        nextRenewalDate: toLocalDate(new Date()),
        status: 'ignored',
      });
    router.back();
  };
  const track = () => {
    const last = fromLocalDate(x.txs[0].localDate);
    router.back();
    router.push({
      pathname: '/subscriptions/form',
      params: { merchant: x.merchant, amount: String(x.txs[0].amount / 100).replace('.', ','), next: toLocalDate(new Date(last.getFullYear(), last.getMonth() + 1, last.getDate())) },
    });
  };
  return (
    <Sheet title="Abonelik olabilir mi?">
      <Text style={[type.rowTitle, { color: colors.textPrimary }]}>
        {dative(x.merchant)} son {x.count} ayda her ay ~{formatMoney(x.avg, { cents: false })} ödemişsin. Abonelik olarak takip edeyim mi?
      </Text>
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
        {x.txs.map((t, i) => (
          <View key={t.localDate + i}>
            {i > 0 && <Divider />}
            <ListRow icon="abonelik" title={x.merchant} meta={`${dayMonth(fromLocalDate(t.localDate))}${t.walletName ? ` · ${t.walletName}` : ''}`} value={formatMoney(t.amount)} />
          </View>
        ))}
      </View>
      <View style={{ height: 40 }} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton label="Hayır" onPress={ignore} />
        <View style={{ flex: 1 }}>
          <PrimaryButton label="Evet, takip et" onPress={track} />
        </View>
      </View>
    </Sheet>
  );
}
