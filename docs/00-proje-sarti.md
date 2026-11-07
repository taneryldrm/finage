# Finage — Proje Şartı (Project Charter)

| | |
|---|---|
| **Doküman** | 00 — Proje Şartı |
| **Sürüm** | 1.1 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Ürün sahibi** | Taner Yıldırım |
| **Uygulama ortağı** | Claude (Claude Code) |
| **Son güncelleme** | 2026-11-07 |

> Bu doküman projenin **tek doğruluk kaynağıdır**: neyi, neden, hangi sırayla ve hangi kurallarla yaptığımızı tanımlar. Diğer tüm dokümanlar buna bağlıdır. Burada yazanla çelişen bir karar alınırsa önce bu doküman güncellenir.

---

## 1. Ürün özeti

**Finage**, Türkiye'deki bireyler için geliştirilen, yapay zeka destekli bir kişisel finans uygulamasıdır. Klasik gelir-gider uygulamaları kullanıcıya *"paranın nereye gittiğini"* gösterir; Finage bir adım öteye geçip *"nasıl daha fazla biriktirebileceğini"* söyler.

**Değer önerisi:**
> *Harcamalarını saniyeler içinde kaydet; Finage onları anlamlandırsın, sızıntıları yakalasın ve hedeflerine ulaşman için sana kişisel bir yol çizsin.*

Ürün üç temel üzerine kuruludur:

| Temel | Kullanıcı için anlamı |
|---|---|
| **Zahmetsiz kayıt** | Tek cümleyle veya fiş fotoğrafıyla işlem girişi; kategorizasyon otomatik. |
| **Yorum yapan analiz** | Grafik yerine içgörü: ne oldu, neden önemli, ne yapmalı. |
| **Aktif tasarruf** | Abonelik/zam avcısı, satın alma öncesi "Alsam mı?" analizi, hedef bazlı plan. |

Detaylar: [02-urun-vizyonu-ve-strateji.md](02-urun-vizyonu-ve-strateji.md)

---

## 2. Amaçlar ve başarı kriterleri

### 2.1 Proje amacı
Finage'ın **App Store ve Google Play'de yayında**, ücretli aboneliği çalışan, AI özellikleri üretim kalitesinde bir **MVP** olarak kullanıcıya ulaşması.

### 2.2 Teslim hedefi
| Hedef | Değer |
|---|---|
| Mağazalarda yayın | **Proje başlangıcından itibaren ~2 hafta** (hedef: 2026-11-21) |
| Platformlar | iOS ve Android, eş zamanlı |
| Pazar / dil | Türkiye / Türkçe |

> Takvim agresiftir. Bu nedenle kapsam yönetimi katıdır: 2 haftaya sığmayan her şey v1.1'e ertelenir (bkz. §3 ve §8).

### 2.3 Lansman sonrası ilk 90 gün — kullanıcı hedefleri
**Ana hedef kullanıcı sayısıdır.** Büyümenin sağlıklı olduğunu doğrulamak için koruyucu (guardrail) metrikler de izlenir.

| Metrik | 30. gün | 90. gün |
|---|---|---|
| **Toplam indirme** | 2.500 | **10.000** |
| **Aylık aktif kullanıcı (MAU)** | 1.000 | **3.000** |
| Haftalık aktif kullanıcı (WAU) | 400 | 1.200 |
| Ücretli abone | 30 | 150 |

| Koruyucu metrik | Alt sınır |
|---|---|
| Çökmesiz oturum oranı | ≥ %99,5 |
| Mağaza puanı | ≥ 4,5 |
| D7 tutunma | ≥ %20 |
| Onboarding tamamlama | ≥ %70 |
| AI işlem ayrıştırma doğruluğu (kullanıcı düzeltmesi gerektirmeyen) | ≥ %90 |

Metrik tanımları ve ölçüm: [12-yayin-ve-lansman.md](12-yayin-ve-lansman.md)

---

## 3. Kapsam

