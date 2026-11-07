import { asc } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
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
  const scroll = useRef<{ scrollToEnd: () => void } | null>(null);
  const { data: msgs } = useLiveQuery(d.select().from(chatMessages).orderBy(asc(chatMessages.createdAt)));

  const ask = async (question: string) => {
    const qq = question.trim();
    if (!qq) return;
    setText('');
    await d.insert(chatMessages).values({ id: uuidv7(), role: 'user', content: { text: qq } });
    const a = answerLocally(qq, txs);
    if (!a) {
      const [me] = await d.select({ ai: profile.aiConsent }).from(profile).where(eq(profile.id, 'me'));
      if (!me?.ai) router.push('/ai-off');
    }
    const content: Content = a
      ? { ...a, local: true }
      : { text: 'Bu soruyu yanıtlamak için yapay zekâ gerekiyor. AI bağlantısı kurulunca burada cevaplayacağım; şimdilik harcama, kategori ve mağaza sorularını telefonunda yanıtlayabilirim.' };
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
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
        <TopBar title="Finage'a Sor" right={msgs.length ? <TextAction label="Temizle" onPress={() => d.delete(chatMessages)} /> : undefined} />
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
