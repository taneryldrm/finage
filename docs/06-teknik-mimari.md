# 06 — Teknik Mimari

| | |
|---|---|
| **Doküman** | 06 — Teknik Mimari |
| **Faz** | 1 — Tanımlama |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [03 PRD](03-PRD.md) · [05 AI Sistemi](05-ai-sistemi.md) · [07 Veri Modeli](07-veri-modeli.md) · [10 Güvenlik](10-guvenlik-ve-kvkk.md) |

---

## 1. Mimari özeti

**Cihaz öncelikli (local-first):** Tüm kullanıcı verisi telefonda şifreli SQLite veritabanında yaşar. Sunucu **durumsuz ve ince**dir: kullanıcı verisi saklamaz; sadece AI ara katmanı, kota sayacı, günlük fiyat önbelleği, borç paylaşım linkleri ve web sayfalarını sunar.

```
┌──────────────────────────── MOBİL UYGULAMA (Expo) ────────────────────────────┐
│ UI: Expo Router · NativeWind · Reanimated · FlashList · victory-native          │
│ Durum: Zustand (UI) · TanStack Query (sunucu çağrıları)                         │
│ Domain: metrik motoru · içgörü kuralları · abonelik tespiti · tahmin (TS, saf) │
│ Veri: SQLite + SQLCipher · Drizzle ORM · migration                              │
│ Cihaz: ML Kit OCR · yerel bildirimler · biyometri · App Attest/Play Integrity   │
│ Yedek: şifreli dosya → iCloud / Google Drive                                    │
│ Ödeme: RevenueCat (anonim kullanıcı)                                            │
└───────────────┬────────────────────────────────────────────┬───────────────────┘
                │ HTTPS (anonim kimlik + cihaz doğrulama)      │ mağaza
┌───────────────▼──────────────── VERCEL ─────────────┐        ▼
│ apps/web (Next.js App Router, Node.js runtime)      │   App Store / Google Play
│  /api/ai/[task]      AI ara katmanı (AI SDK)        │        │ webhook
│  /api/prices         gün sonu fiyat önbelleği       │◄───────┘ RevenueCat
│  /api/debt-links     paylaşım linki oluştur/iptal   │
│  /api/attest         cihaz doğrulama                │
│  /d/[id]             borç linki sayfası (WEB-01)    │
│  /, /gizlilik, /kvkk, /kosullar, /destek, /veri-silme│
│ Cron: günlük fiyat çekme (18:30 TR)                 │
│ Upstash Redis: kota, hız sınırı, fiyat, borç linki  │
└───────────────┬─────────────────────────────────────┘
                ▼
  AI sağlayıcı (Gemini → üretimde ücretli sağlayıcı) · Fiyat kaynakları
```

---

## 2. Teknoloji yığını

