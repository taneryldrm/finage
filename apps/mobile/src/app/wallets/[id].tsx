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
import { shortDate, toLocalDate } from '@/domain/period';
import { WALLET_TYPE_LABEL, dayMonth, daysUntil, nextDayOfMonth } from '@/domain/wallets';
import { useDraft } from '@/features/transactions/draft';
import { availableLimit, useWalletsWithBalance } from '@/features/wallets/queries';
import { type, useTheme } from '@/theme';
import { possessive } from '@/domain/tr';

const lira = (k: number) => formatMoney(k, { cents: false });

/** WAL-02 — Cüzdan detayı. */
export default function WalletDetail() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const all = useWalletsWithBalance();
  const w = all.find((x) => x.id === id);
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
  // Future installments are not owed yet, but they already block the card limit (availableLimit counts them).
  const available = availableLimit(w);
  const used = card && w.creditLimitMinor && available != null ? Math.min(1, Math.max(0, 1 - available / w.creditLimitMinor)) : 0;
  const today = toLocalDate(new Date());
  const past = txs.filter(({ tx }) => tx.localDate <= today);
  const upcoming = txs.filter(({ tx }) => tx.localDate > today).reverse();

  const payCard = () => {
    // Pay from the bank account with the most money (not cash / another card).
    const source = [...all].filter((x) => x.type === 'bank' && x.id !== w.id).sort((a, b) => b.balance - a.balance)[0];
    useDraft.getState().reset({ kind: 'transfer', walletId: source?.id ?? null, toWalletId: w.id, amount: Math.max(0, -w.balance), source: 'manual' });
    router.push('/add/manual');
  };

  return (
    <Page>
      <TopBar title={w.name} right={<TextAction label="Düzenle" onPress={() => router.push({ pathname: '/wallets/new', params: { id: w.id } })} />} />
      <Hero
        value={w.balance}
        label={WALLET_TYPE_LABEL[w.type]}
        strong={card ? 'Güncel borç' : 'Bakiye'}
        sub={due ? `Son ödeme ${dayMonth(due)} · ${daysUntil(due)} gün kaldı` : undefined}
        subColor={due ? colors.brandStrong : undefined}
      />
      {card && (w.creditLimitMinor || available != null) ? (
        <View style={{ gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[type.note, { color: colors.textPrimary }]}>{w.creditLimitMinor ? `Limit ${lira(w.creditLimitMinor)}` : 'Limit girilmedi'}</Text>
            {w.creditLimitMinor && available != null ? <Text style={[type.note, { color: colors.textSecondary }]}>%{Math.round(used * 100)} kullanıldı</Text> : null}
          </View>
          {w.creditLimitMinor && available != null ? (
            <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.track, overflow: 'hidden' }}>
              <View style={{ width: `${used * 100}%`, height: 8, backgroundColor: colors.textPrimary }} />
            </View>
          ) : null}
          {available != null ? (
            <Text style={[type.meta, { color: available < 0 ? colors.brandStrong : colors.textSecondary }]}>
              {available < 0 ? `Limit ${lira(-available)} aşıldı` : `Kullanılabilir limit ${lira(available)}`}
            </Text>
          ) : null}
        </View>
      ) : null}
      {card ? (
        <Card>
          <MenuRow title="Hesap kesim" value={w.statementDay ? `Her ayın ${possessive(String(w.statementDay))}` : '—'} />
          <Divider />
          <MenuRow title="Son ödeme" value={due ? dayMonth(due) : '—'} />
          <Divider />
          <MenuRow title="Gelecek taksitler" value={w.pending < 0 ? lira(-w.pending) : '—'} />
        </Card>
      ) : null}
      {upcoming.length ? (
        <Group title={card ? 'Gelecek taksitler' : 'Planlanan'} count={`${upcoming.length} işlem`}>
          {upcoming.map(({ tx, category }) => (
            <TransactionRow
              key={tx.id}
              title={tx.merchantNormalized ?? (tx.type === 'transfer' ? 'Transfer' : (category ?? 'İşlem'))}
              dateLabel={shortDate(tx.localDate)}
              category={tx.type === 'transfer' ? 'Transfer' : (category ?? 'Diğer')}
              amount={tx.amountMinor}
              kind={tx.type === 'income' || tx.type === 'adjustment' || (tx.type === 'transfer' && tx.toWalletId === w.id) ? 'income' : 'expense'}
              statusLabel={tx.installmentNo ? `Taksit ${tx.installmentNo}` : 'Bekliyor'}
              done={false}
              onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
            />
          ))}
        </Group>
      ) : null}
      {past.length ? (
        <Group title="Son işlemler" count={`${past.length} işlem`}>
          {past.map(({ tx, category }) => (
            <TransactionRow
              key={tx.id}
              title={tx.merchantNormalized ?? (tx.type === 'transfer' ? 'Transfer' : (category ?? 'İşlem'))}
              dateLabel={shortDate(tx.localDate)}
              category={tx.type === 'transfer' ? 'Transfer' : (category ?? 'Diğer')}
              amount={tx.amountMinor}
              kind={tx.type === 'income' || tx.type === 'adjustment' || (tx.type === 'transfer' && tx.toWalletId === w.id) ? 'income' : 'expense'}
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
