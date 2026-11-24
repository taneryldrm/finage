import { router } from 'expo-router';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';

import { WALLET_GROUP_LABEL, WALLET_TYPE_LABEL, dayMonth, nextDayOfMonth, type WalletType } from '@/domain/wallets';
import { availableLimit, useWalletsWithBalance } from '@/features/wallets/queries';
import { useTheme } from '@/theme';

const ICON = { cash: 'nakit', bank: 'banka', credit_card: 'kart', other: 'cuzdan' } as const;
const ORDER: WalletType[] = ['cash', 'bank', 'credit_card', 'other'];
const lira = (k: number) => formatMoney(k, { cents: false });

/** WAL-01 — Cüzdanlar. */
export default function Wallets() {
  const { colors } = useTheme();
  const ws = useWalletsWithBalance();
  const total = ws.reduce((s, w) => s + w.balance, 0);

  return (
    <Page>
      <TopBar title="Cüzdanlar" right={<TextAction label="Ekle" onPress={() => router.push('/wallets/new')} />} />
      <Hero value={total} label="Bugün" strong="Toplam bakiye" sub="Kart borçları düşülmüş" />
      {ORDER.map((t) => {
        const items = ws.filter((w) => w.type === t);
        if (!items.length) return null;
        const sum = items.reduce((s, w) => s + w.balance, 0);
        return (
          <Group key={t} title={WALLET_GROUP_LABEL[t]} count={lira(sum)}>
            {items.map((w) => {
              const card = w.type === 'credit_card';
              const available = availableLimit(w);
              return (
                <ListRow
                  key={w.id}
                  icon={ICON[w.type]}
                  title={w.name}
                  meta={card && w.dueDay ? `Son ödeme ${dayMonth(nextDayOfMonth(w.dueDay))}` : WALLET_TYPE_LABEL[w.type]}
                  metaColor={card && w.dueDay ? colors.brandStrong : undefined}
                  value={lira(w.balance)}
                  // Cash or a bank account can't really be below zero: flag it so a missing income/transfer gets fixed.
                  subValue={card && available != null ? `Kullanılabilir ${lira(available)}` : !card && w.balance < 0 ? 'Eksi bakiye · kontrol et' : undefined}
                  subValueColor={!card && w.balance < 0 ? colors.brandStrong : undefined}
                  onPress={() => router.push({ pathname: '/wallets/[id]', params: { id: w.id } })}
                />
              );
            })}
          </Group>
        );
      })}
    </Page>
  );
}
