import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { track } from '@/lib/analytics';
import { insights } from '@/db/schema';
import { fonts, type, useTheme } from '@/theme';

/** COACH-03 — Saved suggestion card (insights table): read it, act on it, dismiss it, rate it. */
export default function InsightDetail() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useLiveQuery(d.select().from(insights).where(eq(insights.id, id ?? '')), [id]);
  const x = data[0];

  useEffect(() => {
    if (x?.status !== 'new') return;
    d.update(insights).set({ status: 'seen' }).where(eq(insights.id, x.id)).then(() => {});
    track({ name: 'insight_shown', props: { kind: x.kind } });
  }, [d, x?.id, x?.status, x?.kind]);

  if (!x) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  const action = x.action as { label?: string; href?: string } | null;
  const rate = async (v: number) => {
    await d.update(insights).set({ feedback: v }).where(eq(insights.id, x.id));
    track({ name: 'insight_actioned', props: { kind: x.kind, action: v > 0 ? 'useful' : 'not_useful' } });
  };

  return (
    <Page>
      <TopBar title="Öneri" />
      <Text style={[type.screenTitle, { color: colors.textPrimary }]}>{x.title}</Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>{x.body}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={[type.note, { color: colors.textSecondary }]}>{x.feedback !== null ? 'Teşekkürler!' : 'Bu öneri faydalı mıydı?'}</Text>
        {x.feedback === null ? (
          <View style={{ flexDirection: 'row', gap: 16 }}>
            {[
              ['Evet', 1],
              ['Hayır', -1],
            ].map(([l, v]) => (
              <Pressable key={l} hitSlop={8} onPress={() => rate(v as number)}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.textPrimary }}>{l}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      {action?.href ? (
        <PrimaryButton
          label={action.label ?? 'Uygula'}
          onPress={async () => {
            await d.update(insights).set({ status: 'acted' }).where(eq(insights.id, x.id));
            track({ name: 'insight_actioned', props: { kind: x.kind, action: 'acted' } });
            router.push(action.href as Href);
          }}
        />
      ) : null}
      <View style={{ flexDirection: 'row' }}>
        <SecondaryButton
          label="Yoksay"
          onPress={async () => {
            await d.update(insights).set({ status: 'dismissed' }).where(eq(insights.id, x.id));
            track({ name: 'insight_actioned', props: { kind: x.kind, action: 'dismissed' } });
            router.back();
          }}
        />
      </View>
    </Page>
  );
}
