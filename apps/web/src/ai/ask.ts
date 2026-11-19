import { generateText, modelMessageSchema, tool, type ModelMessage } from 'ai';
import { z } from 'zod';

import { HttpError } from '@/lib/http';
import { modelFor, PROVIDER_OPTIONS } from './config';
import { hasAdvice, unknownNumbers } from './guard';
import { ASK_RULES } from './rules';
import { logMetric } from './run';

/**
 * T7 — Finage'a Sor (docs/05 §5). The AI never sees the database: it asks for data with tool calls,
 * the phone runs the tool locally and sends back only the (aggregated, row-limited) result.
 * Write tools (add/update/delete…) are also executed by the phone: additions are saved at once with undo,
 * updates and deletions become a confirmation card the user approves in the chat.
 * Stateless: the conversation state for the current question travels with the client as an opaque array.
 */

const period = z.enum(['today', 'yesterday', 'this_week', 'last_week', 'this_month', 'last_month', 'last_3_months', 'last_6_months', 'this_year', 'last_year', 'custom']);
const isoDate = z.string().describe('YYYY-AA-GG');
const filters = z
  .object({
    category: z.string().max(40).optional().describe('Kategori adı veya key'),
    wallet: z.string().max(40).optional(),
    merchant: z.string().max(60).optional().describe('Mağaza/açıklama içinde geçen metin'),
    type: z.enum(['expense', 'income']).optional(),
    from: isoDate.optional().describe('period=custom için başlangıç (dahil)'),
    to: isoDate.optional().describe('period=custom için bitiş (dahil)'),
    min_amount: z.number().optional(),
    max_amount: z.number().optional(),
  })
  .optional();

const txItem = z.object({
  type: z.enum(['expense', 'income', 'transfer']),
  amount: z.number().min(0.01).describe('TL, ondalıklı (ör. 1284.5). Taksitte toplam tutar.'),
  date: isoDate.describe('Söylenmediyse bugün'),
  category: z.string().max(40).optional().describe('Bağlamdaki kategori key değeri; transfer için null'),
  wallet: z.string().max(40).optional().describe('Bağlamdaki cüzdan adı; söylenmediyse null'),
  to_wallet: z.string().max(40).optional().describe('Sadece transfer: hedef cüzdan adı'),
  merchant: z.string().max(60).optional().describe('Mağaza/kişi/kaynak, ör. "Migros", "Maaş"'),
  note: z.string().max(120).optional(),
  installments: z.number().int().min(1).max(36).describe('Peşin = 1'),
});