### 3.1 Kapsam dahilinde (MVP)
- **Hesapsız başlangıç** ve kişiselleştirilmiş onboarding; veriler **cihazda şifreli** tutulur (cihaz öncelikli mimari)
- Cüzdanlar (nakit, banka, kredi kartı)
- **Varlık takibi:** döviz, altın, TEFAS fonları, hisse, kripto; net varlık
- **Borç / alacak takibi** ve paylaşılabilir borç linki
- İşlem girişi: manuel, doğal dil (AI), fiş tarama (AI)
- Kategoriler ve AI otomatik kategorizasyon
- Ana ekran: ay özeti, günlük harcanabilir tutar, ay sonu tahmini
- Bütçeler ve tasarruf hedefleri
- AI Koç: içgörüler ve haftalık özet
- Abonelik ve zam tespiti
- "Alsam mı?" satın alma analizi
- Temel raporlar
- Premium abonelik (App Store / Google Play ödemeleri)
- Ayarlar, şifreli yedekleme, veri dışa aktarma, tüm veriyi silme, yasal metinler

**Ürün ilkeleri (Gelirim referansıyla):** sade ve reklamsız arayüz (hiçbir planda reklam yok), modüler yapı (nakit akışı, varlıklar, borçlar, limitler, hedefler), gizlilik varsayılan.

> Özellik bazında öncelik (P0/P1/P2) ve 2 haftalık hedefe göre kesin MVP kesiti [03-PRD.md](03-PRD.md)'de belirlenir.

### 3.2 Kapsam dışı
| Konu | Gerekçe |
|---|---|
| Banka hesabı bağlama (açık bankacılık) | Lisans/aracı gerektirir; v2 |
| Yatırım tavsiyesi, al-sat önerisi | Yasal risk (SPK); ürün ilkesi |
| Para transferi / ödeme yapma | Ürünün amacı dışında |
| Ortak (hane) bütçe | v2 |
| Cihazlar arası senkronizasyon (uçtan uca şifreli) | v1.1 |
| İngilizce ve diğer pazarlar | v2 (altyapı hazır kurulur) |
| Web uygulaması | Sadece landing ve yasal sayfalar |

---

## 4. Aşamalar ve geçiş kapıları

Proje **kapılı aşamalar** ile ilerler. Her aşamanın girdisi, çıktısı ve **çıkış kriteri** tanımlıdır. Çıkış kriteri sağlanıp Taner onay vermeden bir sonraki aşamaya geçilmez.

