# 12 — Yayın ve Lansman

| | |
|---|---|
| **Doküman** | 12 — Yayın ve Lansman |
| **Faz** | 1 (plan) · 6 (uygulama) · 7 (büyüme) |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [00 Proje Şartı](00-proje-sarti.md) · [10 Güvenlik](10-guvenlik-ve-kvkk.md) · [11 İş Modeli](11-is-modeli.md) |

---

## 1. Kritik ön kontrol: isim ve marka ⚠️

"Finage" adı finans alanında yurt dışında başka bir şirket tarafından kullanılıyor olabilir (piyasa verisi API'si, finage.co.uk). **Hemen — Stitch/Figma tasarımından önce (G0)** kontrol edilir:

- [ ] **TÜRKPATENT** marka sorgusu: "Finage" — sınıf 9 (yazılım/uygulama), 36 (finans), 42 (SaaS)
- [ ] App Store ve Google Play'de "Finage" ile başlayan uygulama adı çakışması
- [x] Alan adı: **finage.tech** alındı (finage.com dolu) — 2026-11-10
- [ ] Sonuç olumsuzsa: isim alternatifleri [13](13-karar-kayitlari.md)'de karara bağlanır (marka, slogan ve tasarım etkilenir — bu yüzden Figma'dan **önce**)

---

## 2. Yayın takvimi (hedef: ~2 hafta)

