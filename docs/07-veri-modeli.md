# 07 — Veri Modeli

| | |
|---|---|
| **Doküman** | 07 — Veri Modeli |
| **Faz** | 1 — Tanımlama |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [03 PRD](03-PRD.md) · [06 Teknik Mimari](06-teknik-mimari.md) |

---

## 1. Genel kurallar

| Kural | Uygulama |
|---|---|
| Konum | Tüm kullanıcı verisi **telefonda**, SQLCipher ile şifreli SQLite (Drizzle ORM). Sunucuda yalnızca §4'teki geçici kayıtlar. |
| Kimlik | `id TEXT` — UUID v7 |
| Ortak kolonlar | `created_at`, `updated_at` (UTC ISO), `deleted_at` (yumuşak silme) — "ortak" ile işaretli tablolarda |
| Para | `*_minor INTEGER` = kuruş (veya ilgili birimin 1/100'ü); float yok |
| Miktar (varlık) | `*_qty INTEGER` = adet × 10⁸ (kripto, gram altın, fon payı için yeterli hassasiyet) |
| Kur | `fx_rate INTEGER` = 1 birim yabancı para karşılığı TRY × 10⁶ |
| Tarih | Zaman damgası UTC ISO (`occurred_at`) + kullanıcının yerel günü `local_date TEXT (YYYY-MM-DD)` |
| Dönem | `period_key TEXT` = ay başlangıç gününe göre dönemin başlangıç tarihi (örn. `2026-10-15`) |
| Enum | `TEXT` + `CHECK` kısıtı |
| Silme | Silinenler 30 gün `deleted_at` ile tutulur, "Son silinenler"de görünür; sonra kalıcı silinir |
| Para birimi | Her işlem **kendi biriminde**; TRY karşılığı işlem günü kuruyla `amount_base_minor`'da saklanır |

---

## 2. Tablolar (cihaz)

### 2.1 Kullanıcı ve ayarlar

**`profile`** (tek satır)
| Kolon | Tip | Not |
|---|---|---|
| id | TEXT PK | sabit `me` |
| display_name | TEXT? | |
| base_currency | TEXT | `TRY` |
| income_range | TEXT? | `lt25k`, `25_45k`, `45_70k`, `70_100k`, `100_150k`, `gt150k`, `undisclosed` |
| payday | INTEGER? | 1–31; null = düzenli maaş yok |
| month_start_day | INTEGER | 1–31, varsayılan `payday ?? 1` |
| timezone | TEXT | `Europe/Istanbul` |
| locale | TEXT | `tr-TR` |
| ai_consent | INTEGER (0/1) | |
| ai_consent_at | TEXT? | |
| onboarding_completed_at | TEXT? | |
| created_at, updated_at | TEXT | |

**`app_settings`** (anahtar-değer)
| key | value (JSON) — örnekler |
|---|---|
| `theme` | `"system"` |
| `haptics` | `true` |
| `notifications` | `{ daily: { on: false, time: "21:00" }, weekly: true, limits: true, card_due: 2, subs: 2, debts: true, quiet: ["23:00","08:00"] }` |
| `app_lock` | `{ on: true, method: "biometric" }` |
| `backup` | `{ provider: "icloud", auto: true, last_at, last_size, recovery_confirmed: true }` |
| `install_id` | anonim kurulum kimliği (Keychain'de de) |
| `ai_quota_cache` | `{ period: "2026-11", used: { parse_transaction: 12, … }, limits: {...} }` |

### 2.2 Cüzdanlar ve kategoriler

**`wallets`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| name | TEXT | |
| type | TEXT | `cash` · `bank` · `credit_card` · `other` |
| currency | TEXT | |
| initial_balance_minor | INTEGER | |
| credit_limit_minor | INTEGER? | kart |
| statement_day, due_day | INTEGER? | kart |
| color, icon | TEXT | |
| sort_order | INTEGER | |
| archived_at | TEXT? | |

**`categories`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| parent_id | TEXT? → categories | **en fazla 1 alt seviye** (alt kategorinin `parent_id`'si olan kategori seçilemez) |
| kind | TEXT | `expense` · `income` |
| system_key | TEXT? UNIQUE | `groceries`, `dining`, `cafe`, `transport` … (AI eşleme anahtarı) |
| name, icon, color | TEXT | |
| sort_order | INTEGER | |
| is_hidden | INTEGER | |

Özel sistem kategorileri (gizli, seçilemez): `adjustment` (bakiye düzeltme), `transfer`, `goal_contribution`.

**`merchant_rules`** — öğrenen kategorizasyon
| Kolon | Tip | Not |
|---|---|---|
| pattern | TEXT UNIQUE | normalize edilmiş anahtar (küçük harf, Türkçe karakter normalize, şube/şehir ekleri atılmış) |
| merchant_normalized | TEXT | "Migros" |
| category_id | TEXT → categories | |
| hits | INTEGER | |
| updated_at | TEXT | |

### 2.3 İşlemler

**`transactions`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| type | TEXT | `expense` · `income` · `transfer` · `adjustment` |
| amount_minor | INTEGER | > 0 |
| currency | TEXT | işlemin kendi birimi |
| fx_rate | INTEGER? | currency ≠ TRY ise |
| amount_base_minor | INTEGER | TRY karşılığı |
| wallet_id | TEXT → wallets | |
| to_wallet_id | TEXT? → wallets | transfer |
| to_amount_minor | INTEGER? | farklı birimli transfer |
| category_id | TEXT? → categories | |
| merchant_raw | TEXT? | |
| merchant_normalized | TEXT? | |
| note | TEXT? | |
| occurred_at | TEXT | UTC |
| local_date | TEXT | |
| period_key | TEXT | hesaplanmış, indeksli |
| source | TEXT | `manual` · `nl` · `receipt` · `recurring` · `import` |
| ai_confidence | REAL? | |
| installment_plan_id | TEXT? → installment_plans | |
| installment_no | INTEGER? | 1..n |
| recurring_rule_id | TEXT? → recurring_rules | |
| subscription_id | TEXT? → subscriptions | |
| receipt_id | TEXT? → receipts | |

İndeksler: `(local_date DESC)`, `(period_key, type, category_id)`, `(wallet_id, local_date)`, `(merchant_normalized, local_date)`, `(deleted_at)`.

**`tags`** — `id`, `name UNIQUE`
**`transaction_tags`** — `transaction_id`, `tag_id` (PK birlikte)

**`installment_plans`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| wallet_id | TEXT → wallets | kredi kartı |
| total_minor, currency | INTEGER, TEXT | |
| count | INTEGER | 2–36 |
| first_period_key | TEXT | ilk taksitin kart dönemi |
| merchant_normalized, category_id | | |

Taksitler `transactions` satırlarıdır (`installment_no`); kuruş farkı 1. taksitte.

**`recurring_rules`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| template | TEXT (JSON) | tür, tutar, birim, cüzdan, kategori, mağaza, not |
| frequency | TEXT | `weekly` · `monthly` · `yearly` |
| interval | INTEGER | |
| anchor_date | TEXT | |
| next_run_date | TEXT | |
| end_date | TEXT? | |
| mode | TEXT | `auto` · `confirm` |
| remind_days_before | INTEGER | |
| paused_at | TEXT? | |

**`receipts`** — fiş **görseli saklanmaz**
| Kolon | Tip | Not |
|---|---|---|
| id | TEXT PK | |
| merchant, total_minor, vat_minor, local_date | | okunan veri |
| items | TEXT (JSON) | `[{ name, qty, price_minor }]` |
| ocr_source | TEXT | `device` · `device+ai_text` · `ai_image` |
| created_at | TEXT | |

### 2.4 Planlama

**`limits`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| scope | TEXT | `total` · `category` · `tag` |
| category_id / tag_id | TEXT? | |
| amount_minor | INTEGER | TRY |
| rollover | INTEGER | |
| source | TEXT | `manual` · `ai` |
| starts_period_key | TEXT | |
| ends_period_key | TEXT? | |

**`goals`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| name, emoji | TEXT | |
| image_uri | TEXT? | yerel dosya |
| target_minor, currency | INTEGER, TEXT | |
| target_date | TEXT? | |
| linked_wallet_id / linked_asset_id | TEXT? | bağlıysa ilerleme bu değerden |
| status | TEXT | `active` · `completed` · `archived` |
| completed_at | TEXT? | |

**`goal_contributions`** (ortak) — `goal_id`, `amount_minor`, `wallet_id?`, `local_date`, `note?`

**`subscriptions`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| name | TEXT | |
| service_key | TEXT? | hazır listeden (`netflix`, `spotify` …) |
| merchant_normalized | TEXT | eşleme |
| amount_minor, currency | | son tutar |
| cycle | TEXT | `weekly` · `monthly` · `yearly` |
| next_renewal_date | TEXT | |
| trial_ends_date | TEXT? | |
| status | TEXT | `suggested` · `active` · `cancelled` · `ignored` |
| cancelled_at | TEXT? | |
| remind_days_before | INTEGER | |
| wallet_id, category_id | TEXT? | |

**`subscription_prices`** — `subscription_id`, `amount_minor`, `effective_date` (zam geçmişi)

### 2.5 Varlıklar ve borçlar

**`assets`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| type | TEXT | `fx` · `gold` · `silver` · `fund` · `stock` · `crypto` · `other` |
| code | TEXT | `USD`, `XAU_GRAM`, `XAU_CEYREK`, `TEFAS:AFT`, `BIST:THYAO`, `CG:bitcoin` |
| name | TEXT | |
| unit | TEXT | `piece` · `gram` · `share` · `coin` |
| manual_price_minor | INTEGER? | fiyatı olmayan varlık |
| sort_order | INTEGER | |

**`asset_trades`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| asset_id | TEXT → assets | |
| side | TEXT | `buy` · `sell` |
| qty | INTEGER | × 10⁸ |
| unit_price_minor | INTEGER | TRY |
| fee_minor | INTEGER | |
| wallet_id | TEXT? | kaynak/hedef cüzdan (opsiyonel; seçilirse bağlı transfer işlemi oluşur) |
| local_date | TEXT | |

Ortalama maliyet: ağırlıklı ortalama yöntemi; gerçekleşmiş K/Z satışta hesaplanır.

**`prices`** — sunucudan gelen gün sonu fiyat önbelleği
| code TEXT | price_minor INTEGER (TRY) | as_of TEXT | source TEXT | PK (code, as_of) |

**`fx_rates`** — `currency`, `date`, `rate` (× 10⁶) · PK (currency, date)

**`debts`** (ortak)
| Kolon | Tip | Not |
|---|---|---|
| counterparty_name | TEXT | **AI'a asla gönderilmez** |
| direction | TEXT | `lent` (alacak) · `borrowed` (borç) |
| unit | TEXT | `TRY`, `USD`, `EUR`, `XAU_GRAM` … |
| amount_qty | INTEGER | birim × 10⁸ (TRY için de tutarlılık amacıyla) |
| local_date | TEXT | |
| due_date | TEXT? | |
| note | TEXT? | |
| status | TEXT | `open` · `settled` |
| share_link_id | TEXT? | sunucudaki link kimliği |
| share_link_expires_at | TEXT? | |

**`debt_payments`** (ortak) — `debt_id`, `amount_qty`, `wallet_id?`, `local_date`, `note?`

### 2.6 Koç ve AI

**`insights`**
| Kolon | Tip | Not |
|---|---|---|
| id | TEXT PK | |
| kind | TEXT | `anomaly` · `pace` · `frequent_small` · `price_increase` · `inflation_lens` · `installment_load` · `goal` · `positive` |
| dedupe_key | TEXT UNIQUE | aynı içgörünün tekrarını engeller (örn. `anomaly:dining:2026-W45`) |
| metrics | TEXT (JSON) | cihazda hesaplanan sayılar (sayı denetiminin kaynağı) |
| title, body | TEXT | |
| action | TEXT (JSON)? | |
| text_source | TEXT | `ai` · `template` |
| status | TEXT | `new` · `seen` · `acted` · `dismissed` |
| feedback | INTEGER? | −1 / 1 |
| created_at, expires_at | TEXT | |

**`weekly_digests`** — `week_start` PK, `cards` (JSON), `plan` (`free`/`premium`), `generated_at`, `completed_at?`

**`buy_decisions`** (ortak)
| item_name | price_minor | installments | analysis (JSON: hesaplar + AI metni) | decision (`pending` · `bought` · `skipped` · `later`) | remind_at? | decided_at? |

**`savings_events`** — kazanılan tasarruf kaynakları
| source (`buy_skipped` · `subscription_cancelled`) | ref_id | amount_minor | local_date |

**`chat_messages`** — tek sohbet dizisi
| id | role (`user` · `assistant` · `tool`) | content (JSON: metin, kart referansı, araç çağrısı/sonucu) | created_at |

### 2.7 Sistem

**`scheduled_notifications`** — planlanan yerel bildirimlerin kaydı (yeniden planlama için)
| id | kind | ref_id | fire_at | os_id |

**`period_summaries`** — hız için önbellek (her kayıt/düzenleme/silmede ilgili satırlar yeniden hesaplanır)
| period_key | category_id | wallet_id | expense_minor | income_minor | tx_count | updated_at | PK (period_key, category_id, wallet_id) |

**`__drizzle_migrations`** — migration geçmişi

---

## 3. Hesaplanan değerler (saklanmaz)

| Değer | Hesap |
|---|---|
| Cüzdan bakiyesi | `initial_balance` + gelirler − giderler ± transferler ± düzeltmeler (kendi biriminde) |
| Kart dönem borcu | Son kesimden sonraki giderler + bu döneme düşen taksitler − kart ödemeleri |
| Varlık değeri | Σ(alım qty − satım qty) × son fiyat (veya manuel fiyat) |
| Net varlık | Σ cüzdan bakiyeleri (TRY) + Σ varlık değerleri + açık alacaklar − açık borçlar − kart borçları |
| Limit durumu | `period_summaries` üzerinden harcanan / limit (+ devreden), hız = harcanan% ÷ geçen gün% |
| Günlük harcanabilir / ay sonu tahmini | [03 FR-HOME-02/03](03-PRD.md#m06--ana-sayfa-ve-ay-sonu-tahmini-home) |
| Kazanılan tasarruf | Σ `savings_events.amount_minor` |
| Enflasyon lensi | Aynı mağaza/kategoride dönemler arası: fiyat etkisi (birim/ortalama sepet değişimi) ve miktar etkisi (ziyaret/adet değişimi) |

Tüm hesaplar `domain/` içinde saf fonksiyonlardır ve birim testlidir.

---

## 4. İlişki diyagramı

```
profile ─ app_settings

wallets 1─* transactions *─1 categories (parent_id ─ 1 seviye)
   │            │ *─1 installment_plans
   │            │ *─1 recurring_rules
   │            │ *─1 subscriptions 1─* subscription_prices
   │            │ *─1 receipts
   │            └ *─* tags
   │
   ├─* asset_trades *─1 assets ─ prices (code)
   ├─* goal_contributions *─1 goals ─(opsiyonel) wallets / assets
   └─* debt_payments *─1 debts

limits *─1 categories | tags
merchant_rules *─1 categories
insights · weekly_digests · buy_decisions ─ savings_events · chat_messages
period_summaries (önbellek) · scheduled_notifications · fx_rates
```

---

## 5. Sunucu tarafı kayıtlar (Upstash Redis)

Kullanıcıya ait finansal veri **yoktur**; tek istisna kullanıcının açıkça paylaştığı borç linkidir.

| Anahtar | Değer | Ömür |
|---|---|---|
| `q:{install_id}:{yyyymm}:{task}` | Kota sayacı | 40 gün |
| `rl:{install_id}:{dakika}` | Hız sınırı sayacı | 2 dk |
| `att:{install_id}` | Cihaz doğrulama anahtar bilgisi | 1 yıl (yenilenir) |
| `ent:{rc_app_user_id}` | Premium durumu önbelleği (RevenueCat'ten) | 1 sa |
| `prices:latest` | Tüm varlık fiyatları JSON (`code → { price, as_of, source }`) | Bir sonraki cron |
| `prices:{yyyy-mm-dd}` | Günlük fiyat arşivi (grafikler için) | 400 gün |
| `dl:{link_id}` | `{ first_name, direction, amount, unit, remaining, due_date, created_at }` | 30 gün veya iptal |
| `ai:metrics:{yyyymmdd}` | Görev bazlı token/süre/hata toplamları (içerik yok) | 90 gün |

Borç linkinde kişi adı **sadece ad** (kullanıcı düzenleyebilir), not ve diğer kayıtlar gönderilmez.

---

## 6. Migration kuralları
- Şema değişiklikleri sadece drizzle-kit migration dosyalarıyla; elle SQL yok.
- Yıkıcı değişiklik (kolon silme/yeniden adlandırma) iki adımlı: önce yeni kolon + veri taşıma, sonraki sürümde eski kolon kaldırma.
- Her migration öncesi otomatik yerel kopya; hata olursa geri dönülür ve Sentry'ye (içeriksiz) raporlanır.
- Yedek dosyası şema sürümünü içerir; eski yedek geri yüklenince migration'lar sırayla uygulanır.

---

## 7. CSV dışa aktarma formatı

UTF-8 (BOM'lu, Excel uyumu), ayraç `;`, ondalık `,`.

**islemler.csv**
`tarih;tur;tutar;para_birimi;tl_karsiligi;cuzdan;kategori;alt_kategori;magaza;not;etiketler;taksit;kaynak`

**varliklar.csv**
`varlik;kod;tur;islem;miktar;birim_fiyat_tl;tarih`

**borclar.csv**
`kisi;yon;tutar;birim;tarih;vade;odenen;kalan;durum;not`