### 2.1 Mobil
| Alan | Seçim | Not |
|---|---|---|
| Çatı | **Expo** (güncel kararlı SDK, New Architecture) + React Native | Kurulumda sürüm sabitlenir |
| Dil | TypeScript (strict) | |
| Yönlendirme | Expo Router (dosya tabanlı) | Ekran ID'leri ile eşleşen route adları |
| Stil | **NativeWind** (Tailwind) | Figma değişkenleri → `tailwind.config` token'ları; açık/koyu tema |
| Yerel veritabanı | **expo-sqlite + SQLCipher** | Veritabanı dosyası AES-256 ile şifreli |
| ORM | **Drizzle ORM** (expo-sqlite sürücüsü) + drizzle-kit migration | Tip güvenli sorgular, raporlar için SQL |
| Reaktif sorgular | Drizzle `useLiveQuery` | Kayıt sonrası ekranlar otomatik güncellenir |
| UI durumu | Zustand | |
| Sunucu çağrıları | TanStack Query | AI, fiyat, link istekleri |
| Formlar | react-hook-form + zod | Şemalar `packages/shared` ile ortak |
| Listeler | FlashList | 10.000+ işlemde akıcı kaydırma |
| Grafikler | victory-native (Skia) | |
| Animasyon | Reanimated | Yalnızca sistem geçişleri ve mikro etkileşimler (hareket: minimum) |
| Alt sayfa | @gorhom/bottom-sheet | |
| Kamera / OCR | expo-camera, expo-image-picker, expo-image-manipulator, **ML Kit Text Recognition** | Fiş metni cihazda |
| Güvenli anahtar | expo-secure-store (Keychain / Keystore) | DB anahtarı, kurulum kimliği |
| Biyometri | expo-local-authentication | Uygulama kilidi |
| Bildirim | expo-notifications (yalnızca **yerel**) | Planlı bildirimler |
| Bulut yedek | iCloud Documents / Google Drive (app data klasörü) — bulut depolama kütüphanesi | Şifreli yedek dosyası |
| Cihaz doğrulama | App Attest / Play Integrity (Expo modülü veya eşdeğeri) | AI ara katmanı koruması |
| Ödeme | **RevenueCat** (react-native-purchases) | Anonim App User ID |
| Tarih | date-fns + `tr` yereli | Ay başlangıç günü yardımcıları |
| Yerelleştirme | i18next + expo-localization | Türkçe; EN için hazır |
| Hata izleme | Sentry (PII temizleme) | Tutar/mağaza/not maskelenir |
| Analitik | PostHog (EU, anonim) | [03 §6](03-PRD.md#6-analitik-olayları-temel-set) olayları |
| Uzak ayar | PostHog feature flags | AI acil kapatma, kota, paywall deneyleri |

### 2.2 Sunucu (Vercel)
| Alan | Seçim | Not |
|---|---|---|
| Uygulama | **Next.js (App Router)** — `apps/web` | Landing, yasal sayfalar, borç linki sayfası ve API tek projede |
| Çalışma ortamı | Node.js (Fluid Compute) | Edge runtime kullanılmaz |
| Yapılandırma | `vercel.ts` | Cron, header'lar |
| AI | **AI SDK** (`generateObject`, araç çağrıları) + sağlayıcı paketleri | Demo: Google Gemini; üretim: ücretli sağlayıcı ([05 §2](05-ai-sistemi.md#2-sağlayıcı-stratejisi)) |
| Anahtar-değer | **Upstash Redis** (Vercel Marketplace) | Kota sayaçları, hız sınırı, fiyat önbelleği, borç linkleri (TTL 30 gün) |
| Zamanlanmış iş | Vercel Cron | Günlük fiyat çekme |
| Planlar | Demo: **Hobby (ücretsiz)** → lansman öncesi **Pro** | Hobby ticari kullanıma kapalı |

**Sunucuda kullanıcı verisi yoktur.** Redis'te sadece: anonim kimlik → kota sayacı; fiyat tablosu; kullanıcının açıkça paylaştığı borç linki kaydı (ad, tutar, vade — 30 gün sonra veya iptalde silinir).

---

## 3. Yerel veri katmanı

| Konu | Karar |
|---|---|
| Şifreleme | İlk açılışta 256-bit rastgele **veritabanı anahtarı** üretilir, Keychain/Keystore'da saklanır (yalnızca bu cihaz, kilit açıkken erişim). SQLCipher bu anahtarla açar. |
| Migration | drizzle-kit ile üretilen sürümlü SQL; uygulama açılışında sırayla uygulanır; migration öncesi otomatik yerel kopya. |
| Bütünlük | Tüm çok adımlı yazımlar (taksit grubu, transfer) tek transaction. |
| Kimlikler | UUID v7 (zaman sıralı) — v1.1 senkronu için hazır. |
| Silme | Yumuşak silme (`deleted_at`) + 30 gün sonra kalıcı temizleme — "Geri al" ve gelecekteki senkron için. |
| Fişler | Görsel **saklanmaz**: OCR (ve gerekirse AI) sonrası geçici dosya silinir; okunan veri `receipts` tablosunda. |
| Performans | Sık sorgular için indeksler ve aylık özet tablosu (cache) — [07](07-veri-modeli.md). |

### 3.1 Yedekleme ve geri yükleme
```
Yedek oluştur:
  Şifreli DB anlık görüntüsü
  → AES-256-GCM ile "yedek anahtarı" ile şifrele
  → iCloud Documents (iOS) / Google Drive appDataFolder (Android)

Yedek anahtarı:
  Rastgele üretilir → iki şekilde sarılır (wrap):
   1) Platform anahtar zinciri (iCloud Keychain / Google hesabı ile aynı cihaz ailesi)
   2) Kullanıcıya gösterilen 24 karakterlik KURTARMA KODU (Argon2id ile türetilen anahtar)

Geri yükle:
  Yedek dosyası bul → anahtar zincirinden aç; yoksa kurtarma kodu iste → çöz → DB'yi değiştir
```
- Otomatik yedek: günde bir kez, uygulama arka plana alınırken (son yedekten 24 sa geçtiyse).
- Kurtarma kodu kaybolur ve anahtar zinciri de yoksa yedek **açılamaz** — bu bilinçli bir gizlilik özelliğidir ve kullanıcıya açıkça söylenir.

---

## 4. Fiyat verisi (gün sonu)

| Varlık | Kaynak | Not |
|---|---|---|
| Döviz | TCMB gösterge kurları (günlük XML) | Resmi, ücretsiz |
| Altın / gümüş | Uluslararası ons fiyatı × USD/TRY kuru → gram; çeyrek/yarım/tam/cumhuriyet standart gram ve ayar katsayılarıyla | Kaynak ve katsayılar ayar dosyasında; "yaklaşık piyasa değeri" notu |
| TEFAS fonları | TEFAS resmi fon fiyatları | Günde bir açıklanır |
| Kripto | CoinGecko ücretsiz API | İlk 100 varlık |
| BIST hisseleri | Ücretsiz gün sonu kapanış kaynağı | ⚠️ Kullanım koşulları/lisans doğrulanacak; uygun kaynak yoksa manuel fiyat + v1.0.1 |

- **Vercel Cron** hafta içi 18:30 (TR) ve hafta sonu bir kez çalışır; tüm fiyatları tek JSON olarak Redis'e yazar.
- Uygulama günde bir kez `/api/prices?codes=…` çağırır; **sadece varlık kodları** gider, miktar asla gitmez.
- Her kaynağın kullanım koşulları geliştirme başında kontrol edilir ve [13](13-karar-kayitlari.md)'e yazılır.

---

## 5. Uygulama içi katmanlar

```
apps/mobile/src/
├── app/                 # Expo Router ekranları (ID'lerle eşleşir: (tabs)/home, add/…)
├── components/          # Tasarım sistemi bileşenleri (Figma ile 1:1)
├── features/            # Modüller: transactions, wallets, assets, debts, limits, goals,
│                        #   coach, subscriptions, buy, ask, reports, premium, settings
│   └── <modül>/         #   ui/ · hooks/ · queries.ts · service.ts
├── domain/              # Saf TS: metrics, insights-rules, recurring-detect,
│                        #   forecast, installments, inflation-lens, money, period
├── db/                  # Drizzle şeması, migration, repository'ler
├── ai/                  # AI istemcisi, anonim özet üreticileri, cihaz araçları (Sor)
├── platform/            # yedek, OCR, bildirim, biyometri, attest, revenuecat
├── i18n/ · theme/ · lib/
```
**Kural:** `domain/` saf fonksiyonlardır (UI, DB, ağ bağımlılığı yok) ve %90+ birim test kapsamı hedeflenir — içgörülerin ve AI sayı denetiminin doğruluğu buna dayanır.

---

## 6. Repo ve araçlar

```
finage/                      (pnpm workspaces · Turborepo)
├── apps/
│   ├── mobile/              Expo uygulaması
│   └── web/                 Next.js: landing, yasal sayfalar, API, borç linki sayfası
├── packages/
│   ├── shared/              zod şemaları (AI görev girdi/çıktıları), para/tarih yardımcıları, tipler
│   └── config/              eslint, tsconfig, tailwind preset (token'lar)
├── evals/                   AI test setleri ve çalıştırıcı
├── docs/                    Bu klasör
└── .github/workflows/
```
- Node.js 24 LTS · pnpm · Turborepo · ESLint + Prettier · Husky + lint-staged · Conventional Commits.
- Kod, değişken adları ve commit mesajları İngilizce.

---

## 7. Ortamlar ve dağıtım

| Ortam | Mobil | Sunucu | Kullanım |
|---|---|---|---|
| **development** | Expo dev client (simülatör/cihaz) | `vercel dev` / Preview | Geliştirme |
| **preview** | EAS Build `preview` profili → TestFlight (internal) + Play Internal testing; EAS Update kanalı `preview` | Vercel Preview | İç test |
| **production** | EAS Build `production` → EAS Submit → mağazalar; EAS Update kanalı `production` | Vercel Production | Kullanıcılar |

- **OTA güncelleme (EAS Update):** Sadece JS/varlık değişiklikleri; yerel modül değişikliği yeni build gerektirir. Runtime version politikası: `appVersion`.
- **Gizli bilgiler:** Vercel ortam değişkenleri (AI anahtarları, Redis, RevenueCat webhook sırrı), EAS Secrets (Sentry DSN, PostHog anahtarı, RevenueCat public key). İstemcide hiçbir gizli anahtar yok.
- **Uygulama kimlikleri:** Bundle ID / package name `com.finage.app` (alan adı: finage.com veya getfinage.com — [12 §3](12-yayin-ve-lansman.md)).

### 7.1 CI (GitHub Actions)
| Tetik | Adımlar |
|---|---|
| Her PR | lint · typecheck · birim testleri (domain, db, shared) · web build |
| `prompts/`, `schemas/` veya AI ayarı değişirse | `evals/` çalışır; eşik altı ise PR kırmızı |
| `main` birleşme | Vercel Production deploy · EAS Update (`preview`) |
| `v*` etiketi | EAS Build (production, iOS + Android) → EAS Submit |

---

## 8. Kurallar

### 8.1 Para
- Tutarlar DB'de **tamsayı kuruş** (`INTEGER`) ve para birimi kodu ile; float yok.
- Döviz ve varlık miktarları için ayrı hassasiyet: adet `REAL` değil, ölçekli tamsayı (10⁸ — kripto, altın gramı).
- Gösterim: `Intl.NumberFormat('tr-TR', { style: 'currency', currency })` → `12.450,75 ₺`.
- Taksit bölmede kuruş farkı ilk taksite eklenir.
- Çevrim: işlem tarihindeki gün sonu kuru saklanır (`fx_rate`), raporlar bu kurla hesaplanır.

### 8.2 Tarih
- Saklama: UTC ISO zaman damgası + işlem için yerel tarih (`local_date`) ayrı kolon.
- "Ay" hesapları kullanıcının **ay başlangıç günü** ile (`domain/period`); 31 olan aylarda kısa aylar ayın son gününe kayar.
- Göreli tarihler (dün, geçen cuma) cihaz saat dilimiyle çözülür.

### 8.3 Test stratejisi
| Seviye | Araç | Kapsam |
|---|---|---|
| Birim | Jest | `domain/` (%90+), para/tarih, migration'lar |
| Bileşen | React Native Testing Library | Kritik formlar ve kartlar |
| Uçtan uca | **Maestro** | 13 kritik akış ([04 §5](04-ekranlar-ve-akislar.md#5-kritik-akışlar)) |
| AI | `evals/` | [05 §7](05-ai-sistemi.md#7-kalite-ve-test) |
| Sunucu | Vitest | AI ara katmanı (şema, sayı denetimi, kota), fiyat ayrıştırıcıları |

### 8.4 Performans bütçesi
| Ölçüt | Hedef |
|---|---|
| Soğuk açılış (orta segment Android) | < 2 sn |
| Kayıt kaydetme | < 100 ms |
| Ana sayfa metrik hesaplama (10.000 işlem) | < 150 ms |
| Liste kaydırma | 60 fps |
| İndirme boyutu | < 50 MB |
