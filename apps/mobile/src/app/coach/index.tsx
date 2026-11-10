import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAmount } from '@/components/amount';
import { CapsuleBar } from '@/components/capsule-bar';
import { Group } from '@/components/group';
import { Icon } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { SuggestionCard } from '@/components/suggestion-card';
import { useDb } from '@/db/provider';
import { conversations, insights, savingsEvents } from '@/db/schema';
import { buildWeeklyDigest, weekStart } from '@/domain/insights';
import { MONTHS } from '@/domain/period';
import { deleteConversation, purgeOldConversations } from '@/features/ask/conversations';
import { useTxLite } from '@/features/coach/use-tx-lite';
import { ListRow } from '@/components/list-row';
import { confirmDelete } from '@/lib/confirm';
import { useEffect } from 'react';
import { fonts, type, useTheme } from '@/theme';

const QUICK_QUESTIONS = ['Bu ay en çok nereye harcadım?', 'Dün markete 450 TL verdim'];

/** "Bugün 14:05" / "Dün 21:10" / "8 Kas 09:30" — chats live 3 days, so that is all the range needed. */
function chatWhen(iso: string) {
  const t = new Date(iso);
  const now = new Date();
  const hm = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 86400000);
  if (days === 0) return `Bugün ${hm}`;
  if (days === 1) return `Dün ${hm}`;
  return `${t.getDate()} ${MONTHS[t.getMonth()].slice(0, 3)} ${hm}`;
}

/** Finage — Koç. */
export default function Coach() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-01`;
  const { data: saved } = useLiveQuery(
    d
      .select({
        total: sql<number>`coalesce(sum(${savingsEvents.amountMinor}), 0)`,
        subs: sql<number>`sum(case when ${savingsEvents.source} = 'subscription_cancelled' then 1 else 0 end)`,
        buys: sql<number>`sum(case when ${savingsEvents.source} = 'buy_skipped' then 1 else 0 end)`,
      })
      .from(savingsEvents)
      .where(sql`${savingsEvents.localDate} >= ${monthStart}`),
  );
  const { data: cards } = useLiveQuery(
    d.select().from(insights).where(inArray(insights.status, ['new', 'seen'])).orderBy(desc(insights.createdAt)).limit(5),
  );
  const { data: chats } = useLiveQuery(d.select().from(conversations).orderBy(desc(conversations.updatedAt)).limit(20));
  useEffect(() => {
    purgeOldConversations(d).catch(() => {});
  }, [d]);
  const removeChat = async (id: string, title: string) => {
    if (await confirmDelete('Sohbeti sil', `"${title}" silinsin mi?`)) await deleteConversation(d, id);
  };
  const txs = useTxLite();
  const live = buildWeeklyDigest(txs, weekStart(new Date())).filter((c) => c.key !== 'total');
  const s = saved[0];
  const detail = [s?.subs ? `${s.subs} abonelik iptali` : null, s?.buys ? `${s.buys} vazgeçilen alım` : null].filter(Boolean).join(' · ');
  const dismiss = async (id: string) => {
    await d.update(insights).set({ status: 'dismissed' }).where(and(eq(insights.id, id)));
  };
  const go = (href: string) => () => router.push(href as Href);

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 230, gap: 20 }}>
        <Pressable onPress={go('/coach/savings')} style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
          <HeroAmount value={s?.total ?? 0} />
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>
            {MONTHS[now.getMonth()]} {now.getFullYear()} ·{' '}
            <Text style={{ fontFamily: fonts.semibold, color: colors.textPrimary }}>Kazanılan tasarruf</Text>
          </Text>
          <Text style={[type.note, { color: colors.textSecondary }]}>{detail || 'Vazgeçtiğin her harcama burada birikir'}</Text>
        </Pressable>
        <Group title="Bu hafta" count="2">
          {[
            <MenuRow key="w" icon="takvim" title="Haftalık özet" onPress={go('/coach/weekly')} />,
            <MenuRow key="b" icon="alsammi" title="Alsam mı?" value="Almadan önce sor" onPress={go('/buy')} />,
          ]}
        </Group>
        {chats.length ? (
          <Group title="Sohbetler" count={`${chats.length}`}>
            {chats.map((c) => (
              <ListRow
                key={c.id}
                icon="sohbet"
                title={c.title}
                meta={chatWhen(c.updatedAt)}
                onPress={() => router.push({ pathname: '/ask', params: { c: c.id } })}
                trailing={
                  <Pressable accessibilityRole="button" accessibilityLabel="Sohbeti sil" hitSlop={10} onPress={() => removeChat(c.id, c.title)} style={{ padding: 4 }}>
                    <Icon name="cop" size={18} />
                  </Pressable>
                }
              />
            ))}
          </Group>
        ) : null}
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}>
            <Text style={[type.group, { color: colors.textSecondary }]}>ÖNERİLER</Text>
            {cards.length ? <Text style={[type.meta, { color: colors.textSecondary }]}>{cards.filter((c) => c.status === 'new').length} yeni</Text> : null}
          </View>
          {live.map((c) => (
            <SuggestionCard
              key={c.key}
              text={c.body}
              onPress={go('/coach/weekly')}
              primary={c.action ? { label: 'Limit koy', onPress: go(c.action.href) } : undefined}
            />
          ))}
          {cards.length ? (
            cards.map((c) => (
              <SuggestionCard
                key={c.id}
                text={c.body}
                onPress={go(`/coach/insight/${c.id}`)}
                dismiss={{ label: 'Yoksay', onPress: () => dismiss(c.id) }}
              />
            ))
          ) : live.length ? null : (
            <SuggestionCard text="Birkaç gün kayıt girdikten sonra harcamalarına göre öneriler burada görünecek." />
          )}
        </View>
        <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>Finage yatırım danışmanlığı değildir.</Text>
      </ScrollView>

      <View style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom, 34) - 10 + 58 + 12, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {QUICK_QUESTIONS.map((q) => (
            <Pressable
              key={q}
              onPress={() => router.push({ pathname: '/ask', params: { q } })}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 9999,
                borderWidth: 1,
                borderColor: colors.borderSubtle,
                backgroundColor: colors.surface,
              }}>
              <Text style={[type.note, { color: colors.textSecondary }]}>{q}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => router.push('/ask')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingVertical: 10,
            paddingLeft: 16,
            paddingRight: 10,
            borderRadius: 12,
            backgroundColor: colors.surface,
          }}>
          <Icon name="sohbet" size={20} />
          <Text style={[type.rowTitle, { flex: 1, color: colors.textSecondary }]}>Sor ya da bir kayıt söyle…</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sesle söyle"
            hitSlop={6}
            onPress={() => router.push({ pathname: '/ask', params: { voice: '1' } })}
            style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="mikrofon" size={18} color="#FFFFFF" />
          </Pressable>
        </Pressable>
      </View>
      <CapsuleBar active="coach" />
    </View>
  );
}
