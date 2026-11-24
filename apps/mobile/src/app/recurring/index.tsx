import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { Page } from '@/components/page';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { TransactionRow } from '@/components/transaction-row';
import { useDraft } from '@/features/transactions/draft';
import { useDb } from '@/db/provider';
import { fromLocalDate, shortDate, toLocalDate } from '@/domain/period';
import { FREQ_LABEL } from '@/domain/recurring';
import { payRecurring } from '@/features/recurring/pay';
import { useRules } from '@/features/recurring/queries';
import { type, useTheme } from '@/theme';

/** TRX-05 — Tekrarlayanlar. */
export default function Recurring() {
  const { colors } = useTheme();
  const d = useDb();
  const rules = useRules();
  const today = toLocalDate(new Date());
  const pending = rules.filter((r) => r.mode === 'confirm' && r.nextRunDate <= today && !r.pausedAt);
  const expenses = rules.filter((r) => r.t.type === 'expense');
  const incomes = rules.filter((r) => r.t.type === 'income');
  const monthly = (r: (typeof rules)[number]) => (r.frequency === 'weekly' ? (r.t.amount * 52) / 12 : r.frequency === 'yearly' ? r.t.amount / 12 : r.t.amount);
  const fixed = Math.round(expenses.filter((r) => !r.pausedAt).reduce((s, r) => s + monthly(r), 0));
  const dayLabel = (r: (typeof rules)[number]) => `${FREQ_LABEL[r.frequency]} · ${fromLocalDate(r.anchorDate).getDate()}`;
  const row = (r: (typeof rules)[number], confirm = false) => (
    <TransactionRow
      key={r.id + (confirm ? 'c' : '')}
      title={r.title}
      dateLabel={confirm ? shortDate(r.nextRunDate) : dayLabel(r)}
      category={r.category}
      amount={r.t.amount}
      approx={r.t.variable}
      kind={r.t.type}
      statusLabel={confirm ? (r.t.variable ? 'Tutarı gir' : 'Onayla') : r.pausedAt ? 'Duraklatıldı' : r.mode === 'auto' ? 'Otomatik' : 'Onaylı'}
      done={!confirm && !r.pausedAt}
      onPress={confirm ? () => payRecurring(d, r) : () => router.push({ pathname: '/recurring/[id]', params: { id: r.id } })}
    />
  );
  return (
    <Page>
      <TopBar
        title="Tekrarlayanlar"
        right={
          <TextAction
            label="Ekle"
            onPress={() => {
              useDraft.getState().reset({ repeat: 'monthly' });
              router.push('/add/manual');
            }}
          />
        }
      />
      <Hero value={fixed} label="Her ay" strong="Sabit giderler" sub={`${expenses.length} gider · ${incomes.length} gelir${pending.length ? ` · ${pending.length} onay bekliyor` : ''}`} />
      {pending.length ? <Group title="Onay bekliyor" count={String(pending.length)}>{pending.map((r) => row(r, true))}</Group> : null}
      {expenses.length ? <Group title="Giderler" count={`${expenses.length} kural`}>{expenses.map((r) => row(r))}</Group> : null}
      {incomes.length ? <Group title="Gelirler" count={`${incomes.length} kural`}>{incomes.map((r) => row(r))}</Group> : null}
      {!rules.length ? (
        <View>
          <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Kira, maaş, fatura gibi düzenli kayıtları bir kez ekle; Finage her ay kendisi yazsın.</Text>
        </View>
      ) : null}
    </Page>
  );
}
