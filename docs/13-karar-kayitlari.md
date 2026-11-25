# 13 — Karar Kayıtları

| | |
|---|---|
| **Doküman** | 13 — Karar Kayıtları |
| **Faz** | Tümü (yaşayan doküman) |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Güncel (2026-11-07) |
| **Kural** | [00 §6 Karar yönetimi](00-proje-sarti.md#6-karar-yönetimi) — Claude önerir, Taner onaylar |

**Kaynak:** `T` = Taner'in kararı · `C` = Claude'un teknik kararı · `T+C` = Claude önerdi, Taner onayladı
**Değişiklik kuralı:** Bir karar değişirse satır güncellenir, eski hali "Değişiklik notu" sütununa tarihle yazılır.

---

## 1. Açık maddeler

| # | Madde | Sahip | Ne zaman | Bağlı |
|---|---|---|---|---|
| O-01 | ⚠️ **İsim/marka kontrolü:** TÜRKPATENT (sınıf 9, 36, 42), mağaza adı çakışması, alan adı | Taner | **G0 — tasarımdan önce** | D-57, [12 §1](12-yayin-ve-lansman.md) |
| ~~O-02~~ | ✅ Alan adı alındı: **finage.tech** (2026-11-10, Vercel; www.finage.tech kanonik) | Taner | G0–G1 | D-53 |
| O-03 | Şirket bilgileri: unvan, adres, MERSİS, KEP, iletişim e-postası | Taner | G3 (yasal metinlerden önce) | D-45 |
| ~~O-04~~ | ✅ Stitch: Sade yön — Ana Sayfa (Gider) ve Gelir ekranı onaylandı (2026-11-07) | Taner | G0–G2 | D-09, D-42, [09](09-stitch-promptlari.md) |
| O-05 | AI imzası ve ikon seti — Figma'da görsel karşılaştırma ile seçim | Taner | Faz 3 başı | D-40 |
| O-06 | Logo konsepti seçimi (3 konseptten) | Taner | Faz 3 | D-38 |
| O-07 | Tasarım sistemi değerleri (tipografi, yarıçap, semantik renk tonları) | Claude → Taner onayı | Faz 3 | [08](08-tasarim-sistemi.md) |
| O-08 | ⛔ **AI üretim sağlayıcısına geçiş** (öneri: Claude Haiku 5.5) + eval tekrarı | Claude + Taner | **G8** | D-25 |
| O-09 | BIST gün sonu fiyat kaynağı ve lisansı | Claude | Geliştirme başı | D-31 |
| O-10 | Fiyat kaynaklarının (TCMB, TEFAS, CoinGecko, altın) kullanım koşulları | Claude | Geliştirme başı | D-31 |
| O-11 | KVKK: analitiğin varsayılan açık olmasının uygunluğu, yurt dışı aktarım mekanizması, VERBİS muafiyeti | Claude (şablon uyarlaması) | G3 | D-46, D-47 |
| O-12 | Birim ekonomideki kur varsayımı (1 $ ≈ 45 ₺) güncelleme | Claude | Lansman öncesi | [11 §5](11-is-modeli.md) |

---

## 2. Kararlar

### 2.1 Proje ve süreç
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-01 | Kapılı aşamalar (Faz 0–7); Faz 0 yalnızca masa başı araştırma | T | Hız; varsayımlar lansman sonrası veriyle test edilir |
| D-02 | Mağazalarda yayın hedefi ~2 hafta | T | |
| D-03 | 90 gün başarı hedefi kullanıcı sayısı: 10.000 indirme · 3.000 MAU · 150 abone | T+C | |
| D-04 | Apple ve Google Play **Organization** hesapları (D-U-N-S mevcut) | T | Play'de 14 günlük kapalı test zorunluluğu yok |
| D-10 | Rekabet analizi odaklı set: Gelirim + 2 yerli + Cleo, Copilot, Monarch | T | |

### 2.2 Ürün
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-05 | **Gelirim referans ürün:** sade/reklamsız arayüz, modül yapısı, gizlilik ve hesapsız kullanım, varlık ve borç takibi | T | Türk kullanıcısının istediği kanıtlanmış temel |
| D-06 | **Cihaz öncelikli mimari** — bkz. §3 ADR-A | T+C | "AI koçun var, verin sende" farklılaşması |
| D-07 | Varlık (döviz, altın, TEFAS, hisse, kripto) ve borç/alacak takibinin **tamamı MVP'de** | T | |
| D-11 | Slogan: **"Harcamalarını yaz, Finage biriktirsin."** | T | Kolaylık + sonuç |
| D-12 | Birincil persona: genç profesyonel 23–35 | T+C | Kullanıcı sayısı hedefi, AI'a açıklık |
| D-13 | AI koç kişiliği: sıcak ve yargılamayan; eğlenceli mod yok | T+C | Para konusunun hassasiyeti |
| D-14 | Kuzey yıldızı: **haftalık aktif kayıt yapan kullanıcı** (haftada ≥ 3 gün kayıt) | T+C | Tüm değer düzenli kayda bağlı |
| D-15 | **MVP tam kapsam** — bkz. §3 ADR-D | T | |
| D-16 | Onboarding: hesapsız, 3 soru + doğal dille ilk kayıt + yedekleme önerisi (~45 sn) | T+C | Hızlı ilk değer |
| D-17 | Haftalık özet: Pazartesi yerel bildirim; açılışta cihazda özet + AI ile üretim | T+C | Cihaz öncelikli mimari |
| D-18 | Varlık fiyatları günde bir kez (gün sonu) | T | Basitlik, maliyet, lisans |
| D-20 | [+] Hızlı ekle varsayılanı: doğal dil alanı | T+C | Farklılaştırıcıyı öne çıkarır |
| D-34 | Silme: 5 sn "Geri al" + 30 gün **Son silinenler** | T+C | |
| D-35 | Kategori hiyerarşisi: ana + 1 alt seviye | T+C | Sadelik |
| D-36 | **Fiş görseli saklanmaz**; yalnızca okunan veri tutulur | T | Hafiflik, gizlilik |
| D-37 | Her işlem kendi para biriminde; TRY karşılığı işlem günü kuruyla saklanır | T+C | Seyahat, döviz cüzdanları |
| D-65 | MVP'de banka bağlantısı yok (açık bankacılık v2) | T+C | Lisans/aracı gereksinimi; kayıt sürtünmesi AI ile azaltılır |

### 2.3 Tasarım
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-09 | Navigasyon: alt sekme yok; **altta yüzen kapsül bar: ⋯ Menü · F Koç (AI, logo işareti) · ⚙ Ayarlar** + yanında yuvarlak [+]. Menü: Varlıklar, Cüzdanlar, Borç/Alacak, Limitler, Hedefler, Abonelikler, Raporlar. Koç: Finage'a Sor, Haftalık özet, Öneriler, Alsam mı?, Kazanılan tasarruf | T | 2026-11-07: Stitch sonucu onaylandı (üst bar fikri yerine alttaki kapsül) |
| D-21 | Figma'da tüm ekranlar açık + koyu tema | T+C | |
| D-22 | Tek tasarım + platform detayları (ayrı iOS/Android seti yok) | T+C | Hız, tutarlılık |
| D-23 | Ekran envanteri tam spesifikasyon; ortak örnek veri seti (persona Ece) | T+C | Figma MCP girdisi |
| D-38 | Logo ve uygulama ikonu: Claude Figma'da 3 konsept, Taner seçer | T+C | ⏳ O-06 |
| D-39 | Renkler Taner'den; Stitch'te **tek yön (Sade)**; tüm üretim bu stilde Figma'da | T | 2026-11-07: 3 yön Taner tarafından beğenilmedi |
| D-40 | **AI görünümünden uzak:** ışıltı, gradyan, parlama, asistan görseli yok; AI içerikleri sade beyaz kartlar. ~~Koç ikonu ✦ ışıltı~~ → **AI ikonu Finage F işaretidir** (kapsül bardaki Koç ve tüm AI bağlamları; Taner, 2026-11-07, D-68). İkon seti: sade çizgi ikonlar, Figma'da görsel seçim | T | ⏳ O-05 (ikon seti) |
| D-41 | Hareket **minimum**: kutlama/konfeti yok; sade onay + haptic | T | |
| D-42 | Tasarım yönü: **Sade** — açık tema, beyaz kartlar, büyük ortalanmış tutar, Gelir/Gider seçici, cüzdana göre gruplu listeler, AI süsü yok | T | 2026-11-07: Koç/Pano/Odak yönleri reddedildi; Taner'in referans görseli esas |
| D-43 | Stitch'te 6 ekran (ana ekran, kayıt ekle, menü, özet/öneriler, varlıklar, premium); yalnızca açık tema | T+C | |
| D-44 | **Renkler ve renk kuralı** — bkz. §3 ADR-I | T+C | |

| D-67 | **Figma süreci:** Taner Stitch'ten onaylı 2 ekranı yeni Figma dosyasına aktarır; Claude Figma MCP ile tasarım sistemini çıkarır ve kalan ekranları **parti parti** üretir; her parti Taner onayı/revizyonu olmadan sonrakine geçilmez | T | |
| D-68 | **Logo:** referans görselden uyarlanan F işareti (kanat üst kol + zikzak grafik oku + alt gövde) düz #EF233C, yazı Poppins SemiBold; uygulama ikonu koyu zemin + kırmızı F — bkz. [08 §1.3](08-tasarim-sistemi.md#13-logo-ve-uygulama-ikonu) | T | Gradyan tasarım sistemine aykırı olduğu için düz renge çevrildi |
| D-69 | **Stil katmanı:** NativeWind yerine React Native StyleSheet + `src/theme` token'ları (Figma değişkenlerinin birebir karşılığı). Sebep: Expo SDK 58 / RN 0.88 ile NativeWind 4 uyum riski ve Figma ölçülerini piksel düzeyinde aktarma | C | 06 §2.1 güncellenecek |
| D-70 | **Fiş OCR:** iOS'ta Apple Vision, Android'de ML Kit — yerel `modules/finage-ocr` modülü. ML Kit iOS kütüphanesi Apple Silicon simülatörünü desteklemediği için | C | Tanıma tamamen cihazda |
| D-71 | **Yedek dosyası:** SQLCipher `sqlcipher_export` ile kurtarma kodundan türetilen anahtarla şifrelenmiş kopya; ilk sürümde paylaşım menüsüyle iCloud Drive / Google Drive'a kaydedilir, otomatik bulut yüklemesi sonraki sürümde | C | 06 §3.1 ile uyumlu |
| D-72 | **RevenueCat** iOS pod'u (PurchasesHybridCommon 20.4.0) henüz yayında olmadığından geçici olarak çıkarıldı; Premium ekranları hazır, satın alma uyumlu sürümle bağlanacak | C | ✅ D-76 ile kapandı |
| D-73 | **Sunucu (`apps/web`):** Next.js 16 App Router + AI SDK 7 + Upstash Redis. Demo modeli `gemini-3.5-flash` (`AI_MODEL` ile değişir). Cihaz doğrulama (App Attest / Play Integrity) gelene kadar istekler anonim kurulum kimliği (`x-finage-install`) + hız sınırı + kota ile korunur; plan bilgisi istemciden alınmaz, RevenueCat webhook'u yazana kadar herkes ücretsiz plandadır | C | 06 §2.2, 05 §8 |
| D-74 | **Fiyat kaynakları (uygulanan):** Döviz TCMB (yedek: ECB / Frankfurter) · altın ve gümüş gold-api.com (ons × USD/TRY; çeyrek/yarım/tam/cumhuriyet 22 ayar standart gramajla) · kripto CoinGecko. TEFAS ve BIST için onaylı ücretsiz kaynak yok → elle fiyat (D-31'i daraltır). Günlük cron 18:30 TR | C | ⚠️ Kullanım koşulları yayın öncesi kontrol (O-09, O-10) |
| D-75 | **AI erişimi Vercel AI Gateway üzerinden** (OIDC, anahtarsız). Google'ın ücretsiz Gemini katmanı Taner'in projesinde kapalı çıktı (403). Demo modeli `google/gemini-2.5-flash` (Gateway ücretsiz kredisinde açık olan tek Gemini); üretimde `AI_MODEL=anthropic/claude-haiku-5.5` ile tek ayardan geçilir | C | 05 §2 ile uyumlu; D-73'ün sağlayıcı kısmını değiştirir |
| D-76 | **Satın alma bağlandı (2026-11-10):** `react-native-purchases` 10.16.0 (PurchasesHybridCommon 19.17.0, CocoaPods'ta yayında). RevenueCat app user id = anonim kurulum kimliği. Deneme yalnızca mağaza denemesi (yıllıkta 7 gün, mağaza kuralıyla hesap başına bir kez); deneme ve ücretli dönem `premium` entitlement'ını açar, bitince ücretsiz plana dönülür. Fiyat, deneme ve lansman indirimi metinleri mağaza ürününden okunur (`launch` offering varsa o). Sunucu planı RevenueCat REST API'den okur (`POST /api/premium/sync` + webhook), `plan:<installId>` entitlement bitişinde kendiliğinden düşer. İstemci kilitleri: haftalık özetin 2.+ kartları, dönem karşılaştırma, kategori detayı, taksit takvimi, enflasyon lensi | C | D-72'yi kapatır; 11 §2–4 ile uyumlu |
| D-77 | **Çökme raporu (2026-11-11):** `@sentry/react-native` 8.28, Sentry org `playmyjam` (veri konumu AB), proje `finage-mobile`. Yalnızca hata izleme; tracing, session replay, ekran görüntüsü, ekran ağacı kapalı; `sendDefaultPii: false`; `beforeSend` rakamları ve tırnaklı metni maskeler, yalnızca navigasyon breadcrumb'ı tutulur. Geliştirmede kapalı; Ayarlar → Çökme raporları kapatılınca SDK durdurulur. Kaynak haritaları EAS build sırasında `SENTRY_AUTH_TOKEN` (EAS secret, org token) ile yüklenir | C | 10 §8 ile uyumlu |
| D-78 | **Ürün analitiği (2026-11-11):** `posthog-react-native` 4.86, PostHog EU Cloud (proje 344716). Distinct id = anonim kurulum kimliği; `personProfiles: never`, GeoIP, autocapture, session replay, lifecycle olayları ve PostHog hata takibi kapalı. Olaylar yalnızca 12 §9 listesi: `app_opened`, `onboarding_completed`, `transaction_created` (method, taksit sayısı), `paywall_shown`, `purchase_started`, `subscribed`, `purchase_restored`, `insight_shown`, `insight_actioned`; tutar/metin yok. Geliştirmede kapalı. Sentry ve PostHog yalnızca kayıtlı gizlilik ayarı okunduktan sonra başlar (kapatan kullanıcıdan açılış olayı bile gitmez) | C | D-47, 10 §8 ile uyumlu |

### 2.4 AI
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-24 | Geliştirme/demo: **Gemini Flash ücretsiz katman** (yalnızca test verisi); sağlayıcıdan bağımsız ara katman — bkz. §3 ADR-B | T | Demo için ücretsiz |
| D-25 | ⛔ **Zorunlu kapı (G8):** gerçek kullanıcı verisinden önce veriyi eğitimde kullanmayan ücretli sağlayıcıya geçiş — öneri Claude Haiku 5.5 | T+C | Gizlilik vaadi, ücretsiz katman limitleri · ⏳ O-08 |
| D-26 | Fiş: önce cihazda metin okuma (ML Kit), yalnızca metin AI'a; başarısızsa kullanıcı onayıyla görsel | T+C | Gizlilik |
| D-27 | Kötüye kullanım koruması: App Attest / Play Integrity + anonim kurulum kimliği + kota + hız sınırı | T+C | Hesapsız uygulama |
| D-28 | AI ara katmanı içerik saklamaz; yalnızca metrik | T+C | "Verin sende" |
| D-66 | **Sayıyı kod hesaplar, AI yorumlar** — bkz. §3 ADR-C | C | Halüsinasyon riskini ortadan kaldırır |

### 2.5 Teknik
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-58 | **Mobil: Expo + React Native + TypeScript** — bkz. §3 ADR-J | C | |
| D-19 | Tüm bildirimler cihazda planlanan yerel bildirimler; Finage'a Sor araçları cihazda çalışır | C | Veri telefonda kalır |
| D-29 | **Sunucu: Vercel** — bkz. §3 ADR-E | T+C | |
| D-30 | **Yerel DB: expo-sqlite + SQLCipher + Drizzle ORM** — bkz. §3 ADR-F | T+C | |
| D-31 | Fiyat verisi: ücretsiz resmi/açık kaynaklar (TCMB, TEFAS, CoinGecko, altın hesaplama) | T+C | ⏳ O-09, O-10 |
| D-32 | Stil: NativeWind (Tailwind) | T+C | Figma token eşlemesi |
| D-33 | **Şifreli yedek** — bkz. §3 ADR-G | C | Veri kaybı riski (R8) |
| D-59 | Abonelik altyapısı: RevenueCat (anonim kullanıcı) | C | iOS + Android satın alma, deney, webhook tek SDK'da |
| D-60 | Analitik PostHog (AB, anonim), hata izleme Sentry (PII maskeli) | C | |
| D-61 | Para tamsayı kuruş; varlık miktarı × 10⁸; kur × 10⁶ — float yok | C | Yuvarlama hatası olmaz |
| D-62 | Monorepo: pnpm workspaces + Turborepo (`apps/mobile`, `apps/web`, `packages/*`, `evals/`) | C | |
| D-63 | Platform minimumları: iOS 16+, Android 8+ (API 26) | C | |

### 2.6 Gizlilik ve yasal
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-45 | Veri sorumlusu ve mağaza satıcısı: Taner'in D-U-N-S kayıtlı şirketi | T | ⏳ O-03 |
| D-46 | Yasal metinler internetteki güvenilir şablonlardan uyarlanır; avukat kontrolü önerilir, zorunlu değil | T | ⏳ O-11 |
| D-47 | Anonim analitik ve çökme raporu varsayılan açık, Ayarlar'dan kapatılabilir | T+C | Ürün verisi ihtiyacı · ⏳ O-11 |
| D-48 | Destek: uygulama içi form + destek@<alan adı> | T+C | |

### 2.7 İş modeli
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-08 | **Fiyat ve paketleme** — bkz. §3 ADR-H | T+C | |
| D-49 | Ücretsiz AI kotaları sıkı: 15 doğal dil · 3 fiş · 3 Sor · 1 Alsam mı? / ay; yerel ayrıştırılan kayıtlar kotadan düşmez | T | |
| D-50 | Lansman teklifi: ilk 30 gün yıllık %50 (399,99 ₺, ilk yıl) | T+C | |
| D-51 | Yalnızca aylık + yıllık plan; 7 gün deneme yalnızca yıllıkta | T+C | |
| D-52 | MVP yalnızca Türkiye mağazasında | C | Türkçe, TL fiyat |

### 2.8 Yayın
| # | Karar | Kaynak | Gerekçe |
|---|---|---|---|
| D-53 | Alan adı **finage.tech** (finage.com dolu); Bundle ID / package `com.finage.app` | T | ✅ 2026-11-10 |
| D-54 | Mağaza adı **"Finage: Gelir Gider Takibi"**; alt başlık "AI ile bütçe ve tasarruf" | T | En çok aranan ifade |
| D-55 | Yayın öncesi yalnızca iç test (3–5 kişi, 2–3 gün) | T+C | 2 haftalık hedef |
| D-56 | Aşamalı yayın: Android %20 → %50 → %100; iOS ilk sürüm elle yayın, güncellemelerde phased release | T+C | |
| D-57 | İsim/marka kontrolü tasarımdan önce (G0) | C | Yurt dışında aynı adlı finans veri şirketi · ⏳ O-01 |
| D-79 | v1.0 AI: Gemini 2.5 Flash, AI Gateway **ücretsiz** kredilerle yayına çıkar; tüm çağrılarda ZDR + eğitim yasağı; onay metinlerinde sağlayıcı adı (Apple 5.1.2(i)) | T | 2026-11-19 · Risk: kredi biterse AI kapanır (uygulama yedek yola düşer) → inceleme dönemi izlenir |
| D-80 | Mağaza ekran görüntüleri Taner'in Xiaomi cihazından (adb) demo veriyle alınır; konsollar API ile, API dışı formlar Claude in Chrome ile doldurulur | T | 2026-11-19 |
| D-81 | Veri sorumlusu: Taner YILDIRIM (JamLabs Studio, şahıs işletmesi), vergi no yasal sayfalarda; telefon yalnızca App Review iletişiminde | T | 2026-11-19 |
| D-82 | iOS: yalnızca Türkiye, ücretsiz; abonelik fiyatları Apple zorunluluğu nedeniyle 175 ülkeye eşdeğer fiyatla girildi (satış yalnız TR). v1.0 (7) + 2 abonelik 2026-11-19'da incelemeye gönderildi | T+C | Android ilk sürümde Play kademeli yayına izin vermiyor ("draft app") |
| D-83 | Kredi kartında **güncel borç, kart limiti ve kullanılabilir limit ayrı ayrı** girilir (banka borcun limiti aşmasına izin verebildiği için biri diğerinden hesaplanmaz). Kullanılabilir limit girilen değerden başlar, karttaki her harcama/ödeme/gelecek taksitle birlikte değişir (`wallets.available_initial_minor`, migration 0002); girilmemişse limit − borç kullanılır | T | 2026-11-24 test geri bildirimi |
| D-84 | **Değişken tutarlı düzenli giderler** (elektrik, su, doğalgaz varsayılan): tekrar kuralında `variable`; tutar isteğe bağlı tahmin, kural hiçbir zaman otomatik yazılmaz, "Tutarı gir" ile gerçek tutar ve tarih girilir, ödenen tutar bir sonraki ayın tahmini olur | T+C | 2026-11-24 |
| D-85 | **Fiyat kaynakları genişledi** (D-74'ü günceller): TEFAS fonları `tefas.gov.tr/api/funds/fonGnlBlgSiraliGetir` (YAT+EMK+BYF, ~2.300 fon, eski /api/DB/Bind* 2026'da kapandı) · BIST Yahoo Finance chart API (~15 dk gecikmeli, kod başına 15 dk önbellek) · kripto CoinGecko 20 coin. Fiyat tablosu 30 dk'dan eskiyse istekle yenilenir; uygulama 15 dk'da bir ve Varlıklar ekranı açılınca çeker. 0,05 ₺ altı fonlar kuruş hassasiyetinde gösterilemediği için elle kalır | T | ⚠️ TEFAS ve Yahoo resmi/lisanslı API değil, kullanım koşulları belirsiz (O-09, O-10 açık) |
| D-86 | Onboarding: klavye açıkken alttaki buton "Tamam" olur ve yalnızca klavyeyi kapatır; gün seçimleri satır içi ızgara yerine alt sayfada (DayPickerSheet, Modal) açılır. Widget'a Yenile butonu + "Güncellendi SS:DD" eklendi | T+C | 2026-11-24 |
| D-87 | **v1.0.1 (bir sonraki sürüm):** iOS geliştirme dili Türkçe — `ios.infoPlist` CFBundleDevelopmentRegion/CFBundleLocalizations = `tr`, `locales.tr` ile `tr.lproj`, `plugins/with-turkish-locale.js` ile Xcode `developmentRegion = tr`, `knownRegions = (tr, Base)` (Expo şablonu `en` varsayıyordu; kardeş uygulamalarda App Store dili "İngilizce" göründü) | T | 2026-11-25 |
| D-88 | **Uygulama içi puan isteği** (`expo-store-review`: iOS AppStore.requestReview, Android Play In-App Review): 10. kullanıcı kaydı (gelir/gider; tekrarlayan ve içe aktarılanlar sayılmaz) **veya** haftalık koç özeti kapatılınca, hangisi önce gelirse; en fazla 90 günde bir (`app_settings.review_prompt`). "Beğendin mi?" ön sorusu yok (App Store 5.6.1 / Play politikası) | T | 2026-11-25 |
| D-89 | Mağaza görselleri için **yalnızca dev build'de** açılan demo veri: `finage://dev/store-demo` veya Ayarlar → Hakkında'da logoya uzun basma. 6 ay, aylık ~45.000 ₺ gelir / 32–38 bin ₺ gider (her ay net artı), 10 kategori, 2 abonelik, 1 taksit, "Tatil" hedefi %40. Kod `if (__DEV__) require(...)` ile yüklenir; release bundle'da olmadığı export ile doğrulandı. Eski görsellerdeki "Net −12.473 ₺" bununla yeniden çekilir | T | 2026-11-25 · D-80'i tamamlar |

---

## 3. Kritik kararların tam kayıtları

### ADR-A — Cihaz öncelikli mimari (D-06)
- **Bağlam:** AI destekli finans uygulamaları tüm veriyi bulutta topluyor; Türk kullanıcısı finansal veri paylaşımına mesafeli; Gelirim gizlilik ve hesapsız kullanımla beğeni topluyor.
- **Seçenekler:** (1) Hesap zorunlu bulut · (2) Hesapsız başla, bulutta sakla · (3) **Cihaz öncelikli**: veri telefonda, AI'a anonim özet.
- **Karar:** (3).
- **Gerekçe:** Rakiplerde olmayan "AI + gizlilik" kesişimi; KVKK riskini azaltır; sunucu maliyeti ve saldırı yüzeyi küçülür.
- **Sonuçlar:** Haftalık özet ve bildirimler cihazda üretilir; Finage'a Sor araçları cihazda çalışır; telefon kaybına karşı şifreli yedek zorunlu (ADR-G); cihazlar arası senkron v1.1'e kalır; sunucu analitiği yerine anonim olaylar.

### ADR-B — AI sağlayıcı stratejisi (D-24, D-25)
- **Bağlam:** Taner demo aşamasında ücretsiz bir AI istiyor; ücretsiz katmanlar veriyi eğitimde kullanabiliyor ve günlük limitleri üretim için yetersiz.
- **Seçenekler:** Gemini ücretsiz katman · Groq ücretsiz katman · Apple cihaz üstü model · Claude Haiku 5.5.
- **Karar:** Geliştirme/demo için **Gemini Flash ücretsiz katman** (yalnızca test verisi); **G8'de zorunlu geçiş** ile üretimde veriyi eğitimde kullanmayan ücretli sağlayıcı (öneri Claude Haiku 5.5, ≈ 0,013 $/ücretsiz kullanıcı/ay).
- **Gerekçe:** Demo maliyeti sıfır; sağlayıcıdan bağımsız ara katman sayesinde geçiş tek ayar; gizlilik vaadi gerçek kullanıcı verisi gelmeden korunur.
- **Sonuçlar:** Tüm AI görevleri ortak arayüzle yazılır; geçişte tüm eval setleri tekrar çalıştırılır ve sonuç bu dosyaya yazılır.

### ADR-C — Sayıyı kod hesaplar, AI yorumlar (D-66)
- **Bağlam:** Finansal uygulamada yanlış bir sayı güveni anında yok eder; dil modelleri sayı uydurabilir.
- **Karar:** Tüm metrikler cihazdaki saf TypeScript fonksiyonlarında hesaplanır; AI'a hazır sayılar verilir; AI çıktısındaki her sayı girdiyle otomatik doğrulanır, uyuşmazsa şablon metin gösterilir.
- **Sonuçlar:** `domain/` katmanı %90+ test kapsamı; her içgörü türünün AI'sız şablonu var; AI maliyeti ve token kullanımı düşer.

### ADR-D — MVP tam kapsam (D-15)
- **Bağlam:** 2 haftalık hedef; farklılaştırıcıların (Finage'a Sor, enflasyon lensi) v1.1'e ertelenmesi önerildi.
- **Karar:** Tüm farklılaştırıcılar dahil tam kapsam; yalnızca senkron, ekstre içe aktarma, widget, sesle kayıt ertelendi.
- **Sonuçlar:** Kapsam riski yüksek (R1) — günlük ilerleme takibi; ikinci haftanın ortasında gerekirse P1 → v1.0.1 kararı Taner'e sunulur.

### ADR-E — Sunucu: Vercel (D-29)
- **Seçenekler:** Vercel · Cloudflare Workers · Supabase.
- **Karar:** Vercel — Next.js (landing, yasal sayfalar, borç linki sayfası, API) tek projede; Upstash Redis; Vercel Cron.
- **Gerekçe:** Web ve API'nin tek yerde olması; AI SDK ile sağlayıcıdan bağımsız AI katmanı.
- **Sonuçlar:** Demo Hobby (ücretsiz); Hobby ticari kullanıma kapalı olduğu için lansman öncesi **Pro (20 $/ay)**.

### ADR-F — Yerel veritabanı (D-30)
- **Seçenekler:** expo-sqlite + SQLCipher + Drizzle · op-sqlite · WatermelonDB.
- **Karar:** expo-sqlite + SQLCipher + Drizzle ORM.
- **Gerekçe:** Expo resmi desteği, AES-256 şifreleme, tip güvenli sorgular ve migration, raporlar ve Sor araçları için güçlü SQL.
- **Sonuçlar:** UUID v7 kimlikler ve yumuşak silme ile v1.1 senkronuna hazır şema.

### ADR-G — Şifreli yedek (D-33)
- **Bağlam:** Cihaz öncelikli mimaride telefon kaybı = veri kaybı (R8).
- **Karar:** Günlük otomatik AES-256-GCM şifreli yedek → kullanıcının iCloud / Google Drive'ı; yedek anahtarı platform anahtar zinciri **ve** 24 karakterlik kurtarma kodu ile sarılır.
- **Sonuçlar:** Finage sunucusu yedeği göremez; kurtarma kodu ve anahtar zinciri ikisi birden kaybolursa yedek açılamaz (bilinçli gizlilik özelliği, kullanıcıya açıkça söylenir).

### ADR-H — Fiyat ve paketleme (D-08, D-49–D-51)
- **Bağlam:** Gelirim Pro aylık 149,99 ₺ / yıllık 1.249,99 ₺, limit ve hedefler ücretli; hedefimiz kullanıcı sayısı.
- **Karar:** Aylık 99,99 ₺ · yıllık 799,99 ₺ (7 gün deneme) · lansmanda 30 gün yıllık %50; takip tamamen ücretsiz (limit/hedef dahil); Premium'un değeri AI; ücretsiz AI kotaları sıkı.
- **Sonuçlar:** Brüt marj yıllıkta ≈ %87; ücretsiz kullanıcının AI maliyeti ≈ 0,6 ₺/ay; kota ve paywall deneyleri lansman + 30 günde.

### ADR-I — Renkler ve renk kuralı (D-44)
- **Bağlam:** Taner'in renkleri: **#EF233C** (canlı kırmızı), **#111217**, **#DFE5EB**. Ürün ilkesi: harcamak suç değildir, giderler kırmızı gösterilmez.
- **Karar:** Renkler yalnızca **detaylarda**: kırmızı [+] butonu, işaretli onay kutuları ve yaklaşan/geciken tarihler; **hiçbir tutar kırmızı değil** — tutarlar #111217 (kuruş kısmı açık gri), gelir/artış yeşil; limit uyarısı amber + ikon + metin.
- **Sonuçlar:** Uyarı renkleri marka kırmızısıyla karışmaz; tüm Stitch promptlarına ve tasarım sistemine işlendi.

### ADR-J — Mobil çatı: Expo + React Native (D-58)
- **Seçenekler:** Expo/React Native · Flutter · native Swift + Kotlin.
- **Karar:** Expo (güncel SDK, New Architecture) + React Native + TypeScript.
- **Gerekçe:** Tek kod tabanıyla iOS + Android; EAS ile build, mağaza gönderimi ve OTA güncelleme; Figma bileşenleriyle birebir React bileşen modeli; aynı yığını kullanan referans ürün (Gelirim) var.
