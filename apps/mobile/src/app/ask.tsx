import { asc } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ChatBubble } from '@/components/chat-bubble';
import { Icon } from '@/components/icon';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { chatMessages, profile } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { router } from 'expo-router';
import { answerLocally, type Answer } from '@/domain/ask';
import { askAi } from '@/features/ask/ai-ask';
import { AI_FAILURE_TEXT } from '@/lib/ai';
import { useTxLite } from '@/features/coach/use-tx-lite';
import { uuidv7 } from '@/lib/id';
import { fonts, type, useTheme } from '@/theme';

type Content = { text: string; chart?: Answer['chart']; local?: boolean };

/** ASK-01 — Finage'a Sor. Questions are answered on the device when possible; otherwise via AI (quota). */
export default function Ask() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const txs = useTxLite();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = useState('');
  const [thinking, setThinking] = useState(false);
  const scroll = useRef<{ scrollToEnd: () => void } | null>(null);
  const { data: msgs } = useLiveQuery(d.select().from(chatMessages).orderBy(asc(chatMessages.createdAt)));

  const ask = async (question: string) => {
    const qq = question.trim();
    if (!qq) return;
    setText('');
    await d.insert(chatMessages).values({ id: uuidv7(), role: 'user', content: { text: qq } });
    const a = answerLocally(qq, txs);
    if (a) {
      await d.insert(chatMessages).values({ id: uuidv7(), role: 'assistant', content: { ...a, local: true } satisfies Content });
      return;
    }
    const [me] = await d.select({ ai: profile.aiConsent }).from(profile).where(eq(profile.id, 'me'));
    if (!me?.ai) {
      // Ask for consent first; the question stays in the thread so it can be asked again right after.
      router.push('/ai-off');
      return;
    }
    setThinking(true);
    // Only previous AI turns give useful context; local template answers (and their questions) just confuse the model.
    const history = msgs
      .filter((m, i) => !(m.content as Content).local && !(m.role === 'user' && (msgs[i + 1]?.content as Content | undefined)?.local))
      .slice(-4)
      .map((m) => ({ role: m.role as 'user' | 'assistant', text: String((m.content as Content).text ?? '').slice(0, 1500) }));
    const r = await askAi(d, qq, history);
    setThinking(false);
    const content: Content = r.ok
      ? { text: r.text }
      : { text: r.reason === 'quota' ? "Bu ayki Finage'a Sor hakkın doldu. Harcama, kategori ve mağaza sorularını yine telefonunda yanıtlayabilirim." : `${AI_FAILURE_TEXT[r.reason]} Harcama, kategori ve mağaza sorularını telefonunda yanıtlayabilirim.` };
    await d.insert(chatMessages).values({ id: uuidv7(), role: 'assistant', content });
  };

  const asked = useRef(false);
  useEffect(() => {
    if (q && !asked.current) {
      asked.current = true;
      ask(q);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const max = (c?: Answer['chart']) => Math.max(1, ...(c?.bars.map((b) => b.value) ?? [1]));

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior="padding">
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
        <TopBar title="Finage'a Sor" right={msgs.length ? <TextAction label="Temizle" onPress={async () => { await d.delete(chatMessages); }} /> : undefined} />
      </View>
      <ScrollView ref={scroll as never} onContentSizeChange={() => scroll.current?.scrollToEnd()} contentContainerStyle={{ padding: 16, gap: 12 }}>
        {msgs.length ? <Text style={[type.meta, { color: colors.textSecondary }]}>Bugün</Text> : null}
        {msgs.map((m) => {
          const c = m.content as Content;
          return (
            <View key={m.id} style={{ gap: 8 }}>
              <ChatBubble from={m.role === 'user' ? 'user' : 'finage'} text={c.text} />
              {c.chart ? (
                <View style={{ width: 300, gap: 10, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface }}>
                  <Text style={[type.meta, { color: colors.textSecondary }]}>{c.chart.title}</Text>
                  <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-end' }}>
                    {c.chart.bars.map((b) => (
                      <View key={b.label} style={{ width: 40, alignItems: 'center', gap: 4 }}>
                        <Text style={[type.meta, { color: b.current ? colors.textPrimary : colors.textSecondary }]}>{Math.round(b.value / 100).toLocaleString('tr-TR')}</Text>
                        <View style={{ width: 40, height: Math.max(4, (b.value / max(c.chart)) * 60), borderRadius: 4, backgroundColor: b.current ? colors.textPrimary : colors.track }} />
                        <Text style={[type.meta, { color: colors.textSecondary }]}>{b.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
              {c.local ? <Text style={[type.meta, { color: colors.textSecondary }]}>Verilerin telefonunda sorgulandı</Text> : null}
            </View>
          );
        })}
        {thinking ? <Text style={[type.note, { color: colors.textSecondary }]}>Finage düşünüyor…</Text> : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 16), gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingLeft: 16, paddingRight: 10, borderRadius: 12, backgroundColor: colors.surface }}>
          <Icon name="sohbet" size={20} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Harcamaların hakkında bir şey sor…"
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.brand}
            autoFocus={!q}
            returnKeyType="send"
            onSubmitEditing={() => ask(text)}
            style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0 }}
          />
          <Pressable onPress={() => ask(text)} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={16} height={16} viewBox="0 0 16 16">
              <Path d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </Svg>
          </Pressable>
        </View>
        <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>Telefonunda yanıtlanan sorular kotandan düşmez</Text>
      </View>
    </KeyboardAvoidingView>
  );
}