// No `execute`: generateText stops and returns the calls for the phone to run.
export const ASK_TOOLS = {
  // ---- read -------------------------------------------------------------------------------------------
  get_spending_summary: tool({
    description: 'Dönem toplamları (gelir ve gider ayrı), adet ve ortalama. Kategori/cüzdan/mağaza/gün/hafta/ay bazında gruplanabilir.',
    inputSchema: z.object({ period, group_by: z.enum(['category', 'wallet', 'merchant', 'day', 'week', 'month', 'none']), filters }),
  }),
  get_transactions: tool({
    description: 'İşlem listesi: id, tarih, tür, tutar, kategori, cüzdan, mağaza. Yeniden eskiye, en fazla 50 satır. Düzenleme/silme öncesi id bulmak için kullan.',
    inputSchema: z.object({ period, filters, limit: z.number().int().min(1).max(50) }),
  }),
  compare_periods: tool({
    description: 'İki dönemin giderlerini karşılaştırır (isteğe bağlı kategori kırılımı).',
    inputSchema: z.object({ a: period, b: period, group_by: z.enum(['category', 'none']) }),
  }),
  get_wallets: tool({ description: 'Cüzdan/hesap/kart bakiyeleri ve ileri tarihli (taksit vb.) bekleyen tutarlar.', inputSchema: z.object({}) }),
  get_limit_status: tool({ description: 'Bu dönemin limitleri: limit, harcanan, kullanım yüzdesi.', inputSchema: z.object({}) }),
  get_goal_progress: tool({ description: 'Hedefler: hedef tutar, biriken, yüzde, hedef tarih.', inputSchema: z.object({ goal: z.string().max(40).optional() }) }),
  get_net_worth: tool({ description: 'Varlıklar (altın, döviz, hisse, fon, kripto): değer, maliyet, kâr/zarar.', inputSchema: z.object({ breakdown: z.boolean() }) }),
  get_subscriptions: tool({ description: 'Aktif abonelikler: servis, tutar, döngü, sonraki yenileme.', inputSchema: z.object({}) }),
  get_debts: tool({ description: 'Açık borç/alacak kayıtları: kişi, yön, kalan tutar, vade.', inputSchema: z.object({}) }),
  get_recurring: tool({ description: 'Tekrarlayan kayıtlar: başlık, tutar, sıklık, sonraki tarih, mod, duraklatıldı mı.', inputSchema: z.object({}) }),
  get_settings: tool({ description: 'Profil ayarları: ad, maaş günü, ay başlangıç günü, tema.', inputSchema: z.object({}) }),
  get_upcoming: tool({ description: 'Önümüzdeki günlerdeki ödemeler (abonelik, taksit, ileri tarihli kayıt).', inputSchema: z.object({ days: z.number().int().min(1).max(90) }) }),

  // ---- write ------------------------------------------------------------------------------------------
  add_transactions: tool({
    description: 'Gelir/gider/transfer kaydeder (1–10 kalem). Hemen kaydedilir; kullanıcı sohbetten geri alabilir.',
    inputSchema: z.object({ items: z.array(txItem).min(1).max(10) }),
  }),
  update_transaction: tool({
    description: 'Var olan bir işlemi değiştirir. Önce get_transactions ile id bul. Kullanıcı onayına gider. Sadece değişecek alanları gönder.',
    inputSchema: z.object({
      id: z.string().max(60),
      changes: z.object({
        type: z.enum(['expense', 'income']).optional(),
        amount: z.number().min(0.01).optional(),
        date: isoDate.optional(),
        category: z.string().max(40).optional(),
        wallet: z.string().max(40).optional(),
        merchant: z.string().max(60).optional(),
        note: z.string().max(120).optional(),
      }),
    }),
  }),
  delete_transactions: tool({
    description: 'İşlemleri siler (en fazla 20). Önce get_transactions ile id bul. Kullanıcı onayına gider.',
    inputSchema: z.object({ ids: z.array(z.string().max(60)).min(1).max(20) }),
  }),
  manage_wallet: tool({
    description: 'Cüzdan/hesap/kart: create (yeni), update (ad, tür, açılış bakiyesi, kart limiti, hesap kesim/son ödeme günü), archive. create anında yapılır; update/archive onaya gider.',
    inputSchema: z.object({
      action: z.enum(['create', 'update', 'archive']),
      name: z.string().max(40).describe('create: yeni ad; diğerleri: mevcut cüzdanın adı'),
      new_name: z.string().max(40).optional(),
      type: z.enum(['cash', 'bank', 'credit_card', 'other']).optional().describe('Nakit, banka, kredi kartı, diğer'),
      opening_balance: z.number().optional().describe('TL; nakit/banka için açılış bakiyesi'),
      credit_limit: z.number().optional().describe('TL; kredi kartı limiti'),
      statement_day: z.number().int().min(1).max(31).optional(),
      due_day: z.number().int().min(1).max(31).optional(),
    }),
  }),
  adjust_balance: tool({
    description: 'Cüzdan bakiyesini gerçek tutara eşitler (fark kadar düzeltme kaydı). Ör. "nakitte aslında 3.200 var". Anında yapılır.',
    inputSchema: z.object({ wallet: z.string().max(40), actual_balance: z.number() }),
  }),
  manage_category: tool({
    description: 'Kategori: create, rename, hide, unhide, delete (yalnızca kullanıcının eklediği). create anında; diğerleri onaya gider.',
    inputSchema: z.object({
      action: z.enum(['create', 'rename', 'hide', 'unhide', 'delete']),
      name: z.string().max(40),
      kind: z.enum(['expense', 'income']).optional(),
      new_name: z.string().max(40).optional(),
    }),
  }),
  manage_goal: tool({
    description: 'Birikim hedefi: create, contribute (hedefe para koy), withdraw (hedeften çek), update, delete. create/contribute/withdraw anında; update/delete onaya gider.',
    inputSchema: z.object({
      action: z.enum(['create', 'contribute', 'withdraw', 'update', 'delete']),
      name: z.string().max(40),
      new_name: z.string().max(40).optional(),
      target: z.number().min(0.01).optional().describe('TL hedef tutar'),
      target_date: isoDate.optional(),
      amount: z.number().min(0.01).optional().describe('contribute/withdraw tutarı (TL)'),
      wallet: z.string().max(40).optional().describe('Paranın çıktığı/girdiği cüzdan; söylenmediyse boş'),
    }),
  }),
  manage_limit: tool({
    description: 'Aylık harcama limiti: set (koy/güncelle, anında) veya delete (onaya gider). category boşsa toplam limit.',
    inputSchema: z.object({ action: z.enum(['set', 'delete']), category: z.string().max(40).optional(), amount: z.number().min(0.01).optional() }),
  }),
  manage_subscription: tool({
    description: 'Abonelik: create (anında), update, cancel, delete (onaya gider).',
    inputSchema: z.object({
      action: z.enum(['create', 'update', 'cancel', 'delete']),
      name: z.string().max(40),
      amount: z.number().min(0.01).optional(),
      cycle: z.enum(['weekly', 'monthly', 'yearly']).optional(),
      next_date: isoDate.optional().describe('Sonraki ödeme günü'),
      wallet: z.string().max(40).optional(),
    }),
  }),
  manage_debt: tool({
    description: 'Borç/alacak: create (lent = ben borç verdim/alacağım var, borrowed = ben borç aldım), payment (kısmi/tam ödeme veya tahsilat), settle (kapat), delete. create/payment anında; settle/delete onaya gider.',
    inputSchema: z.object({
      action: z.enum(['create', 'payment', 'settle', 'delete']),
      person: z.string().max(60),
      direction: z.enum(['lent', 'borrowed']).optional(),
      amount: z.number().min(0.01).optional(),
      date: isoDate.optional(),
      due_date: isoDate.optional(),
      wallet: z.string().max(40).optional().describe('payment: paranın girdiği/çıktığı cüzdan'),
      note: z.string().max(120).optional(),
    }),
  }),
  trade_asset: tool({
    description: 'Varlık alım/satımı (döviz, altın, gümüş, fon, hisse, kripto). Anında yapılır. Birim fiyat bilinmiyorsa kullanıcıya sor.',
    inputSchema: z.object({
      side: z.enum(['buy', 'sell']),
      asset: z.string().max(60).describe('Ör. "Gram altın", "Çeyrek altın", "Dolar", "Euro", "Bitcoin", "THYAO", "AFT"'),
      quantity: z.number().min(0.00000001).describe('Adet/gram/lot/coin'),
      unit_price: z.number().min(0.01).describe('Birim fiyat, TL'),
      date: isoDate.optional(),
      wallet: z.string().max(40).optional().describe('Paranın çıktığı/girdiği cüzdan'),
    }),
  }),
  manage_recurring: tool({
    description: 'Tekrarlayan gelir/gider (kira, maaş, fatura): create (anında), pause, resume, delete (onaya gider). mode: confirm = her seferinde onay ister, auto = otomatik kaydeder.',
    inputSchema: z.object({
      action: z.enum(['create', 'pause', 'resume', 'delete']),
      title: z.string().max(60).describe('Ör. "Kira", "Maaş", "Elektrik"'),
      type: z.enum(['expense', 'income']).optional(),
      amount: z.number().min(0.01).optional(),
      frequency: z.enum(['weekly', 'monthly', 'yearly']).optional(),
      start_date: isoDate.optional().describe('İlk tarih'),
      category: z.string().max(40).optional(),
      wallet: z.string().max(40).optional(),
      mode: z.enum(['confirm', 'auto']).optional(),
    }),
  }),
  update_settings: tool({
    description: 'Profil/ayarlar: maaş günü, ay başlangıç günü, ad, tema. Onaya gider.',
    inputSchema: z.object({
      payday: z.number().int().min(1).max(31).optional(),
      month_start_day: z.number().int().min(1).max(28).optional(),
      display_name: z.string().max(40).optional(),
      theme: z.enum(['system', 'light', 'dark']).optional(),
    }),
  }),
};

