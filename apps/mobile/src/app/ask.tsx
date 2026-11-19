import { asc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AiReport } from '@/components/ai-report';
import { ChatBubble } from '@/components/chat-bubble';
import { Icon } from '@/components/icon';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { chatMessages, conversations, profile } from '@/db/schema';
import { answerLocally, type Answer } from '@/domain/ask';
import { confirmAction, undoAction, type ChatAction } from '@/features/ask/actions';
import { askAi } from '@/features/ask/ai-ask';
import { createConversation, deleteConversation, purgeOldConversations, touchConversation } from '@/features/ask/conversations';
import { useVoice } from '@/features/ask/use-voice';
import { useTxLite } from '@/features/coach/use-tx-lite';
import { AI_FAILURE_TEXT } from '@/lib/ai';
import { confirmDelete } from '@/lib/confirm';
import { hapticSuccess } from '@/lib/haptics';
import { uuidv7 } from '@/lib/id';
import { fonts, type, useTheme } from '@/theme';

type Content = { text: string; chart?: Answer['chart']; local?: boolean; actions?: ChatAction[] };

const ACTION_STATUS: Record<string, string> = { done: 'onaylandı', cancelled: 'vazgeçildi', pending: 'onay bekliyor' };

/** What the model should remember about an earlier turn: its text plus the changes it made or proposed. */
function historyText(c: Content) {
  const acts = (c.actions ?? []).map((a) => (a.kind === 'done' ? `${a.label} (${a.undone ? 'geri alındı' : 'kaydedildi'})` : `${a.label} (${ACTION_STATUS[a.status]})`));
  return [c.text, acts.length ? `[İşlemler: ${acts.join('; ')}]` : ''].filter(Boolean).join('\n').slice(0, 2000);
}

/**
 * ASK-01 — Finage'a Sor: questions, and changes by text or voice ("dün markete 450 verdim").
 * One screen = one conversation (`?c=<id>`); without `c` a new conversation starts with the first message.
 * The model only remembers the messages of the open conversation.
 */
