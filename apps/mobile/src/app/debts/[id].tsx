import { router, useLocalSearchParams } from 'expo-router';
import { Share, View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { daysBetween, fromLocalDate, MONTHS_SHORT } from '@/domain/period';
import { longLocal } from '@/features/debts/labels';
import { qtyToMinor, useDebts } from '@/features/debts/queries';
import { useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });

/** DEBT-02 — Kişi detayı. */
export default function DebtDetail() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const x = useDebts().find((y) => y.id === id);
  if (!x) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  const lent = x.direction === 'lent';
  const closed = x.status === 'settled' || x.remainingMinor <= 0;
  const due = x.dueDate ? fromLocalDate(x.dueDate) : null;
  const left = due ? daysBetween(new Date(), due) : null;

  return (
    <Page>
      <TopBar title={x.counterpartyName} right={<TextAction label="Düzenle" onPress={() => router.push({ pathname: '/debts/new', params: { id: x.id } })} />} />
      <Hero
        value={x.remainingMinor}
        sign="none"
        color={lent ? colors.income : undefined}
        label={x.counterpartyName}
        strong={lent ? 'Alacak' : 'Borç'}
        sub={closed ? 'Kapandı' : due ? `Vade ${due.getDate()} ${MONTHS_SHORT[due.getMonth()]} · ${left! >= 0 ? `${left} gün kaldı` : `${-left!} gün geçti`}` : 'Vadesiz'}
        subColor={!closed && left !== null && left <= 3 ? colors.brandStrong : undefined}
      />
      <Group title="Kayıtlar" count={String(1 + x.payments.length)}>
        {[
          <ListRow key="o" icon="borc" title={lent ? 'Borç verdim' : 'Borç aldım'} meta={longLocal(x.localDate)} value={lira(qtyToMinor(x.amountQty))} />,
          ...x.payments.map((p) => (
            <ListRow key={p.id} icon="borc" title={lent ? 'Ödeme aldım' : 'Ödeme yaptım'} meta={longLocal(p.localDate)} value={`−${lira(qtyToMinor(p.amountQty))}`} />
          )),
        ]}
      </Group>
      <Card>
        <MenuRow icon="takvim" title="Vade" value={x.dueDate ? longLocal(x.dueDate) : 'Yok'} onPress={() => router.push({ pathname: '/debts/new', params: { id: x.id } })} />
        <Divider />
        <MenuRow icon="kalem" title="Not" value={x.note ?? 'Ekle'} onPress={() => router.push({ pathname: '/debts/new', params: { id: x.id } })} />
        <Divider />
        <MenuRow
          icon="belge"
          title="Döküm"
          value="Paylaş"
          onPress={() => {
            // Plain-text statement (no PDF engine in the app); goes out only when the user shares it.
            const lines = [
              `${x.counterpartyName} · ${lent ? 'Alacak' : 'Borç'} dökümü`,
              `${longLocal(x.localDate)} · ${lent ? 'Borç verdim' : 'Borç aldım'}: ${lira(qtyToMinor(x.amountQty))}`,
              ...x.payments.map((p) => `${longLocal(p.localDate)} · ${lent ? 'Ödeme aldım' : 'Ödeme yaptım'}: −${lira(qtyToMinor(p.amountQty))}`),
              `Kalan: ${lira(Math.max(0, x.remainingMinor))}${x.dueDate ? ` · Vade ${longLocal(x.dueDate)}` : ''}`,
              '— Finage',
            ];
            Share.share({ message: lines.join('\n') });
          }}
        />
      </Card>
      {closed ? null : (
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton label="Ödeme ekle" onPress={() => router.push({ pathname: '/debts/payment', params: { id: x.id } })} />
        <View style={{ flex: 1 }}>
          <PrimaryButton label="Link paylaş" onPress={() => router.push({ pathname: '/debts/link', params: { id: x.id } })} />
        </View>
      </View>
      )}
    </Page>
  );
}