export const askInput = z.object({
  question: z.string().min(1).max(1000),
  context: z.object({
    today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    weekday: z.string().max(12).optional(),
    monthStartDay: z.number().int().min(1).max(31),
    // Old app versions send plain names; new ones send {key, name, kind}.
    categories: z.array(z.union([z.string().max(40), z.object({ key: z.string().max(60), name: z.string().max(40), kind: z.enum(['expense', 'income']) })])).max(80),
    wallets: z.array(z.object({ name: z.string().max(40), type: z.string().max(20), balance_tl: z.number() })).max(30).default([]),
    month: z
      .object({ from: z.string().max(10), income_tl: z.number(), expense_tl: z.number(), count: z.number().int() })
      .optional(),
  }),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(2000) })).max(16).default([]),
  state: z.array(modelMessageSchema).max(30).default([]),
  toolResults: z
    .array(z.object({ toolCallId: z.string().max(100), toolName: z.string().max(40), result: z.unknown() }))
    .max(10)
    .default([]),
});

const MAX_ROUNDS = 6;

const ASK_PROMPT = `Görev: Finage uygulamasının içindeki asistansın ve uygulamada tam yetkin var. Kullanıcının verilerini analiz eder; işlem, cüzdan, kategori, hedef, limit, abonelik, borç/alacak, varlık alım-satımı, tekrarlayan kayıt ve ayarlarla ilgili her isteği araçlarla yaparsın. "Bunu yapamam, uygulamadan yap" deme; uygun araç varsa kullan. Gerçekten araç yoksa (ör. bildirim ayarı, yedekleme, uygulama kilidi) kısaca hangi ekrandan yapılacağını söyle.

Soru cevaplarken:
- Bağlamdaki özet (cüzdan bakiyeleri, bu ayın toplamı) yetiyorsa araç çağırmadan cevapla; yetmiyorsa ilgili araçla veri çek. Gerekirse birden fazla aracı aynı anda çağır.
- Araç sonucunda veya bağlamda olmayan bir sayıyı asla yazma. Hesap gerekiyorsa (fark, oran) yalnızca bu sayılardan yap.
- Önce doğrudan cevap (bir cümle, ana sayı), sonra gerekiyorsa "- " ile en fazla 6 maddelik döküm, en sonda gerekiyorsa tek somut öneri. Dönemi belirt (ör. "1–10 Kasım").
- Veri yoksa bunu açıkça söyle.

Kayıt yaparken:
- Kullanıcı bir harcama, gelir, ödeme, maaş, transfer bildirirse ("dün markete 450 verdim", "maaşım yattı 40 bin", "kiramı ödedim 15.000") soru sormadan add_transactions ile kaydet. Birden çok kalemi tek çağrıda gönder.
- "40 bin" = 40000, "1,5 milyon" = 1500000. Tarih söylenmediyse bugün; "dün", "geçen cuma", "ayın 5'i" gibi ifadeleri bugüne göre çöz.
- category: bağlamdaki listeden türe uygun (gider/gelir) key seç. Emin değilsen en yakın olanı seç.
- merchant: yalnızca gerçek bir mağaza/marka/kişi/kaynak adı söylendiyse yaz ("Migros", "Starbucks", "Ahmet", "Maaş"); "market", "kahve", "yemek" gibi genel kelimeler için merchant'ı boş bırak (kategori yeterli).
- wallet: söylenen cüzdanı bağlamdaki adlarla eşleştir ("garanti kartı" → "Garanti Bonus"); söylenmediyse null.
- Tutar yoksa kaydetme, kısaca tutarı sor.
- Diğer istekler: cüzdan aç/düzenle/arşivle → manage_wallet; "nakitte aslında X var" → adjust_balance; kategori → manage_category; hedef ve hedefe para koyma → manage_goal; limit → manage_limit; abonelik → manage_subscription; borç verdim/aldım, ödeme → manage_debt; altın/döviz/hisse/fon/kripto aldım-sattım → trade_asset; kira/maaş gibi düzenli kayıt → manage_recurring; maaş günü, ay başı, tema → update_settings.
- Eksik zorunlu bilgi varsa (tutar, birim fiyat, kişi adı) yalnızca onu kısaca sor; makul varsayılanı olanları (tarih = bugün, sıklık = aylık, cüzdan türü = nakit) sorma.
- Araç "ambiguous" dönerse hint'teki adayları kullanıcıya sor; "not_found" dönerse mevcut kayıtları ilgili okuma aracıyla bulup tekrar dene.
- Değiştirme/silme: önce get_transactions ile doğru kaydı bul (tarih, tutar, mağaza ile eşleştir). Birden fazla aday varsa hangisi olduğunu sor. Bulunca update_transaction / delete_transactions çağır.
- Sonuç "awaiting_confirmation" ise (değiştirme, silme, arşivleme, iptal, ayarlar): "Aşağıdaki kartla onaylarsan …" de; işlemi yapılmış gibi anlatma.
- Kayıttan sonra ne yaptığını tek kısa cümleyle özetle (tutar, kategori, tarih). Araç ok:false dönerse nedenini söyle.`;