export default function Ask() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const txs = useTxLite();
  const { q, voice, c } = useLocalSearchParams<{ q?: string; voice?: string; c?: string }>();
  const [convId, setConvId] = useState<string | null>(c ?? null);
  const convRef = useRef<string | null>(c ?? null);
  const [text, setText] = useState('');
  const [thinking, setThinking] = useState(false);
  const scroll = useRef<{ scrollToEnd: () => void } | null>(null);
  const { data: msgs } = useLiveQuery(d.select().from(chatMessages).where(eq(chatMessages.conversationId, convId ?? '')).orderBy(asc(chatMessages.createdAt)), [convId]);
  const { data: conv } = useLiveQuery(d.select().from(conversations).where(eq(conversations.id, convId ?? '')), [convId]);

  useEffect(() => {
    purgeOldConversations(d).catch(() => {});
  }, [d]);

  const say = async (content: Content) => {
    const id = convRef.current;
    if (!id) return;
    await d.insert(chatMessages).values({ id: uuidv7(), conversationId: id, role: 'assistant', content });
    await touchConversation(d, id);
  };

  const ask = async (question: string) => {
    const qq = question.trim();
    if (!qq || thinking) return;
    setText('');
    let id = convRef.current;
    if (!id) {
      id = await createConversation(d, qq);
      convRef.current = id;
      setConvId(id);
    }
    await d.insert(chatMessages).values({ id: uuidv7(), conversationId: id, role: 'user', content: { text: qq } });
    await touchConversation(d, id);
    const local = () => answerLocally(qq, txs);
    const [me] = await d.select({ ai: profile.aiConsent }).from(profile).where(eq(profile.id, 'me'));
    if (!me?.ai) {
      const a = local();
      if (a) return void (await say({ ...a, local: true }));
      // Ask for consent first; the question stays in the thread so it can be asked again right after.
      router.push('/ai-off');
      return;
    }
    setThinking(true);
    // Local template answers (and their questions) only confuse the model; everything else is context.
    const history = msgs
      .filter((m, i) => !(m.content as Content).local && !(m.role === 'user' && (msgs[i + 1]?.content as Content | undefined)?.local))
      .slice(-12)
      .map((m) => ({ role: m.role as 'user' | 'assistant', text: historyText(m.content as Content) }));
    const r = await askAi(d, qq, history);
    setThinking(false);
    if (r.actions.some((a) => a.kind === 'done')) hapticSuccess();
    if (r.ok) return void (await say({ text: r.text, actions: r.actions }));
    if (r.actions.length) return void (await say({ text: 'İşlemleri aşağıda görebilirsin.', actions: r.actions }));
    const a = local();
    if (a) return void (await say({ ...a, local: true }));
    if (r.reason === 'quota') router.push({ pathname: '/premium/quota', params: { kind: 'ask' } });
    await say({
      text:
        r.reason === 'quota'
          ? "Bu ayki Finage'a Sor hakkın doldu. Harcama, kategori ve mağaza sorularını yine telefonunda yanıtlayabilirim."
          : r.reason === 'busy'
            ? AI_FAILURE_TEXT.busy
            : `${AI_FAILURE_TEXT[r.reason]} Biraz sonra tekrar dener misin?`,
    });
  };

  const mic = useVoice((t) => ask(t));

  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    if (q) ask(q);
    else if (voice) mic.start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateAction = async (msgId: string, index: number, patch: Partial<ChatAction>) => {
    const m = msgs.find((x) => x.id === msgId);
    if (!m) return;
    const c = m.content as Content;
    const actions = (c.actions ?? []).map((a, i) => (i === index ? ({ ...a, ...patch } as ChatAction) : a));
    await d.update(chatMessages).set({ content: { ...c, actions } }).where(eq(chatMessages.id, msgId));
  };

  const max = (c?: Answer['chart']) => Math.max(1, ...(c?.bars.map((b) => b.value) ?? [1]));
  const empty = !msgs.length && !thinking;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior="padding">
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
        <TopBar
          title={conv[0]?.title ?? 'Yeni sohbet'}
          right={
            convId ? (
              <TextAction
                label="Sil"
                onPress={async () => {
                  if (!(await confirmDelete('Sohbeti sil', 'Bu sohbet ve içindeki mesajlar silinsin mi? Kaydedilen işlemler silinmez.'))) return;
                  await deleteConversation(d, convId);
                  router.back();
                }}
              />
            ) : undefined
          }
        />
      </View>
      <ScrollView ref={scroll as never} onContentSizeChange={() => scroll.current?.scrollToEnd()} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        {empty ? (
          <View style={{ gap: 8, paddingTop: 8 }}>
            <Text style={[type.rowTitle, { color: colors.textPrimary }]}>Sor ya da söyle, ben halledeyim.</Text>
            {['Dün markete 450 TL verdim', 'Maaşım yattı 42.000', 'Bu ay en çok nereye harcadım?', 'Yeme-içmeye aylık 5.000 limit koy', 'Son girdiğim kaydı sil'].map((s) => (
              <Pressable key={s} onPress={() => ask(s)} style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9999, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface }}>
                <Text style={[type.note, { color: colors.textSecondary }]}>{s}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {msgs.map((m) => {
          const c = m.content as Content;
          return (
            <View key={m.id} style={{ gap: 8 }}>
              <ChatBubble from={m.role === 'user' ? 'user' : 'finage'} text={c.text} />
              {c.actions?.map((a, i) => (
                <ActionCard
                  key={i}
                  action={a}
                  onUndo={async () => {
                    if (a.kind !== 'done' || a.undone) return;
                    await undoAction(d, a.undo);
                    await updateAction(m.id, i, { undone: true });
                  }}
                  onConfirm={async () => {
                    if (a.kind !== 'confirm' || a.status !== 'pending') return;
                    await confirmAction(d, a);
                    hapticSuccess();
                    await updateAction(m.id, i, { status: 'done' });
                  }}
                  onCancel={() => updateAction(m.id, i, { status: 'cancelled' })}
                />
              ))}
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
              {m.role === 'assistant' && !c.local && c.text ? <AiReport source="ask" text={c.text} /> : null}
            </View>
          );
        })}
        {thinking ? <Text style={[type.note, { color: colors.textSecondary }]}>Finage düşünüyor…</Text> : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 16), gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingLeft: 16, paddingRight: 8, borderRadius: 12, backgroundColor: colors.surface, borderWidth: mic.listening ? 1 : 0, borderColor: colors.brand }}>
          <TextInput
            value={mic.listening ? mic.partial : text}
            onChangeText={setText}
            editable={!mic.listening}
            placeholder={mic.listening ? 'Dinliyorum…' : 'Sor ya da bir kayıt söyle…'}
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.brand}
            autoFocus={!q && !voice}
            multiline
            submitBehavior="submit"
            returnKeyType="send"
            onSubmitEditing={() => ask(text)}
            style={{ flex: 1, maxHeight: 110, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0 }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mic.listening ? 'Dinlemeyi durdur' : 'Sesle söyle'}
            onPress={mic.toggle}
            style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: mic.listening ? colors.brand : colors.canvas }}>
            {mic.listening ? <View style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: '#FFFFFF' }} /> : <Icon name="mikrofon" size={20} color={colors.textPrimary} />}
          </Pressable>
          {!mic.listening ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gönder"
              disabled={!text.trim() || thinking}
              onPress={() => ask(text)}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brand, opacity: text.trim() && !thinking ? 1 : 0.4, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={16} height={16} viewBox="0 0 16 16">
                <Path d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </Svg>
            </Pressable>
          ) : null}
        </View>
        <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>Sohbetler 3 gün sonra silinir · Kayıtları kartlardan geri alabilirsin</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

function ActionCard({ action: a, onUndo, onConfirm, onCancel }: { action: ChatAction; onUndo: () => void; onConfirm: () => void; onCancel: () => void }) {
  const { colors } = useTheme();
  const settled = a.kind === 'done' ? a.undone : a.status !== 'pending';
  const status = a.kind === 'done' ? (a.undone ? 'Geri alındı' : 'Kaydedildi') : a.status === 'done' ? 'Onaylandı' : a.status === 'cancelled' ? 'Vazgeçildi' : 'Onayın gerekiyor';
  return (
    <View style={{ maxWidth: 320, gap: 10, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, opacity: settled ? 0.6 : 1 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Icon name={a.kind === 'confirm' && a.op === 'delete' ? 'cop' : a.kind === 'confirm' ? 'kalem' : 'tik'} size={18} color={colors.textPrimary} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.note, { color: colors.textPrimary, textDecorationLine: a.kind === 'done' && a.undone ? 'line-through' : 'none' }]}>{a.label}</Text>
          <Text style={[type.meta, { color: colors.textSecondary }]}>{status}</Text>
        </View>
        {a.kind === 'done' && !a.undone ? <TextAction label="Geri al" onPress={onUndo} /> : null}
      </View>
      {a.kind === 'confirm' && a.status === 'pending' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={onConfirm} style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand }}>
            <Text style={[type.note, { color: '#FFFFFF', fontFamily: fonts.semibold }]}>{a.op === 'delete' ? 'Sil' : 'Onayla'}</Text>
          </Pressable>
          <Pressable onPress={onCancel} style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.canvas }}>
            <Text style={[type.note, { color: colors.textPrimary, fontFamily: fonts.semibold }]}>Vazgeç</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
