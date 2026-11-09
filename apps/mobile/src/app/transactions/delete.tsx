import { and, eq, gte } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Divider } from '@/components/divider';
import { useToast } from '@/components/toast';
import { useDb } from '@/db/provider';
import { categories, installmentPlans, transactions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { fonts, type, useTheme } from '@/theme';

/** TRX-04 — Taksitli işlemi sil (action sheet). */
export default function DeleteInstallment() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [info, setInfo] = useState<{ tx: typeof transactions.$inferSelect; plan: typeof installmentPlans.$inferSelect; cat: string | null } | null>(null);
  useEffect(() => {
    d.select({ tx: transactions, plan: installmentPlans, cat: categories.name })
      .from(transactions)
      .innerJoin(installmentPlans, eq(installmentPlans.id, transactions.installmentPlanId))
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .where(eq(transactions.id, id))
      .then(([r]) => r && setInfo(r));
  }, [d, id]);
  if (!info) return null;
  const now = new Date().toISOString();
  const run = async (scope: 'one' | 'after' | 'all') => {
    const where =
      scope === 'one'
        ? eq(transactions.id, info.tx.id)
        : scope === 'after'
          ? and(eq(transactions.installmentPlanId, info.plan.id), gte(transactions.installmentNo, info.tx.installmentNo ?? 1))
          : eq(transactions.installmentPlanId, info.plan.id);
    await d.update(transactions).set({ deletedAt: now }).where(where);
    useToast.getState().show(scope === 'one' ? 'Taksit silindi' : 'Taksitler silindi');
    router.dismissTo('/home');
  };
  const option = (label: string, onPress: () => void, danger = false) => (
    <Pressable onPress={onPress} style={({ pressed }) => ({ paddingVertical: 16, alignItems: 'center', backgroundColor: pressed ? colors.canvas : colors.surface })}>
      <Text style={{ fontFamily: danger ? fonts.medium : fonts.regular, fontSize: 14, color: danger ? colors.brandStrong : colors.textPrimary }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17,18,23,0.4)', paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 16), gap: 10 }}>
      <Pressable style={{ position: 'absolute', inset: 0 }} onPress={() => router.back()} />
      <View style={{ borderRadius: 14, backgroundColor: colors.surface, overflow: 'hidden' }}>
        <View style={{ paddingVertical: 14, paddingHorizontal: 16, gap: 4, alignItems: 'center' }}>
          <Text style={[type.rowAmount, { color: colors.textPrimary }]}>Taksitli işlemi sil</Text>
          <Text style={[type.meta, { color: colors.textSecondary }]}>
            {info.plan.merchantNormalized ?? info.cat ?? 'Taksitli işlem'} · {info.plan.count} taksit · {formatMoney(info.plan.totalMinor)}
          </Text>
        </View>
        <Divider />
        {option('Sadece bu taksit', () => run('one'))}
        <Divider />
        {option('Bu ve sonraki taksitler', () => run('after'))}
        <Divider />
        {option('Tüm taksitler', () => run('all'), true)}
      </View>
      <Pressable onPress={() => router.back()} style={{ borderRadius: 14, backgroundColor: colors.surface, paddingVertical: 16, alignItems: 'center' }}>
        <Text style={[type.rowAmount, { color: colors.textPrimary }]}>Vazgeç</Text>
      </Pressable>
    </View>
  );
}
