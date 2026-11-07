import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { TransactionRow } from '@/components/transaction-row';
import { useDb } from '@/db/provider';
import { categories, transactions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { shortDate } from '@/domain/period';
import { WALLET_TYPE_LABEL, dayMonth, daysUntil, nextDayOfMonth } from '@/domain/wallets';
import { useDraft } from '@/features/transactions/draft';
import { useWalletsWithBalance } from '@/features/wallets/queries';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });

/** WAL-02 — Cüzdan detayı. */
export default function WalletDetail() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useWalletsWithBalance().find((x) => x.id === id);
  const { data: txs } = useLiveQuery(
    d
      .select({ tx: transactions, category: categories.name })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(or(eq(transactions.walletId, id), eq(transactions.toWalletId, id)), isNull(transactions.deletedAt)))
      .orderBy(desc(transactions.localDate), desc(transactions.createdAt))
      .limit(30),
    [id],
  );
  if (!w) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;

  const card = w.type === 'credit_card';
  const due = card && w.dueDay ? nextDayOfMonth(w.dueDay) : null;
  const used = card && w.creditLimitMinor ? Math.min(1, Math.max(0, -w.balance / w.creditLimitMinor)) : 0;

  const payCard = () => {
    useDraft.getState().reset({ kind: 'transfer', toWalletId: w.id, amount: Math.max(0, -w.balance), source: 'manual' });
    router.push('/add/manual');
  };

  return (
    <Page>
      <TopBar title={w.name} right={<TextAction label="Düzenle" onPress={() => router.push({ pathname: '/wallets/new', params: { id: w.id } })} />} />
      <Hero
        value={w.balance}
        label={WALLET_TYPE_LABEL[w.type]}
        strong={card ? 'Dönem borcu' : 'Bakiye'}
        sub={due ? `Son ödeme ${dayMonth(due)} · ${daysUntil(due)} gün kaldı` : undefined}
        subColor={due ? colors.brandStrong : undefined}
      />
      {card && w.creditLimitMinor ? (
        <View style={{ gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[type.note, { color: colors.textPrimary }]}>Limit {lira(w.creditLimitMinor)}</Text>
            <Text style={[type.note, { color: colors.textSecondary }]}>%{Math.round(used * 100)} kullanıldı</Text>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.track, overflow: 'hidden' }}>
            <View style={{ width: `${used * 100}%`, height: 8, backgroundColor: colors.textPrimary }} />
          </View>
          <Text style={[type.meta, { color: colors.textSecondary }]}>Kalan limit {lira(w.creditLimitMinor + w.balance)}</Text>
        </View>
      ) : null}
      {card ? (
        <Card>
          <MenuRow title="Hesap kesim" value={w.statementDay ? `Her ayın ${w.statementDay}'i` : '—'} />
          <Divider />
          <MenuRow title="Son ödeme" value={due ? dayMonth(due) : '—'} />
          <Divider />
          <MenuRow title="Gelecek taksitler" value="—" />
        </Card>
      ) : null}
      {txs.length ? (
        <Group title="Bu dönem" count={`${txs.length} işlem`}>
          {txs.map(({ tx, category }) => (
            <TransactionRow
              key={tx.id}
              title={tx.type === 'transfer' ? 'Transfer' : (tx.merchantNormalized ?? category ?? 'İşlem')}
              dateLabel={shortDate(tx.localDate)}
              category={tx.type === 'transfer' ? 'Transfer' : (category ?? 'Diğer')}
              amount={tx.amountMinor}
              kind={tx.type === 'income' || (tx.type === 'transfer' && tx.toWalletId === w.id) ? 'income' : 'expense'}
              statusLabel={tx.type === 'income' ? 'Yattı' : 'Ödendi'}
              done
              onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
            />
          ))}
        </Group>
      ) : null}
      {card ? <PrimaryButton label="Kartı öde" onPress={payCard} /> : null}
    </Page>
  );
}