| Gün | İş | Kim |
|---|---|---|
| **G0–G1** | Mağaza hesapları (Organization, D-U-N-S), sözleşmeler, vergi/banka; alan adı; marka kontrolü | Taner |
| G0–G3 | Stitch yön seçimi → Figma tasarım sistemi + ekranlar | Taner + Claude |
| G1–G10 | Geliştirme (Drive Yapılacaklar sırasıyla) | Claude (+ Taner testleri) |
| G3 | Abonelik ürünleri + RevenueCat; web yasal sayfalar yayında | Taner + Claude |
| G8 | ⛔ AI sağlayıcı üretim geçişi ([05 §2](05-ai-sistemi.md#2-sağlayıcı-stratejisi)) + eval tekrarı | Claude + Taner |
| G9–G11 | İç test (TestFlight internal, Play iç test), hata düzeltme | Taner + 3–5 kişi |
| G10 | Mağaza materyalleri (ekran görüntüleri, metinler) | Claude (Figma) + Taner |
| **G11** | İncelemeye gönderim (iOS + Android) | Taner |
| G12–G13 | İnceleme yanıtları / düzeltmeler | Taner + Claude |
| **G14** | Yayın (aşamalı) + lansman duyuruları | Taner |

---

## 3. Hesaplar ve kurulum

| # | Madde | Not |
|---|---|---|
| 1 | Apple Developer Program — **Organization** (D-U-N-S) | Yıllık 99 $; onay birkaç gün sürebilir |
| 2 | App Store Connect: **Paid Apps sözleşmesi**, vergi formları, banka hesabı | Abonelik ürünleri bunlar olmadan aktifleşmez |
| 3 | App Store Small Business Program başvurusu | Komisyon %15 |
| 4 | Google Play Console — **Organization** hesabı (D-U-N-S) | 25 $; kurumsal hesapta 14 günlük kapalı test zorunluluğu yok |
| 5 | Play Console ödeme profili (satıcı hesabı) | |
| 6 | Uygulama kayıtları: Bundle ID / package **`com.finage.app`** | |
| 7 | Abonelik grubu "Finage Premium": `finage_premium_yearly` (799,99 ₺, 7 gün deneme, lansman teklifi 399,99 ₺), `finage_premium_monthly` (99,99 ₺) | Yalnızca Türkiye mağazası |
| 8 | RevenueCat projesi, iOS/Android uygulamaları, entitlement `premium`, offering `default` + `launch`, webhook → Vercel | |
| 9 | App Attest (iOS capability) ve Play Integrity API (Google Cloud projesi) | AI ara katmanı koruması |
| 10 | ✅ Alan adı **finage.tech** (Vercel DNS, www kanonik) + **destek@finage.tech** (ImprovMX yönlendirme) | 2026-11-10 |
| 11 | Vercel projesi (Hobby → lansman öncesi Pro), Upstash Redis, ortam değişkenleri | |
| 12 | Expo hesabı, EAS projesi, App Store Connect API anahtarı ve Play servis hesabı (EAS Submit için) | |
| 13 | Sentry, PostHog (AB) projeleri | |
| 14 | Web: `/gizlilik`, `/kvkk`, `/kosullar`, `/abonelik`, `/cerezler`, `/veri-silme`, `/destek` yayında | Mağaza başvurusunda zorunlu URL'ler |

---

## 4. Mağaza kimliği ve materyaller

### 4.1 Metinler
| Alan | iOS | Android |
|---|---|---|
| **Uygulama adı** | Finage: Gelir Gider Takibi (26) | Finage: Gelir Gider Takibi (26) |
| **Alt başlık / kısa açıklama** | AI ile bütçe ve tasarruf (24/30) | Harcamalarını yaz, Finage biriktirsin. AI ile bütçe, tasarruf, varlık takibi. (≤ 80) |
| **Anahtar kelimeler** (iOS, ≤ 100) | `bütçe,harcama,tasarruf,birikim,masraf,cüzdan,altın,döviz,borç,abonelik,fiş,taksit,kredi kartı` | — (açıklamadan) |
| Kategori | Finans (ikincil: Verimlilik) | Finans |
| Yaş | 4+ | IARC: Herkes (3+) |
| Fiyat | Ücretsiz (uygulama içi satın alma) | Ücretsiz (uygulama içi satın alma) |

**Uzun açıklama (taslak)**
```
Harcamalarını yaz, Finage biriktirsin.

Finage, yapay zeka destekli kişisel finans koçun. Gelir ve giderlerini saniyeler içinde kaydet;
Finage onları anlamlandırsın, sızıntıları yakalasın ve hedeflerine ulaşman için sana kişisel öneriler sunsun.

• TEK CÜMLEYLE KAYIT — "dün akşam yemeksepeti 380" yaz, gerisini Finage halletsin. Fişin fotoğrafını çek, tutar ve mağaza otomatik gelsin.
• AI KOÇ — Her hafta ne olduğunu, neden önemli olduğunu ve ne yapacağını söyleyen kısa bir özet.
• ALSAM MI? — Almadan önce sor: bütçene ve hedeflerine etkisini anında gör.
• ABONELİK VE ZAM AVCISI — Unuttuğun abonelikleri ve sessiz zamları yakalar.
• TÜM VARLIKLARIN TEK YERDE — Nakit, kart, altın, döviz, TEFAS fonları, hisse ve kripto; net varlığını gör.
• BORÇ / ALACAK — Kime ne verdin, kimden ne alacaksın; paylaşılabilir hatırlatma linki.
• LİMİTLER VE HEDEFLER — Ücretsiz ve sınırsız.
• TAKSİT VE KREDİ KARTI — Gelecek ayların taksit yükünü önceden gör.

VERİN SENDE
Hesap açmana gerek yok. Finansal verin telefonunda şifreli kalır, reklam yok.
AI özellikleri yalnızca gerekli anonim özetle çalışır.

FINAGE PREMIUM
Sınırsız AI kayıt ve fiş, tam haftalık özet, tüm içgörüler, Finage'a Sor, AI limit ve hedef planı, gelişmiş raporlar.
Yıllık 799,99 ₺ (7 gün ücretsiz) veya aylık 99,99 ₺.

Finage yatırım danışmanlığı değildir.
Gizlilik: https://www.finage.tech/gizlilik · Kullanım Koşulları (EULA): https://www.finage.tech/kosullar
```

### 4.2 Ekran görüntüsü senaryosu (8 kare, Figma `99 Store Assets`)
| # | Ekran | Başlık |
|---|---|---|
| 1 | ADD-01/02 | **Harcamalarını yaz, Finage biriktirsin** |
| 2 | HOME-01 | Ay sonunu önceden gör |
| 3 | COACH-02 | Her hafta kişisel koç özeti |
| 4 | BUY-03 | Almadan önce sor: Alsam mı? |
| 5 | SUB-01 | Unutulan abonelikleri yakala |
| 6 | AST-01 | Altın, döviz, fon — hepsi tek yerde |
| 7 | ADD-09 | Fişi çek, gerisi otomatik |
| 8 | ONB-03 | Verin sende. Hesap yok, reklam yok. |

Boyutlar: iPhone 6,9" ve 6,5"; Android telefon (1080 × 1920+). Google Play öne çıkan görsel 1024 × 500. Seçilen tasarım yönünde, açık tema (yön koyuysa koyu).

---

## 5. İnceleme riskleri

| Kural | Risk | Önlem |
|---|---|---|
| Apple 3.1.1 / 3.1.2 | Abonelik bilgileri eksik, dış ödeme | Sadece IAP; paywall'da fiyat, süre, otomatik yenileme, iptal, Koşullar + Gizlilik linkleri |
| Apple 5.1.2(i) — üçüncü taraf AI'a veri | İzin almadan kişisel veriyi AI sağlayıcıya göndermek | ONB-03'te AI açık rızası, SET-07'de açıklama ve kapatma |
| Apple 5.1.1 — hesap silme | — | Hesap yok; "Tüm verileri sil" mevcut (inceleme notunda açıklanır) |
| Apple 4.8 — Sign in with Apple | — | Üçüncü taraf giriş yok → gerekmiyor |
| Apple 2.1 — eksik işlev | İnceleyici boş uygulama görür, AI çalışmaz | İnceleme notu + **"Örnek veriyle dene"** (yalnızca yerel demo veri yükler, ONB-02'de gizli seçenek / inceleme notunda adımı); AI üretim sağlayıcısı aktif (G8 kapısı) |
| Apple/Google — finans uygulaması | Yatırım tavsiyesi şüphesi | Sorumluluk reddi; AI kuralları; kredi/yatırım işlemi yok |
| Google — Finansal özellikler beyanı | Yanlış beyan | "Kişisel finans yönetimi; kredi, ödeme, yatırım işlemi yok" |
| Google — AI tarafından üretilen içerik | Bildirme mekanizması yok | Her AI çıktısında 👎 + "Bildir" ([03 GR-09](03-PRD.md#3-genel-kurallar-tüm-modüller)) |
| Google — Data safety / veri silme URL'si | Eksik beyan | [10 §7.2](10-guvenlik-ve-kvkk.md#72-google-play--data-safety) + `/veri-silme` |
| Google — hedef API seviyesi | Eski hedef SDK | Güncel Expo SDK ile güncel hedef API |
| Her iki mağaza — isim/marka | Benzer isim itirazı | §1 kontrolü |

**İnceleme notu (güncel, 2026-11-19):**
```
Finage does not require an account; all financial data is stored on the device (encrypted SQLite).
Sample data: on the first (welcome) screen, long-press the Finage logo for ~1 second → the app loads demo data and opens Home.
AI features (natural-language entry, receipt reading, "Finage'a Sor" chat) require the AI consent checkbox on the privacy step
(or Settings → AI ve gizlilik). AI requests go through our server to Google Gemini via Vercel AI Gateway with zero data retention;
no personal identifiers are sent. Each AI chat answer has a "Bildir" (report) link.
Subscriptions (Finage Premium, yearly with 7-day free trial / monthly) can be tested with a sandbox account: Settings → Premium.
"Restore" is on the paywall. Delete all data: Settings → Tüm verileri sil. Finage gives no investment advice and executes no
payments, loans or trades.
```

---

## 6. Test (yalnızca iç test)

| | |
|---|---|
| Katılımcılar | Taner + 3–5 yakın kişi (iOS ve Android karışık) |
| Dağıtım | TestFlight **internal** · Play **iç test** kanalı |
| Süre | 2–3 gün (G9–G11) |
| Cihaz matrisi | iPhone SE (küçük ekran), iPhone 15/16, orta segment Android (Samsung A serisi), Xiaomi/Redmi, büyük yazı boyutu + koyu tema açık bir cihaz |
| Senaryolar | 13 kritik akış ([04 §5](04-ekranlar-ve-akislar.md#5-kritik-akışlar)) — Maestro otomatik + elle |
| Satın alma | iOS sandbox, Play lisans test kullanıcıları: deneme, satın alma, geri yükleme, iptal |
| Yedek | Yedekle → uygulamayı sil → yeniden kur → geri yükle (her iki platform) |
| Geri bildirim | Uygulama içi form (SET-11) + kısa liste: "takıldığın yer, anlamadığın metin, yanlış AI sonucu" |
| Çıkış kriteri | Kritik/yüksek hata yok · 13 akış geçti · çökme yok · AI eval eşikleri geçti |

Harici beta yapılmaz; ilk gerçek kullanıcı geri bildirimi lansman sonrası aşamalı yayın sırasında toplanır.

---

## 7. Yayın

- **iOS:** İlk sürüm onaydan sonra "elle yayınla" ile kontrollü çıkar (Apple'ın phased release özelliği yalnızca **güncellemelerde** çalışır; v1.0.1'den itibaren 7 günlük phased release kullanılır).
- **Android:** İlk sürümden itibaren kademeli yayın **%20 → %50 (2. gün) → %100 (4. gün)**; çökme ve ANR eşikleri izlenir, gerekirse durdurulur.

### 7.1 Yayın kontrol listesi
- [ ] Tüm MVP gereksinimleri tamam ve testli
- [ ] AI üretim sağlayıcısı aktif, eval eşikleri geçti, harcama limiti ve uyarılar kurulu
- [ ] Vercel **Pro**, ortam değişkenleri, Redis, cron çalışıyor; fiyatlar güncel
- [ ] Satın alma, deneme, lansman teklifi, geri yükleme her iki platformda doğrulandı
- [ ] Yedekle/geri yükle uçtan uca doğrulandı
- [ ] Yasal sayfalar yayında ve uygulamada linkli; şirket bilgileri doğru
- [ ] Gizlilik beyanları (App Privacy, Data Safety) girildi
- [ ] Analitik olayları PostHog'da görünüyor; panolar hazır
- [ ] Sentry'de açık kritik hata yok
- [ ] Güvenlik kontrol listesi ([10 §8](10-guvenlik-ve-kvkk.md#8-yayın-öncesi-güvenlik-kontrol-listesi-masvs-tabanlı)) tamam
- [ ] Mağaza materyalleri ve inceleme notu girildi
- [ ] Landing sayfasında mağaza linkleri

---

## 8. Lansman planı

| Kanal | Taktik | Zaman |
|---|---|---|
| **Mağaza optimizasyonu** | §4 metinleri; "gelir gider" ana anahtar kelime; ilk 2 haftada puan isteme (ilk haftalık özetten sonra, sistem değerlendirme diyaloğu) | G14+ |
| **Kişisel ağ** | Taner'in LinkedIn, X, Instagram duyurusu; yakın çevreye kişisel mesaj | G14 |
| **Kısa video** | 15–30 sn: "Tek cümleyle harcama kaydı", "Alsam mı?", "Abonelik avcısı ne buldu?" (Reels/TikTok/Shorts) | G14–G44, haftada 3 |
| **Topluluklar** | Ekşi Sözlük, Reddit r/Turkey, r/KGBTR, Technopat, DonanımHaber forumları — tanıtım değil hikâye ("2 haftada AI'lı finans uygulaması yaptım") | G14–G21 |
| **Teknoloji basını** | Webtekno, ShiftDelete, Webrazzi, Donanım Haber'e kısa basın bülteni + ekran görüntüleri | G14 |
| **Mikro içerik üreticileri** | Kişisel finans/tasarruf içerik üreticilerine ücretsiz Premium (yıllık) + kısa tanıtım | G21+ |
| **Paylaşılabilir kartlar** | Haftalık özet, kazanılan tasarruf ve borç linki ile organik yayılım | Sürekli |
| **Lansman teklifi** | İlk 30 gün yıllık %50 — tüm kanallarda vurgulanır | G14–G44 |

---

## 9. Metrik tanımları ve panolar (PostHog)

| Metrik | Tanım |
|---|---|
| İndirme | Mağaza konsolları (App Store Connect, Play Console) |
| Aktif kullanıcı | Dönemde en az bir `app_opened` olayı olan benzersiz kurulum kimliği |
| **MAU / WAU** | Son 30 / 7 günde aktif kullanıcı |
| **WAL (kuzey yıldızı)** | Son 7 günde **en az 3 farklı günde** `transaction_created` olayı olan kurulum |
| Onboarding tamamlama | `onboarding_completed` / ilk `app_opened` |
| Aktivasyon | İlk 24 saatte ≥ 1 kayıt |
| D1 / D7 / D30 tutunma | Kurulumdan 1 / 7 / 30 gün sonra aktif olanların oranı |
| AI kayıt payı | `transaction_created` içinde `method ∈ {nl, receipt}` oranı |
| Dönüşüm | `subscribed` / aktif kullanıcı; deneme → ücretli |
| İçgörü aksiyon oranı | `insight_actioned` / `insight_shown` |

**Panolar:** (1) Kuzey yıldızı ve aktiflik, (2) Edinme ve onboarding hunisi, (3) Gelir hunisi (paywall → deneme → abone), (4) AI kalite ve maliyet (düzeltme oranı, 👍/👎, yedek yol oranı, günlük maliyet).

**Alarmlar:** çökmesiz oturum < %99,5 · AI hata/yedek yol oranı > %5 · günlük AI maliyeti tavanın %80'i · ödeme hatası artışı.

---

## 10. Lansman sonrası (ilk 30 gün)

| Sıklık | İş |
|---|---|
| Günlük | Çökme ve AI hata panosu · mağaza yorumları (48 saat içinde yanıt) · destek e-postaları |
| Haftalık | Kuzey yıldızı, huniler, tutunma, dönüşüm; içgörü geri bildirimleri; öncelik listesi güncelleme |
| Sürüm | Kritik hata: EAS Update ile aynı gün · **v1.0.1** ilk hafta içinde · ardından 2 haftada bir mağaza sürümü |
| 30. gün | Paywall/kota deneylerini başlat ([11 §4](11-is-modeli.md#4-paywall)) · v1.1 kapsamını kesinleştir (senkron, widget, ekstre içe aktarma) |
