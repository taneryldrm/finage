import { z } from 'zod';

import type { QuotaKind } from '@/lib/quota';

/**
 * AI task catalog (docs/05 §4). Each task: input schema (what the phone may send — minimal, anonymous),
 * output schema, prompt, quota bucket and whether generated text goes through the number check.
 */

const category = z.object({ key: z.string().max(40), name: z.string().max(40) });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const metrics = z.record(z.string().max(60), z.union([z.number(), z.string().max(80), z.boolean(), z.null()]));

export type TaskDef = {
  input: z.ZodType;
  output: z.ZodType;
  prompt: string;
  quota?: QuotaKind;
  premiumOnly?: boolean;
  numberCheck?: boolean;
  timeoutMs: number;
};

const confidence = z.number().min(0).max(1);

export const TASKS = {
  /** T1 — natural-language entry. */
  parse_transaction: {
    input: z.object({
      text: z.string().min(1).max(500),
      today: isoDate,
      timezone: z.string().max(60),
      categories: z.array(category).max(80),
      wallets: z.array(z.string().max(40)).max(30),
      rules: z.array(z.object({ merchant: z.string().max(60), category_key: z.string().max(40) })).max(50).default([]),
    }),
    output: z.object({
      transactions: z
        .array(
          z.object({
            type: z.enum(['expense', 'income', 'transfer']),
            amount: z.number().describe('Tutar, TL cinsinden ondalıklı sayı (ör. 1284.5)'),
            currency: z.string().describe('ISO kodu, varsayılan TRY'),
            date: isoDate,
            merchant: z.string().nullable(),
            category_key: z.string().describe('Verilen kategori listesindeki key'),
            wallet_name: z.string().nullable(),
            installments: z.number().int().min(1).max(36),
            note: z.string().nullable(),
            confidence: z.object({ amount: confidence, date: confidence, category: confidence }),
          }),
        )
        .max(10),
      clarification: z.string().nullable().describe('Belirsizlik varsa kullanıcıya sorulacak kısa soru'),
    }),
    prompt: `Görev: Kullanıcının yazdığı cümleden bir veya daha fazla harcama/gelir kaydı çıkar.
- Göreli tarihleri (dün, geçen cuma, ayın 5'i) "today" ve "timezone" ile çöz.
- category_key mutlaka "categories" listesinden olmalı. Kullanıcı kuralı ("rules") mağazayla eşleşirse onu kullan.
- "3 taksit" gibi ifadelerde installments alanını doldur; tutar toplam tutardır.
- Cüzdan adı cümlede geçiyorsa "wallets" listesinden eşleştir, yoksa null.
- Emin olmadığın alanın confidence değerini düşük ver. Tutar yoksa transactions boş, clarification dolu olsun.`,
    quota: 'nl',
    timeoutMs: 3000,
  },

  /** T2 — receipt text read on the device (card numbers already masked). */
  parse_receipt: {
    input: z.object({ text: z.string().min(1).max(4000), today: isoDate, categories: z.array(category).max(80) }),
    // Keep this schema simple: Gemini structured output rejects regex patterns on nullable fields and long bounded
    // arrays ("schema produces a constraint that has too many states"). The phone validates the date format.
    output: z.object({
      merchant: z.string().nullable(),
      date: z.string().nullable().describe('YYYY-MM-DD'),
      total: z.number().nullable(),
      vat: z.number().nullable(),
      items: z.array(z.object({ name: z.string(), qty: z.number(), price: z.number() })),
      category_key: z.string(),
      confidence: z.object({ merchant: confidence, date: confidence, total: confidence }),
    }),
    prompt: `Görev: Türk fişinden okunan metinden mağaza, tarih, toplam (TOPLAM / TOP satırı), KDV ve ürün satırlarını çıkar.
- Tutarlar TL, ondalıklı sayı. "*" ve "%" işaretlerini temizle.
- category_key verilen listeden seçilmeli.
- Okunamayan alanı null bırak, uydurma.`,
    quota: 'receipt',
    timeoutMs: 6000,
  },

  /** T3 — categorize a merchant when local rules and the dictionary miss. */
  categorize: {
    input: z.object({ merchant: z.string().min(1).max(80), categories: z.array(category).max(80) }),
    output: z.object({ category_key: z.string(), merchant_normalized: z.string(), confidence }),
    prompt: `Görev: Mağaza/açıklama adını normalize et ("MIGROS TIC A.S. 4512" → "Migros") ve verilen kategorilerden en uygun key'i seç.`,
    timeoutMs: 2000,
  },

  /** T10 — subscription name normalization. */
  normalize_subscription: {
    input: z.object({ description: z.string().min(1).max(120) }),
    output: z.object({ name: z.string().max(40), confidence }),
    prompt: `Görev: Banka/kart açıklamasını abonelik servis adına çevir ("NETFLIX.COM IST" → "Netflix", "SPOTIFY P1A2B3" → "Spotify").`,
    timeoutMs: 2000,
  },

  /** T4 — insight text for a rule the device already triggered. */
  insight_text: {
    input: z.object({
      kind: z.string().max(40),
      metrics,
      context: z.object({ goal: z.string().max(60).nullable().optional(), limit: z.string().max(60).nullable().optional() }).optional(),
      past_feedback_for_kind: z.enum(['up', 'down', 'none']).default('none'),
    }),
    output: z.object({
      title: z.string().max(40),
      body: z.string().max(240).describe('En fazla 2 cümle'),
      action: z.object({ type: z.enum(['set_limit', 'open_report', 'open_goal', 'open_subscription', 'none']), label: z.string().max(24) }),
    }),
    prompt: `Görev: Cihazın hesapladığı içgörü için kısa başlık (≤ 40 karakter) ve en fazla 2 cümlelik metin yaz.
- Olgu → anlamı → küçük somut adım. Sadece metrics içindeki sayıları kullan.
- past_feedback_for_kind "down" ise daha yumuşak ve kısa yaz.`,
    numberCheck: true,
    timeoutMs: 3000,
  },

  /** T5 — weekly digest cards. Free plan gets only the first card (docs/11 §3). */
  weekly_digest: {
    input: z.object({
      week_start: isoDate,
      this_week: z.record(z.string().max(40), z.number()),
      last_week: z.record(z.string().max(40), z.number()),
      avg_4w: z.record(z.string().max(40), z.number()),
      total_this_week: z.number(),
      total_last_week: z.number(),
      limits: z.array(z.object({ category: z.string().max(40), spent: z.number(), limit: z.number() })).max(20).default([]),
      goals: z.array(z.object({ name: z.string().max(40), saved: z.number(), target: z.number(), delta_days: z.number().nullable() })).max(10).default([]),
      insights: z.array(z.object({ kind: z.string().max(40), metrics })).max(10).default([]),
      subscriptions: z.array(z.object({ name: z.string().max(40), old: z.number().nullable(), new: z.number() })).max(10).default([]),
      net_worth_change: z.number().nullable().default(null),
    }),
    output: z.object({
      cards: z
        .array(
          z.object({
            kind: z.enum(['total', 'category', 'subscription', 'goal', 'limit', 'positive']),
            title: z.string().max(60),
            metric: z.object({ value: z.number(), unit: z.enum(['TRY', 'percent', 'days']), ref: z.string().max(40) }),
            body: z.string().max(240),
            action: z.object({ type: z.enum(['set_limit', 'open_report', 'open_goal', 'open_subscription', 'none']), label: z.string().max(24) }),
          }),
        )
        .min(1)
        .max(5),
    }),
    prompt: `Görev: Haftalık özet için 3–5 kart üret. İlk kart her zaman haftanın toplam harcaması ("total").
- Her kart: başlık, tek büyük metrik, 1–2 cümle, uygun aksiyon.
- En dikkat çekici değişimleri seç (2 katına çıkan kategori, zam, hedefe yaklaşma, limit aşımı). Olumlu bir kartla bitir.
- Sadece verilen sayıları kullan.`,
    numberCheck: true,
    timeoutMs: 5000,
  },

  /** T6 — "Alsam mı?". The device computed the impact; AI only comments. */
  should_i_buy: {
    input: z.object({
      product: z.string().min(1).max(80),
      priceMinor: z.number().int().positive(),
      installments: z.number().int().min(1).max(36).default(1),
      remainingBeforeMinor: z.number().int(),
      remainingAfterMinor: z.number().int(),
      goal: z.object({ name: z.string().max(40), delayDays: z.number().int() }).nullable().default(null),
      workHours: z.number().nullable().default(null),
      monthlyInstallmentMinor: z.number().int().nullable().default(null),
    }),
    output: z.object({
      assessment: z.string().max(400).describe('2–3 cümle; son cümle kararı kullanıcıya bırakır'),
      alternatives: z
        .array(z.object({ kind: z.enum(['wait', 'second_hand', 'cheaper', 'after_goal']), text: z.string().max(140) }))
        .min(2)
        .max(3),
    }),
    prompt: `Görev: Kullanıcı bir ürünü almayı düşünüyor. Cihazın hesapladığı etkiyi 2–3 cümleyle yorumla ve 2–3 alternatif öner.
- Kesin "al" ya da "alma" deme; son cümle kararı kullanıcıya bıraksın.
- Taksiti teşvik etme.`,
    quota: 'buy',
    numberCheck: true,
    timeoutMs: 4000,
  },

  /** T8 — AI limit suggestion (Premium). */
  limit_plan: {
    input: z.object({
      averages: z.array(z.object({ category_key: z.string().max(40), avgMinor: z.number().int() })).max(40),
      fixed: z.array(z.string().max(40)).max(40),
      incomeRange: z.string().max(40),
      incomeMinor: z.number().int().positive(),
      goalNeedsMinor: z.number().int().min(0),
    }),
    output: z.object({
      totalMinor: z.number().int(),
      items: z.array(z.object({ category_key: z.string(), amountMinor: z.number().int(), reason: z.string().max(120) })).max(40),
    }),
    prompt: `Görev: Son 3 ay ortalamalarına göre gerçekçi aylık kategori limitleri öner (kuruş cinsinden tamsayı).
- Sabit giderlere (fixed) dokunma; değişken kategorilerde %5–20 arası makul kesinti öner.
- totalMinor, items toplamına eşit olmalı ve incomeMinor − goalNeedsMinor değerini aşmamalı.`,
    premiumOnly: true,
    timeoutMs: 5000,
  },

  /** T9 — AI goal plan (Premium). projected_date is re-computed on the device. */
  goal_plan: {
    input: z.object({
      goal: z.string().max(40),
      gapMinor: z.number().int().positive(),
      targetDate: isoDate.nullable(),
      today: isoDate,
      cuttable: z.array(z.object({ category_key: z.string().max(40), avgMinor: z.number().int() })).max(40),
    }),
    output: z.object({
      steps: z.array(z.object({ category_key: z.string(), monthlyCutMinor: z.number().int(), reason: z.string().max(120) })).max(6),
      projected_date: isoDate,
    }),
    prompt: `Görev: Hedef açığını kapatmak için kısılabilir kategorilerden en fazla 6 somut aylık kesinti öner (kuruş, tamsayı).
- Kesinti bir kategorinin ortalamasının %30'unu geçmesin.`,
    premiumOnly: true,
    timeoutMs: 5000,
  },
} satisfies Record<string, TaskDef>;

export type TaskName = keyof typeof TASKS;
export const isTask = (t: string): t is TaskName => t in TASKS;
