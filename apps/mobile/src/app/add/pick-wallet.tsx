import { and, asc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';

import { OptionRow } from '@/components/option-row';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { goals, wallets } from '@/db/schema';
import { useDraft } from '@/features/transactions/draft';

const TYPE_LABEL = { cash: 'Nakit', bank: 'Banka hesabı', credit_card: 'Kredi kartı', other: 'Diğer' } as const;

/** Wallet picker used by ADD-02 / ADD-03 (`target=to` for transfer destination). */
export default function PickWallet() {
  const d = useDb();
  const { target, purpose, goalId } = useLocalSearchParams<{ target?: string; purpose?: 'goal'; goalId?: string }>();
  const key = target === 'to' ? 'toWalletId' : 'walletId';
  const selected = useDraft((s) => s[key]);
  // A transfer can't go to the wallet it leaves from.
  const other = useDraft((s) => (s.kind === 'transfer' ? (target === 'to' ? s.walletId : s.toWalletId) : null));
  const { data: all } = useLiveQuery(d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(asc(wallets.sortOrder)));
  const { data: linked } = useLiveQuery(d.select({ w: goals.linkedWalletId, id: goals.id }).from(goals).where(and(isNull(goals.deletedAt), eq(goals.status, 'active'))));
  const data = all.filter((w) => {
    if (w.id === other) return false;
    // Goal savings: a card is debt, and a wallet already backing another goal would be counted twice.
    if (purpose === 'goal') return w.type !== 'credit_card' && !linked.some((g) => g.w === w.id && g.id !== goalId);
    return true;
  });
  return (
    <Sheet title={target === 'to' ? 'Nereye' : 'Cüzdan'} top={300}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8 }}>
        {data.map((w) => (
          <OptionRow
            key={w.id}
            title={w.name}
            subtitle={TYPE_LABEL[w.type]}
            selected={w.id === selected}
            onPress={() => {
              useDraft.getState().set({ [key]: w.id });
              router.back();
            }}
          />
        ))}
      </ScrollView>
    </Sheet>
  );
}