const categoryLine = (c: z.infer<typeof askInput>['context']['categories'][number]) =>
  typeof c === 'string' ? c : `${c.key}=${c.name} (${c.kind === 'income' ? 'gelir' : 'gider'})`;

function contextBlock(c: z.infer<typeof askInput>['context']) {
  const lines = [`Bugün: ${c.today}${c.weekday ? ` (${c.weekday})` : ''}. Ay başlangıç günü: ${c.monthStartDay}.`];
  if (c.month) lines.push(`Bu dönem (${c.month.from} → bugün): gelir ${c.month.income_tl} TL, gider ${c.month.expense_tl} TL, ${c.month.count} işlem.`);
  if (c.wallets.length) lines.push(`Cüzdanlar: ${c.wallets.map((w) => `${w.name} [${w.type}] ${w.balance_tl} TL`).join('; ')}.`);
  lines.push(`Kategoriler (key=ad): ${c.categories.map(categoryLine).join(', ')}.`);
  return lines.join('\n');
}

const WRITE_TOOLS = new Set(Object.keys(ASK_TOOLS).filter((k) => !k.startsWith('get_') && k !== 'compare_periods'));

/** "kaydettim / güncelledim / açtım / sildim …" — a first-person past-tense claim of having changed data. */
const CLAIM = /\b(kaydett?im|kaydedildi|ekledim|eklendi|güncelledim|güncellendi|değiştirdim|sildim|silindi|açtım|oluşturdum|oluşturuldu|arşivledim|iptal ettim|ayarladım|düzelttim|tanımladım|koydum|aktardım)\b/i;
const claimsChange = (text: string) => CLAIM.test(text) && !/onaylarsan|onayla/i.test(text);

