import { asc, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';

import { OptionRow } from '@/components/option-row';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { wallets } from '@/db/schema';
import { useDraft } from '@/features/transactions/draft';

const TYPE_LABEL = { cash: 'Nakit', bank: 'Banka hesabı', credit_card: 'Kredi kartı', other: 'Diğer' } as const;

/** Wallet picker used by ADD-02 / ADD-03 (`target=to` for transfer destination). */
export default function PickWallet() {
  const d = useDb();
  const { target } = useLocalSearchParams<{ target?: string }>();
  const key = target === 'to' ? 'toWalletId' : 'walletId';
  const selected = useDraft((s) => s[key]);
  const { data } = useLiveQuery(d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(asc(wallets.sortOrder)));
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
