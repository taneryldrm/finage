# 11 — İş Modeli ve Fiyatlandırma

| | |
|---|---|
| **Doküman** | 11 — İş Modeli ve Fiyatlandırma |
| **Faz** | 1 — Tanımlama |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [01 Rekabet](01-pazar-ve-rekabet-analizi.md) · [03 PRD M17](03-PRD.md#m17--premium-pay) · [05 AI §2.3](05-ai-sistemi.md#23-üretim-maliyet-tahmini-claude-haiku-55-1m-token-başına-girdi-010---çıktı-050-) |

---

## 1. Model

**Freemium + abonelik.** Takibin tamamı (kayıt, cüzdan, varlık, borç, limit, hedef) **ücretsiz ve sınırsız**; Premium'un değeri **AI ile tasarruf**. Hiçbir planda reklam yok, veri satışı yok.

Neden: Kullanıcı sayısı hedefi (90 günde 10.000 indirme) geniş bir ücretsiz tabana dayanır; ücretsiz planı Gelirim'in ücretsiz planından güçlü kılmak (limit ve hedef ücretsiz) geçiş sebebi yaratır. Sıkı AI kotası ise AI'ın değerini tattırıp Premium isteği oluşturur.

---

## 2. Planlar ve fiyatlar

| Plan | Fiyat (TR, KDV dahil) | Deneme | Not |
|---|---|---|---|
| **Yıllık** | **799,99 ₺** (ayda 66,67 ₺) | **7 gün ücretsiz** | Varsayılan seçili plan; "%33 tasarruf" |
| **Aylık** | **99,99 ₺** | Yok | |
| Lansman teklifi | Yıllık **399,99 ₺** (%50) | 7 gün | Yayından itibaren **30 gün**; mağaza tanıtım teklifi (introductory offer), ilk yıl için geçerli, sonra 799,99 ₺ |

- Ek plan yok (haftalık, ömür boyu yok).
- Ürün kimlikleri: `finage_premium_yearly`, `finage_premium_monthly` · abonelik grubu: **Finage Premium** · RevenueCat entitlement: `premium`, offering: `default` (+ `launch` lansman dönemi için).
- Deneme yalnızca daha önce deneme kullanmamış hesaplarda (mağaza kuralı).

---

## 3. Ücretsiz / Premium

| Alan | Ücretsiz | Premium |
|---|---|---|
| Manuel kayıt, cüzdanlar, kategoriler, taksit, tekrarlayanlar | Sınırsız | Sınırsız |
| Varlıklar (döviz, altın, fon, hisse, kripto) ve net varlık | Sınırsız | Sınırsız |
| Borç / alacak ve paylaşım linki | Sınırsız | Sınırsız |
| Limitler ve hedefler | Sınırsız | Sınırsız + **AI limit önerisi** + **AI hedef planı** |
| **Doğal dil kaydı** | **15 / ay** | Sınırsız* |
| **Fiş tarama** | **3 / ay** | Sınırsız* |
| **Finage'a Sor** | **3 soru / ay** | Sınırsız* |
| **Alsam mı?** | **1 / ay** | Sınırsız* |
| Haftalık özet | 1 kart | Tam (3–5 kart) |
| İçgörüler | Temel: anomali, hız, pozitif | Tümü: + zam, enflasyon lensi, küçük ama sık, taksit yükü, hedef |
| Abonelik avcısı | Tespit + liste | + zam uyarıları ve yenileme/deneme hatırlatmaları |
| Raporlar | Aylık özet + kategori dağılımı | Tümü: trend, karşılaştırma + enflasyon lensi, kategori detayı, taksit takvimi |
| Yedekleme, CSV dışa aktarma, Son silinenler | ✓ | ✓ |

\* **Adil kullanım (Premium, aylık):** doğal dil 1.000 · fiş 300 · Sor 300 · Alsam mı? 100. Aşımda nazik bilgi + ertesi gün yenilenen günlük hak.

**Kota kuralları**
- Kotalar takvim ayının 1'inde yenilenir (ay başlangıç gününden bağımsız, sunucu sayacıyla tutarlılık için).
- Yerel ayrıştırıcının AI'sız çözdüğü kayıtlar kotadan **düşmez** — "migros 450" gibi basit kayıtlar ücretsiz ve sınırsızdır.
- Kota durumu ADD-01'de ve Ayarlar'da görünür; dolunca PAY-02.

---

## 4. Paywall

| # | Gösterim noktası | Varyant |
|---|---|---|
| 1 | Onboarding sonu (ONB-10) | Deneme teklifi, kapatılabilir |
| 2 | AI kotası dolunca (PAY-02) | "Bu ayki 15 AI kaydını kullandın" |
| 3 | Kilitli özelliğe dokunma | Başlık bağlama göre ("Tam haftalık özetini gör") |
| 4 | Haftalık özetin 1. kartından sonra | Kilitli kart → PAY-01 |
| 5 | Ayarlar > Premium | Standart |

**Kurallar:** Kapatma (X) her zaman görünür · fiyat, süre, otomatik yenileme ve iptal bilgisi açık · "Satın alımları geri yükle" · Koşullar ve Gizlilik linkleri · yanıltıcı geri sayım veya sahte indirim yok.

**Deneme/ücret açıklaması (App Review 3.1.2(c) reddi, 2026-11-21, build 1.0.0 (7)):** Apple, deneme bitince ödeme alınacağının yeterince açık olmadığı gerekçesiyle reddetti; ücret bilgisi ekranın altında 11 pt gri metindeydi. Kural artık şöyle:
- Satın alma düğmesinin **hemen üstünde**, ana metin renginde kalın bir satır: deneme süresi + deneme bitince alınacak tutar ("7 gün ücretsiz, sonra yıllık 799,99 ₺"; indirimli ilk dönem varsa "…sonra ilk yıl 399,99 ₺, ardından yıllık 799,99 ₺").
- Altında açıklama: denemenin bitiş tarihi, ödemenin Apple ID / Google Play hesabından otomatik alınacağı, iptal edilmedikçe otomatik yenileneceği, dönem bitiminden en az 24 saat önce mağaza ayarlarından iptal.
- Başlıklarda ve düğmede ücret bilgisi olmadan "ücretsiz dene, istediğin zaman iptal et" gibi ifadeler yok; mağaza ürününde olmayan bir indirim ("lansmana özel fiyat") başlıkta vaat edilmez.
- Tüm tutarlar ve süreler mağaza ürününden okunur (`describeTerms`, `apps/mobile/src/features/premium/paywall.tsx`).

**Deneyler (RevenueCat Experiments, lansman + 30 gün sonra):**
1. Paywall başlığı: tasarruf odaklı vs. AI odaklı
2. Onboarding paywall'u: göster vs. ilk haftalık özet sonrasına ertele
3. Kota: 15 vs. 25 doğal dil kaydı (dönüşüm ↔ tutunma)

---

## 5. Birim ekonomi

**Varsayımlar:** Mağaza fiyatına %20 KDV dahil · mağaza komisyonu %15 (Apple Small Business Program, Google Play abonelik) · 1 $ ≈ 45 ₺ ⚠️ (güncel kurla güncellenir) · AI üretimde Claude Haiku 5.5.

| Kalem | Yıllık plan | Aylık plan | Lansman yıllık |
|---|---|---|---|
| Fiyat (KDV dahil) | 799,99 ₺ | 99,99 ₺ | 399,99 ₺ |
| KDV hariç | 666,66 ₺ | 83,33 ₺ | 333,33 ₺ |
| Komisyon sonrası net | **566,66 ₺/yıl ≈ 47,2 ₺/ay** | **70,8 ₺/ay** | 283,33 ₺/yıl ≈ 23,6 ₺/ay |
| AI maliyeti (yoğun Premium) | ≈ 5,9 ₺/ay | ≈ 5,9 ₺/ay | ≈ 5,9 ₺/ay |
| **Brüt marj (AI sonrası)** | **≈ %87** | **≈ %92** | **≈ %75** |

| Ücretsiz kullanıcı | Maliyet |
|---|---|
| AI (sıkı kota, tamamı kullanılsa) | ≈ 0,013 $ ≈ 0,6 ₺/ay |
| 10.000 ücretsiz kullanıcı | ≈ 130 $/ay üst sınır (gerçekte kota kullanım oranıyla çok daha düşük) |

> Hedef: Premium başına AI maliyeti < net gelirin %15'i ✅ · Ücretsiz kullanıcı başına toplam maliyet < 1 ₺/ay ✅

---

## 6. Sabit maliyetler

| Kalem | Demo / geliştirme | Lansman sonrası |
|---|---|---|
| Apple Developer Program (Organization) | 99 $/yıl | 99 $/yıl |
| Google Play Console | 25 $ (tek sefer) | — |
| Alan adı | ~15–40 $/yıl | aynı |
| Vercel | Hobby — 0 $ | **Pro — 20 $/ay** (ticari kullanım) |
| Upstash Redis | Ücretsiz katman | ~0–10 $/ay |
| AI | Gemini ücretsiz — 0 $ | Kullanıma göre (~10.000 kullanıcıda ≈ 100–200 $/ay) |
| RevenueCat | 0 $ | 0 $ (aylık 2.500 $ izlenen gelire kadar) |
| Sentry, PostHog | Ücretsiz katman | Ücretsiz katman (aşılırsa ~26 $/ay) |
| Expo EAS | Ücretsiz katman | Gerekirse Production planı |
| E-posta (destek@) | Mevcut alan adı e-postası | aynı |
| **Toplam (aylık, yaklaşık)** | **≈ 0 $ + yıllık hesaplar** | **≈ 150–260 $/ay** |

---

## 7. 90 günlük gelir senaryosu

Hedef: 90. günde **150 ücretli abone** ([00 §2.3](00-proje-sarti.md#23-lansman-sonrası-ilk-90-gün--kullanıcı-hedefleri)).

| Varsayım | Değer |
|---|---|
| Abone karışımı | %70 yıllık (çoğu lansman teklifiyle), %30 aylık |
| Yıllık aboneler | 105 → ~80 lansman fiyatı, ~25 tam fiyat |
| Aylık aboneler | 45 |

| Gelir kalemi | Net (komisyon ve KDV sonrası) |
|---|---|
| Yıllık – lansman (80 × 283,33 ₺) | ≈ 22.700 ₺ (peşin) |
| Yıllık – tam (25 × 566,66 ₺) | ≈ 14.200 ₺ (peşin) |
| Aylık (45 × 70,8 ₺) | ≈ 3.200 ₺ / ay |
| **İlk 90 gün nakit (yaklaşık)** | **≈ 42.000–45.000 ₺** |
| Aylık tekrarlayan gelir eşdeğeri (MRR) | ≈ 6.300 ₺ |

**Sonuç:** 90 günde altyapı ve AI maliyetleri (≈ 450–780 $) karşılanır; kârlılık için asıl kaldıraç ücretsiz tabanın büyümesi ve dönüşüm oranı.

---

## 8. Fiyat politikası

- Fiyatlar **6 ayda bir** enflasyon ve maliyetlere göre gözden geçirilir.
- Mevcut aboneler için artış mağaza kurallarına göre bildirilir; uygulama içinde önceden duyurulur. İlk artışta mevcut aboneleri bir dönem korumak (grandfathering) değerlendirilir.
- Türkiye dışı mağaza fiyatları v2'de (İngilizce ile birlikte) belirlenir; o zamana kadar uygulama yalnızca Türkiye mağazasında yayında ([12](12-yayin-ve-lansman.md)).
- İade talepleri mağaza politikasına yönlendirilir.