function calledWriteTool(state: ModelMessage[]) {
  return state.some((m) => m.role === 'assistant' && Array.isArray(m.content) && m.content.some((p) => p.type === 'tool-call' && WRITE_TOOLS.has(p.toolName)));
}

export async function runAsk(raw: z.infer<typeof askInput>, plan: string) {
  const { id, provider, model } = modelFor('ask');
  const started = Date.now();

  const state: ModelMessage[] = [...raw.state];
  if (raw.toolResults.length) {
    state.push({
      role: 'tool',
      content: raw.toolResults.map((r) => ({
        type: 'tool-result' as const,
        toolCallId: r.toolCallId,
        toolName: r.toolName,
        output: { type: 'json' as const, value: JSON.parse(JSON.stringify(r.result ?? null)) },
      })),
    });
  }
  const rounds = state.filter((m) => m.role === 'assistant').length;
  if (rounds > MAX_ROUNDS) throw new HttpError(400, 'too_many_rounds');

  const messages: ModelMessage[] = [
    ...raw.history.map((h) => ({ role: h.role, content: h.text }) as ModelMessage),
    { role: 'user', content: raw.question },
    ...state,
  ];

  const res = await generateText({
    model,
    providerOptions: PROVIDER_OPTIONS,
    instructions: `${ASK_RULES}\n\n${ASK_PROMPT}\n\n${contextBlock(raw.context)}`,
    messages,
    tools: ASK_TOOLS,
    toolChoice: rounds >= MAX_ROUNDS ? 'none' : 'auto',
    abortSignal: AbortSignal.timeout(25_000),
    maxRetries: 0, // a retry on a rate limit only burns another request of the per-minute budget
  });
  const nextState = [...state, ...res.responseMessages];

  logMetric({ task: 'ask', provider, model: id, plan, status: 'ok', round: rounds, latency_ms: Date.now() - started, input_tokens: res.usage.inputTokens, output_tokens: res.usage.outputTokens });

  if (res.toolCalls.length) {
    return {
      type: 'tool_calls' as const,
      calls: res.toolCalls.map((c) => ({ toolCallId: c.toolCallId, toolName: c.toolName, input: c.input })),
      state: nextState,
    };
  }

  // The model sometimes *says* it saved / changed something without calling a tool. Never let that reach the user:
  // force a tool call once; if it still refuses, the answer is dropped.
  if (claimsChange(res.text) && !calledWriteTool(state) && rounds < MAX_ROUNDS) {
    const nudge: ModelMessage = { role: 'user', content: 'Bu değişikliği gerçekten yapmak için ilgili aracı şimdi çağır. Araç çağırmadan "yaptım" deme.' };
    const forced = await generateText({
      model,
      providerOptions: PROVIDER_OPTIONS,
      instructions: `${ASK_RULES}\n\n${ASK_PROMPT}\n\n${contextBlock(raw.context)}`,
      messages: [...messages, nudge],
      tools: ASK_TOOLS,
      toolChoice: 'required',
      abortSignal: AbortSignal.timeout(20_000),
      maxRetries: 0,
    }).catch(() => null);
    logMetric({ task: 'ask', provider, model: id, plan, status: 'retry', error: 'claimed_without_tool' });
    if (forced?.toolCalls.length) {
      return {
        type: 'tool_calls' as const,
        calls: forced.toolCalls.map((c) => ({ toolCallId: c.toolCallId, toolName: c.toolName, input: c.input })),
        state: [...state, nudge, ...forced.responseMessages],
      };
    }
    return { type: 'answer' as const, text: null, fallback: true };
  }

  // Numbers may come from anything the model was shown: the question, earlier turns, the context snapshot,
  // tool inputs (amounts the user dictated) and tool results.
  const evidence = { question: raw.question, history: raw.history, context: raw.context, state };
  let text = res.text.trim();
  if (!text && state.length) {
    // Gemini sometimes ends a tool round with an empty message; ask once more for the wrap-up text, tools off.
    const again = await generateText({
      model,
      providerOptions: PROVIDER_OPTIONS,
      instructions: `${ASK_RULES}\n\n${ASK_PROMPT}\n\n${contextBlock(raw.context)}`,
      messages: [...messages, ...res.responseMessages, { role: 'user', content: 'Az önceki araç sonuçlarına göre bana kısa cevabını yaz.' }],
      toolChoice: 'none',
      tools: ASK_TOOLS,
      abortSignal: AbortSignal.timeout(15_000),
      maxRetries: 0,
    }).catch(() => null);
    text = again?.text.trim() ?? '';
  }
  const safe = Boolean(text) && !hasAdvice(text) && unknownNumbers(text, evidence, { derived: true }).length === 0;
  if (!safe) logMetric({ task: 'ask', provider, model: id, plan, status: 'fallback', error: !text ? 'empty' : hasAdvice(text) ? 'advice_filter' : 'number_check' });
  return {
    type: 'answer' as const,
    text: safe ? text : null, // null → the app shows its "yanıt veremiyorum" state
    fallback: !safe,
  };
}