| Faz | Ad | Ana çıktılar | Çıkış kriteri (kapı) |
|---|---|---|---|
| **0** | **Keşif** (masa başı) | Pazar ve rekabet analizi | Rakipler, boşluklar ve konumlandırma netleşti; varsayımlar listelendi |
| **1** | **Tanımlama** | Vizyon & strateji, PRD, ekran envanteri, AI sistemi, teknik mimari, veri modeli, güvenlik/KVKK, iş modeli, yayın planı | Tüm dokümanlar onaylı; MVP kesiti donduruldu; açık maddeler [13 §1](13-karar-kayitlari.md#1-açık-maddeler)'de sahibi ve tarihiyle kayıtlı |
| **2** | **Tasarım yönü** | Google Stitch'te 3–4 alternatif yön, değerlendirme tablosu | Tek yön seçildi; tasarım sistemi dokümanı güncellendi |
| **3** | **Detaylı tasarım** | Figma'da (MCP ile) tasarım sistemi + tüm ekranlar (açık/koyu) + mağaza görselleri | Ekran envanterindeki tüm ekranlar tamam ve onaylı |
| **4** | **Uygulama planı** | Google Drive'da *Yapılacaklar* checklist'i (Taner: / Claude: adımları) | Checklist yayın adımına kadar eksiksiz; Taner onayladı |
| **5** | **Geliştirme** | Mobil uygulama, backend, AI servisleri, web yasal sayfalar | MVP kesitindeki tüm özellikler tamam; testler ve AI kalite eşikleri geçti |
| **6** | **Doğrulama ve yayın** | İç test (TestFlight / Play iç test), mağaza materyalleri, inceleme gönderimi | Her iki mağazada **yayında** |
| **7** | **Büyüme** | İzleme, iterasyon (v1.1), pazarlama | Sürekli — 90 gün hedefleri |

### 4.1 Kritik yol (2 haftalık hedef için)
Bazı işler başka işlerin bitmesini beklemeden **Faz 0'da paralel başlatılmalıdır**, çünkü dış onay süreleri kontrolümüzde değildir:

1. **Mağaza hesapları** (Apple Developer — Organization, Google Play — Organization; D-U-N-S mevcut) → ilk gün.
2. **App Store Connect ödeme sözleşmesi, vergi ve banka bilgileri** → abonelik ürünlerinin aktifleşmesi için gerekli.
3. **Alan adı + yasal sayfalar** → mağaza başvurusunda gizlilik politikası ve hesap silme URL'si zorunlu.
4. **Vercel, Upstash, AI sağlayıcı (demo: Gemini), RevenueCat, Expo/EAS, Sentry, PostHog hesapları** → geliştirme başlamadan hazır.
6. **İsim/marka kontrolü** (TÜRKPATENT, mağaza, alan adı) → tasarımdan önce, ilk gün.
5. **Apple incelemesi** (genellikle 1–3 gün) → yayın tarihinden en az 3 gün önce gönderim.

> **Not:** Organization tipindeki Google Play hesabında, yeni kişisel hesaplara uygulanan "12 test kullanıcısı / 14 gün kapalı test" zorunluluğu bulunmaz. Bu, 2 haftalık hedefi mümkün kılan ana koşuldur.

---

## 5. Roller ve çalışma modeli

### 5.1 Roller
| Rol | Kişi | Sorumluluklar |
|---|---|---|
| **Ürün sahibi / karar verici** | Taner | Vizyon, kapsam ve önceliklendirme; ürün, tasarım, fiyat ve yasal kararların onayı; hesap açma, ödeme, imza gerektiren işler; cihaz testleri; mağaza başvuruları |
| **Uygulama ortağı** | Claude | Doküman hazırlama, araştırma, seçenek ve öneri sunma; Stitch promptları; Figma tasarımı (MCP); kod, test, AI promptları ve kalite testleri; teknik kararlar; checklist hazırlama |

### 5.2 Araçlar
| Amaç | Araç |
|---|---|
| Dokümanlar | `docs/` (Markdown, bu repo) |
| Tasarım yönü | Google Stitch |
| Detaylı tasarım | Figma (Claude, Figma MCP ile çalışır) |
| Yapılacaklar / ilerleme takibi | Google Drive — *Finage Yapılacaklar* dokümanı |
| Kod ve sürüm kontrolü | GitHub |
| Build ve mağaza gönderimi | Expo EAS |

### 5.3 Yapılacaklar dokümanı kuralları (Faz 4)
- Her madde bir **checklist** öğesidir ve sırayla yapılır.
- `Taner:` maddeleri → yapılacak işin **adım adım talimatı** (nereye tıklanır, ne girilir, sonuç nasıl doğrulanır).
- `Claude:` maddeleri → Claude'a verilecek **hazır prompt**.
- Bir madde tamamlanınca işaretlenir ve bir sonrakine geçilir.
- Son madde tamamlandığında uygulama App Store ve Google Play'den indirilebilir durumda olur.

---

## 6. Karar yönetimi

**Model: Claude önerir, Taner onaylar.**

| Karar türü | Kim verir | Nasıl |
|---|---|---|
| Ürün (kapsam, özellik, öncelik) | Taner | Claude seçenek + öneri sunar |
| Tasarım (yön, marka, ton) | Taner | Claude seçenek + öneri sunar |
| Fiyatlandırma ve iş modeli | Taner | Claude seçenek + öneri sunar |
| Yasal / hesaplar / harcama | Taner | Claude bilgi ve adım sunar |
| Teknik uygulama detayları | Claude | Karar kayıtlarına yazılır; Taner istediğinde inceler |

**Kurallar**
- Tüm kararlar [13-karar-kayitlari.md](13-karar-kayitlari.md)'ye **ADR** (karar kaydı) formatında yazılır: bağlam → seçenekler → karar → gerekçe → sonuçlar.
- Açık maddeler [13 §1](13-karar-kayitlari.md#1-açık-maddeler)'de sahibi ve tarihiyle tutulur; dokümanlarda `⏳` / `⚠️` ile işaretlenir.
- Onaylanmış bir karar değişirse eski kayıt silinmez; `🔄 Değişti` olarak işaretlenip yeni kayda bağlanır.

---

## 7. Varsayımlar
Masa başı araştırma ile ilerlediğimiz için aşağıdaki varsayımlar kullanıcı görüşmesiyle doğrulanmamıştır; lansman sonrası ürün verisiyle test edilecektir.

| # | Varsayım | Nasıl doğrulanacak |
|---|---|---|
| V1 | Kullanıcıların takibi bırakmasının ana nedeni manuel girişin zahmeti | Doğal dil/fiş kullanım oranı ve D30 tutunma |
| V2 | Kullanıcılar grafik yerine yorum ve öneri istiyor | İçgörü kartı etkileşim ve "faydalı" oranı |
| V3 | Enflasyon ortamında tasarruf ihtiyacı ödeme isteğini artırıyor | Premium dönüşüm oranı |
| V4 | Kullanıcılar finansal verilerini AI'a vermeye gönüllü | AI özelliğini kapatan kullanıcı oranı |
| V5 | "Alsam mı?" gerçek satın alma kararlarını etkiliyor | "Vazgeçtim" oranı |

---

## 8. Riskler

| # | Risk | Olasılık | Etki | Önlem |
|---|---|---|---|---|
| R1 | 2 haftalık takvim kapsamı karşılamaz (varlık/borç modüllerinin tamamı MVP'de) | Yüksek | Yüksek | Katı MVP kesiti; P2 özellikler v1.1'e; fiyat verisi için hazır API'ler; her gün ilerleme kontrolü |
| R8 | Cihaz öncelikli mimaride telefon kaybında veri kaybı | Orta | Yüksek | Şifreli iCloud / Google Drive yedeği; onboarding'de yedekleme önerisi |
| R2 | Apple incelemesinde ret (abonelik, hesap silme, finans kategorisi) | Orta | Yüksek | Ret nedenleri kontrol listesi [12-yayin-ve-lansman.md](12-yayin-ve-lansman.md); demo hesap; erken gönderim |
| R3 | Mağaza sözleşme/ödeme bilgilerinin gecikmesi | Orta | Yüksek | Faz 0'da ilk gün başlatılır |
| R4 | AI çıktılarında yanlış sayı veya uygunsuz tavsiye | Orta | Yüksek | Hesaplamayı kod yapar, AI yorumlar; yatırım tavsiyesi yasağı; kalite testleri |
| R5 | AI maliyetinin gelirleri aşması | Düşük | Orta | Ücretsiz kotalar, model katmanlama, önbellek, harcama limiti |
| R6 | KVKK — yurt dışı veri aktarımı | Düşük | Yüksek | Finansal veri sunucuda saklanmaz; AI'a sadece anonim özet gider; açık rıza akışı; yasal metinlerin uzman kontrolü |
| R9 | "Finage" adında marka/isim çakışması (yurt dışında aynı adlı finans veri şirketi) | Orta | Yüksek | Tasarımdan önce (G0) TÜRKPATENT + mağaza + alan adı kontrolü; olumsuzsa Figma'dan önce isim kararı ([12 §1](12-yayin-ve-lansman.md#1-kritik-ön-kontrol-isim-ve-marka-️)) |
| R7 | Kullanıcı edinmede organik büyümenin yavaş kalması | Orta | Yüksek | Mağaza optimizasyonu (ASO), lansman planı, paylaşılabilir içgörüler |

---

## 9. Doküman haritası

| # | Doküman | Faz | Durum |
|---|---|---|---|
| 00 | [Proje Şartı](00-proje-sarti.md) | — | ✅ Onaylandı |
| 01 | [Pazar ve Rekabet Analizi](01-pazar-ve-rekabet-analizi.md) | 0 | ✅ Onaylandı |
| 02 | [Ürün Vizyonu ve Strateji](02-urun-vizyonu-ve-strateji.md) | 1 | ✅ Onaylandı |
| 03 | [Ürün Gereksinimleri (PRD)](03-PRD.md) | 1 | ✅ Onaylandı |
| 04 | [Ekranlar ve Kullanıcı Akışları](04-ekranlar-ve-akislar.md) | 1 | ✅ Onaylandı |
| 05 | [AI Sistemi](05-ai-sistemi.md) | 1 | ✅ Onaylandı |
| 06 | [Teknik Mimari](06-teknik-mimari.md) | 1 | ✅ Onaylandı |
| 07 | [Veri Modeli](07-veri-modeli.md) | 1 | ✅ Onaylandı |
| 08 | [Tasarım Sistemi](08-tasarim-sistemi.md) | 1–3 | 🟡 Çerçeve onaylı, değerler Faz 2–3 |
| 09 | [Stitch Promptları](09-stitch-promptlari.md) | 2 | ✅ Hazır |
| 10 | [Güvenlik, Gizlilik ve KVKK](10-guvenlik-ve-kvkk.md) | 1 | ✅ Onaylandı |
| 11 | [İş Modeli ve Fiyatlandırma](11-is-modeli.md) | 1 | ✅ Onaylandı |
| 12 | [Yayın ve Lansman](12-yayin-ve-lansman.md) | 1, 6, 7 | ✅ Onaylandı |
| 13 | [Karar Kayıtları](13-karar-kayitlari.md) | Tümü | ✅ Güncel (yaşayan doküman) |

**Durum göstergeleri:** ⚪ Yazılacak · 🔁 Yeniden yazılacak · 🟡 Onay bekliyor · ✅ Onaylandı

---

## 10. Doküman standartları
- Dokümanlar Türkçe; kod, değişken adları ve commit mesajları İngilizce.
- Her doküman başında: sürüm, durum, son güncelleme.
- Dokümanlar birbirine kaynak gösterir; aynı bilgi iki yerde tekrar edilmez (tek doğruluk kaynağı).
- Ekran kimlikleri (örn. `HOME-01`) tüm dokümanlarda, Figma'da ve kodda aynıdır.
- Tutarlar `12.450,75 ₺`, tarihler `2026-11-07` biçimindedir.

---

## 11. Sözlük

| Terim | Anlamı |
|---|---|
| **MVP** | Minimum uygulanabilir ürün — ilk yayınlanan, temel değeri sunan sürüm |
| **ADR** | Decision Record — bağlamı, seçenekleri ve gerekçesiyle yazılmış karar kaydı |
| **İçgörü** | AI'ın kullanıcının verisinden ürettiği, aksiyon öneren kısa yorum |
| **Sızıntı** | Fark edilmeyen tekrarlayan veya gereksiz harcama (unutulan abonelik, sessiz zam) |
| **Enflasyon lensi** | Harcama artışını fiyat artışı ve tüketim artışı olarak ayıran analiz |
| **MAU / WAU** | Aylık / haftalık aktif kullanıcı |
| **D7 / D30 tutunma** | Kurulumdan 7 / 30 gün sonra uygulamayı hâlâ kullananların oranı |
| **Premium** | Ücretli abonelik planı |
| **Kapı (gate)** | Bir fazdan diğerine geçmek için sağlanması gereken çıkış kriteri |
| **RLS** | Row Level Security — her kullanıcının sadece kendi verisine erişmesini sağlayan veritabanı kuralı |
| **EAS** | Expo Application Services — build, mağaza gönderimi ve uygulama güncelleme servisi |

---

## Değişiklik geçmişi
| Sürüm | Tarih | Değişiklik |
|---|---|---|
| 1.1 | 2026-11-07 | Faz 1 dokümanları tamamlandı (01–13); cihaz öncelikli mimari, tam kapsam MVP, varlık/borç modülleri, R8–R9 riskleri eklendi. |
| 1.0 | 2026-11-07 | İlk Proje Şartı. Kapılı aşamalar, 2 haftalık yayın hedefi, kullanıcı sayısı odaklı başarı kriterleri, Organization mağaza hesapları (D-U-N-S mevcut). |
