import { desc, gte } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { buyDecisions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { MONTHS_SHORT } from '@/domain/period';
import { useTheme } from '@/theme';
import { View } from 'react-native';

const dm = (iso: string) => `${new Date(iso).getDate()} ${MONTHS_SHORT[new Date(iso).getMonth()]}`;

/** BUY-04 — Geçmiş kararlar. */
export default function BuyHistory() {
  const { colors } = useTheme();
  const d = useDb();
  const since = new Date(new Date().getFullYear(), new Date().getMonth() - 4, 1).toISOString();
  const { data } = useLiveQuery(d.select().from(buyDecisions).where(gte(buyDecisions.createdAt, since)).orderBy(desc(buyDecisions.createdAt)));
  const skipped = data.filter((x) => x.decision === 'skipped');
  const status = (x: (typeof data)[number]) =>
    x.decision === 'skipped'
      ? { t: 'Vazgeçtin', c: colors.income }
      : x.decision === 'later' && x.remindAt
        ? { t: `${dm(x.remindAt)} hatırlatılacak`, c: colors.warning }
        : x.decision === 'bought'
          ? { t: 'Aldın', c: colors.textSecondary }
          : { t: 'Bekliyor', c: colors.textSecondary };
  return (
    <Page>
      <TopBar title="Geçmiş kararlar" />
      <Hero
        value={skipped.reduce((s, x) => s + x.priceMinor, 0)}
        label="Son 4 ay"
        strong="Vazgeçilen"
        sub={`${data.length} karar · ${skipped.length} vazgeçme`}
        subColor={colors.income}
      />
      {data.length ? (
        <Card>
          {data.map((x, i) => {
            const st = status(x);
            return (
              <View key={x.id}>
                {i > 0 && <Divider />}
                <ListRow icon="alsammi" title={x.itemName} meta={dm(x.createdAt)} value={formatMoney(x.priceMinor, { cents: false })} subValue={st.t} subValueColor={st.c} />
              </View>
            );
          })}
        </Card>
      ) : null}
    </Page>
  );
}
