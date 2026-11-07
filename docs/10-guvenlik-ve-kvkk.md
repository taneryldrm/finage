# 10 — Güvenlik, Gizlilik ve KVKK

| | |
|---|---|
| **Doküman** | 10 — Güvenlik, Gizlilik ve KVKK |
| **Faz** | 1 — Tanımlama (yasal metinler Faz 5'te) |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [05 AI](05-ai-sistemi.md) · [06 Mimari](06-teknik-mimari.md) · [07 Veri Modeli](07-veri-modeli.md) · [12 Yayın](12-yayin-ve-lansman.md) |

> Bu doküman hukuki danışmanlık değildir. Yasal metinler güvenilir şablonlardan uyarlanır; yayın öncesi bir avukat/KVKK danışmanı kontrolü **önerilir**.

---

## 1. Gizlilik yaklaşımı

**"Verin sende"** — Finage'ın gizlilik vaadi mimarinin kendisidir:
1. Finansal veri **telefonda**, şifreli. Hesap yok, sunucuda kullanıcı veritabanı yok.
2. Sunucuya giden her şey **geçici ve en küçük** (AI özeti, varlık kodları) ve **saklanmaz**.
3. Tek istisna: kullanıcının **açıkça paylaştığı** borç linki (30 gün, iptal edilebilir).
4. Analitik ve hata raporları **anonim**, finansal içerik yok, kapatılabilir.
5. Reklam yok, veri satışı yok, takip (tracking) yok.

---

## 2. Veri envanteri

| Veri | Nerede | Kim erişir | Saklama | Sunucuya gider mi? |
|---|---|---|---|---|
| İşlemler, cüzdanlar, varlıklar, borçlar, limitler, hedefler, abonelikler | Telefon (SQLCipher) | Sadece kullanıcı | Kullanıcı silene kadar | ❌ |
| İsim (hitap), gelir aralığı, maaş günü | Telefon | Sadece kullanıcı | Kullanıcı silene kadar | ❌ (gelir *aralığı* AI özetine girebilir) |
| Borçtaki kişi adları | Telefon | Sadece kullanıcı | Kullanıcı silene kadar | ❌ (paylaşım linki hariç) |
| Fiş görseli | Geçici dosya | — | OCR sonrası **silinir** | Sadece kullanıcı onayıyla, AI'a bir kez (saklanmaz) |
| AI anonim özeti | Bellekte | AI ara katmanı → AI sağlayıcı | **Saklanmaz** (ara katman); sağlayıcı koşulları §5.4 | ✅ geçici |
| Varlık kodları (fiyat isteği) | — | Sunucu | Saklanmaz | ✅ geçici |
| Borç paylaşım linki (ad, tutar, vade) | Redis | Linke sahip herkes | 30 gün / iptal | ✅ kullanıcı paylaşınca |
| Anonim kurulum kimliği, kota sayacı | Telefon + Redis | Sunucu | 40 gün (sayaç) | ✅ |
| Cihaz doğrulama anahtarı | Redis | Sunucu | 1 yıl | ✅ |
| Abonelik durumu | Apple/Google, RevenueCat | RevenueCat | Abonelik süresince | ✅ (anonim ID) |
| Anonim kullanım olayları | PostHog (AB) | Finage ekibi | 12 ay | ✅ kapatılabilir |
| Çökme raporları | Sentry | Finage ekibi | 90 gün | ✅ kapatılabilir, içerik maskeli |
| Yedek dosyası | Kullanıcının iCloud / Google Drive'ı | Sadece kullanıcı (şifreli) | Kullanıcı silene kadar | Finage sunucusuna ❌ |
| Destek e-postası ve form | E-posta kutusu | Destek | Talep kapanınca + 1 yıl | ✅ kullanıcı gönderince |

---

## 3. Tehdit modeli

| # | Tehdit | Etki | Önlem |
|---|---|---|---|
| T1 | Telefon çalınır / başkası açar | Finansal verinin görülmesi | Opsiyonel uygulama kilidi (biyometri/PIN); arka planda ekran gizleme; DB şifreli |
| T2 | Telefon dosyaları kopyalanır (yedek, root/jailbreak) | Veri sızıntısı | SQLCipher (AES-256); anahtar Keychain/Keystore'da, "bu cihaz + kilit açık" erişimi; root/jailbreak'te uyarı |
| T3 | Bulut yedeği ele geçirilir | Veri sızıntısı | Yedek AES-256-GCM ile şifreli; anahtar Finage sunucusunda değil |
| T4 | AI ara katmanı kötüye kullanımı (kota sömürüsü, maliyet) | Maliyet, hizmet kesintisi | App Attest / Play Integrity, kota, hız sınırı, global tavan, acil kapatma ([05 §8](05-ai-sistemi.md#8-kötüye-kullanım-ve-maliyet-koruması)) |
| T5 | Prompt injection (kullanıcı metni veya fiş metni ile) | Uygunsuz çıktı | Girdi ayrıştırma (`<user_input>`), şema + sayı denetimi, tavsiye filtresi; AI'ın hiçbir yazma yetkisi yok |
| T6 | Ağ dinleme (MITM) | Özet/kod sızıntısı | Yalnızca HTTPS (TLS 1.2+), ATS (iOS) ve cleartext kapalı (Android) |
| T7 | Borç linki tahmini | Başkasının borç kaydını görme | 128-bit rastgele link kimliği, hız sınırı, 30 gün ömür, iptal, `noindex` |
| T8 | Üçüncü taraf SDK'ların veri toplaması | Gizlilik vaadinin bozulması | Sadece 4 SDK (RevenueCat, Sentry, PostHog, ML Kit); her birinin veri ayarları kısıtlı; reklam SDK'sı yok |
| T9 | Sunucu gizli anahtarlarının sızması | AI maliyeti, sahte istek | Anahtarlar yalnızca Vercel ortam değişkenlerinde; istemcide gizli anahtar yok; düzenli rotasyon |
| T10 | Bağımlılık açığı | Uygulama güvenliği | Dependabot, `pnpm audit` CI'da, kritik açıkta 72 saat içinde güncelleme |

---

## 4. Teknik önlemler

### 4.1 Mobil
- Veritabanı: SQLCipher AES-256; anahtar `expo-secure-store` (iOS: `WHEN_UNLOCKED_THIS_DEVICE_ONLY`; Android: Keystore).
- Uygulama kilidi: biyometri / 6 haneli PIN; 5 hatalı denemede 1 dk bekleme; arka planda önizleme bulanıklaştırma.
- Ekran görüntüsü: hassas ekranlarda (kurtarma kodu, PIN) engelleme (Android `FLAG_SECURE`, iOS uyarı).
- Pano: kurtarma kodu kopyalandıktan 60 sn sonra panodan temizlenir.
- Loglar: üretimde konsol logu yok; Sentry `beforeSend` ile tutar, mağaza, not, kişi adı maskelenir.
- Kod: üretim build'inde JS küçültme; hata ayıklama menüleri kapalı.
- İzinler: yalnızca kamera (fiş), bildirim, (opsiyonel) rehber (borçta kişi seçimi) — hepsi bağlamında istenir.

### 4.2 Sunucu (Vercel)
- Tüm uç noktalar: cihaz doğrulama belirteci + anonim kimlik zorunlu (web sayfaları hariç).
- Girdi doğrulama (zod), boyut sınırları, hız sınırı.
- İstek/yanıt gövdeleri loglanmaz; yalnızca metrik ([05 §9](05-ai-sistemi.md#9-gözlemlenebilirlik-içerik-yok)).
- Güvenlik başlıkları: HSTS, CSP (web sayfaları), `X-Robots-Tag: noindex` (borç linki sayfaları).
- RevenueCat webhook'u imza ile doğrulanır.

### 4.3 Üçüncü taraf hizmet ayarları
| Hizmet | Ayar |
|---|---|
| PostHog (AB bölgesi) | Otomatik yakalama kapalı; sadece tanımlı olaylar; IP saklama kapalı; kişi profili yok; oturum kaydı yok |
| Sentry | PII gönderimi kapalı; `beforeSend` maskeleme; ekran görüntüsü/oturum tekrarı kapalı |
| RevenueCat | Anonim App User ID; ek kullanıcı özelliği gönderilmez |
| AI sağlayıcı | Demo: Gemini ücretsiz (yalnızca test verisi). Üretim: veriyi eğitimde kullanmayan ücretli katman; mümkünse sıfır saklama ([05 §2](05-ai-sistemi.md#2-sağlayıcı-stratejisi)) |
| ML Kit | Cihaz üstü metin tanıma (veri Google'a gönderilmez) |

---

## 5. KVKK ve GDPR

### 5.1 Veri sorumlusu
**Taner'in D-U-N-S kayıtlı şirketi.** ⏳ Unvan, adres, MERSİS no, KEP adresi ve iletişim e-postası yayın öncesi Taner tarafından verilir; tüm yasal metinlerde ve mağaza satıcı bilgisinde aynı kullanılır.

### 5.2 İşleme amaçları ve hukuki sebepler

| İşleme | Veri | Amaç | Hukuki sebep (KVKK md. 5) |
|---|---|---|---|
| AI özellikleri | Anonim özet, kullanıcının yazdığı metin, fiş metni | Kayıt ayrıştırma, içgörü, sohbet | **Açık rıza** (onboarding'de ayrı, ön işaretsiz onay; geri alınabilir) |
| Fiyat güncelleme | Varlık kodları | Varlık değerini gösterme | Sözleşmenin ifası |
| Abonelik | Anonim ID, satın alma kaydı | Premium hizmeti sunma | Sözleşmenin ifası |
| Kota ve kötüye kullanım önleme | Anonim kurulum kimliği, cihaz doğrulama | Hizmet güvenliği | Meşru menfaat |
| Anonim analitik | Olaylar (tutar/içerik yok) | Ürün geliştirme | Meşru menfaat — varsayılan açık, Ayarlar'dan kapatılabilir ⚠️ (§5.6) |
| Çökme raporu | Teknik hata verisi (maskeli) | Hata giderme | Meşru menfaat — kapatılabilir |
| Borç linki | Kişi adı, tutar, vade | Kullanıcının hatırlatma paylaşımı | Kullanıcının talebi / açık rıza (paylaşım anında) |
| Destek | E-posta, mesaj içeriği | Talep yanıtlama | Sözleşmenin ifası / meşru menfaat |

### 5.3 Rıza akışı
- **ONB-03:** "Verin telefonunda kalır" açıklaması + KVKK aydınlatma linki + **ayrı** AI açık rıza onay kutusu (ön işaretsiz). Rıza verilmezse uygulama AI'sız tam çalışır.
- Aynı ekranda: "Uygulamayı geliştirmek için anonim kullanım ve hata verisi toplanır — Ayarlar'dan kapatabilirsin."
- **SET-07:** AI rızasını geri alma, analitik ve hata raporlarını kapatma, örnek AI isteğini görüntüleme.
- Rıza ve geri alma tarihi cihazda saklanır (`profile.ai_consent_at`).

### 5.4 Yurt dışına aktarım
Hizmet sağlayıcılar (AI sağlayıcı, Vercel, Upstash, PostHog, Sentry, RevenueCat) Türkiye dışındadır.
- **Birinci savunma: anonimleştirme.** AI özetleri ve analitik olayları kimlik içermez; kişisel veri niteliği taşımayan veri için aktarım hükümleri uygulanmaz. Serbest metin (kayıt cümlesi) istisnai olarak kişi adı içerebilir — bu nedenle AI işlemesi **açık rızaya** bağlanmıştır.
- **Sürekli aktarımlar** (analitik, çökme, abonelik): KVKK md. 9 kapsamında uygun güvence (Kurul'un standart sözleşmesi ve gerekli bildirimler) — ⚠️ şablon uyarlaması sırasında güncel mevzuatla doğrulanacak.
- Mümkün olan her hizmette **AB bölgesi** seçilir.

### 5.5 Kullanıcı hakları (KVKK md. 11 / GDPR)
| Hak | Nasıl karşılanır |
|---|---|
| Bilgi talebi, erişim | Tüm veri zaten kullanıcının telefonunda; CSV dışa aktarma (SET-08) |
| Düzeltme | Uygulama içinden düzenleme |
| Silme | "Tüm verileri sil" (SET-09) + borç linklerinin sunucudan silinmesi; anonim analitik verisi için destek talebi |
| İtiraz, rıza geri alma | SET-07 anahtarları |
| Başvuru | destek@`<alan adı>` · KEP ⏳ — 30 gün içinde yanıt |

### 5.6 Açık kontrol maddeleri ⚠️
- [ ] Anonim analitiğin "varsayılan açık" kurgusunun KVKK/GDPR açısından uygunluğu (meşru menfaat dengesi) — şablon uyarlamasında doğrulanacak; gerekirse ONB-03'te opt-in'e çevrilir.
- [ ] Yurt dışı aktarım mekanizması (standart sözleşme ve bildirim yükümlülükleri).
- [ ] **VERBİS:** Çalışan sayısı ve bilanço eşiklerine göre muafiyet durumu kontrol edilir; finansal veri özel nitelikli kişisel veri değildir.
- [ ] Pazarlama iletisi gönderilmeyecek (İYS gerekmez); ileride gerekirse ayrı onay.

---

## 6. Yasal metinler

**Hazırlama yöntemi:** İnternetteki güvenilir kaynaklardan (KVKK Kurumu rehberleri ve yaygın kullanılan Türkçe aydınlatma/gizlilik şablonları, mağaza standart koşulları) şablon alınır; **cihaz öncelikli mimariye** ve bu dokümandaki veri envanterine göre uyarlanır. Kullanılan şablon kaynakları metnin iç notuna yazılır. Avukat kontrolü önerilir (zorunlu değil).

| Metin | İçerik özeti | Yayın yeri |
|---|---|---|
| **Gizlilik Politikası** | §1 yaklaşım, §2 envanter, üçüncü taraflar, saklama, haklar, iletişim | `finage.<alan>/gizlilik` · uygulama SET-10 · mağaza sayfaları |
| **KVKK Aydınlatma Metni** | Veri sorumlusu, amaçlar, hukuki sebepler, aktarım, toplama yöntemi, md. 11 hakları | `/kvkk` · ONB-03 · SET-10 |
| **Açık Rıza Metni (AI)** | AI işlemesinin kapsamı, gönderilen veri, yurt dışı işleme, geri alma | ONB-03 (onay kutusu) · SET-07 |
| **Kullanım Koşulları** | Hizmet tanımı, **yatırım danışmanlığı değildir** maddesi, sorumluluk sınırı, AI çıktılarının niteliği, fikri mülkiyet | `/kosullar` · SET-10 |
| **Abonelik Koşulları** | Fiyatlar, deneme, otomatik yenileme, iptal (mağaza ayarları), iade (mağaza politikası) | `/abonelik` · PAY-01 linki |
| **Çerez Politikası** | Web sitesi (çerez kullanılmazsa kısa beyan) | `/cerezler` |
| **Veri Silme Sayfası** | Uygulamada silme adımları; sunucuda kalan veri olmadığı açıklaması; borç linki silme | `/veri-silme` (Google Play zorunlu URL) |
| **Destek** | SSS + iletişim | `/destek` (mağaza zorunlu URL) |

**Uygulama içi sorumluluk reddi** (Koç ekranı alt bilgisi, Sor ve Alsam mı? sonuç ekranları):
> "Finage yatırım danışmanlığı değildir. Öneriler genel bilgilendirme amaçlıdır; kararların sorumluluğu sana aittir."

---

## 7. Mağaza gizlilik beyanları (taslak)

### 7.1 App Store — App Privacy
| Veri türü | Toplanıyor mu? | Kimliğe bağlı mı? | Takip | Amaç |
|---|---|---|---|---|
| Finansal bilgi | **Hayır** — cihazda işlenir; AI isteği gerçek zamanlı işlenip saklanmaz | — | — | — |
| Kullanıcı içeriği (borç linki) | Evet (kullanıcı paylaşınca) | Hayır | Hayır | Uygulama işlevi |
| Satın alımlar | Evet | Hayır | Hayır | Uygulama işlevi |
| Kullanım verisi (ürün etkileşimi) | Evet | Hayır | Hayır | Analitik |
| Tanılama (çökme, performans) | Evet | Hayır | Hayır | Uygulama işlevi |
| Tanımlayıcılar | Hayır (anonim kurulum kimliği kullanıcıya/cihaza bağlanmaz) ⚠️ doğrulanacak | | | |

**Takip (tracking): Hayır** → App Tracking Transparency istemi gerekmez.

### 7.2 Google Play — Data Safety
| Alan | Beyan |
|---|---|
| Toplanan veri | Uygulama etkileşimleri (analitik), çökme günlükleri, satın alma geçmişi, kullanıcının paylaştığı borç bilgisi |
| Paylaşılan veri | Yok (hizmet sağlayıcılar "paylaşım" sayılmaz) |
| Geçici işlenen veri | AI özeti, varlık kodları (gerçek zamanlı, saklanmaz) |
| Aktarımda şifreleme | Evet |
| Silme talebi | Evet — uygulama içi + `/veri-silme` |
| Finansal özellikler beyanı | Kişisel finans yönetimi; kredi, ödeme, yatırım işlemi yok |

---

## 8. Yayın öncesi güvenlik kontrol listesi (MASVS tabanlı)

| Alan | Kontrol |
|---|---|
| **Depolama** | [ ] DB şifreli (dosya düz metin değil) · [ ] Anahtar yalnızca secure store'da · [ ] Loglarda hassas veri yok · [ ] Geçici fiş dosyaları siliniyor |
| **Kriptografi** | [ ] Yedek AES-256-GCM, rastgele IV · [ ] Kurtarma kodu Argon2id · [ ] Kendi kripto algoritması yok |
| **Kimlik/kilit** | [ ] Uygulama kilidi atlatılamıyor (derin link, arka plandan dönüş) · [ ] PIN deneme sınırı |
| **Ağ** | [ ] Yalnızca HTTPS · [ ] Cleartext kapalı · [ ] Sunucu sertifikası doğrulanıyor |
| **Platform** | [ ] Derin linkler doğrulanıyor · [ ] Hassas ekranlarda ekran görüntüsü koruması · [ ] Gereksiz izin yok |
| **Kod** | [ ] Bağımlılık taraması temiz · [ ] İstemcide gizli anahtar yok · [ ] Hata ayıklama kapalı |
| **Dayanıklılık** | [ ] Cihaz doğrulama zorunlu · [ ] Root/jailbreak uyarısı |
| **Gizlilik** | [ ] AI isteklerinde yalnızca §2'de izin verilen alanlar (otomatik test) · [ ] Analitik olaylarında tutar/içerik yok (otomatik test) · [ ] Ayarlar'dan kapatma çalışıyor |
| **Sunucu** | [ ] Gövde loglama kapalı · [ ] Hız sınırı ve kota testleri · [ ] Webhook imza doğrulaması · [ ] Borç linki kimliği tahmin edilemez |
