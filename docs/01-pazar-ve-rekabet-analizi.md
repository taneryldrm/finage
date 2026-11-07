# 01 — Pazar ve Rekabet Analizi

| | |
|---|---|
| **Doküman** | 01 — Pazar ve Rekabet Analizi |
| **Faz** | 0 — Keşif (masa başı araştırma) |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Son güncelleme** | 2026-11-07 |

---

## Yönetici özeti

1. **Türkiye'de AI destekli bir kişisel finans koçu yok.** Yerli uygulamalar (Gelirim, GiderimVar, Cep Bütçem) iyi birer *kayıt defteri*; hiçbiri veriyi yorumlayıp tasarruf önerisi üretmiyor.
2. **Global AI uygulamaları Türkiye'ye hizmet vermiyor.** Cleo, Copilot ve Monarch ABD/İngiltere banka bağlantılarına dayanıyor; Türkçe, TL, taksit, altın ve enflasyon bağlamını bilmiyorlar.
3. **Kimse "AI + gizlilik" kombinasyonunu sunmuyor.** AI uygulamaları tüm finansal veriyi bulutta topluyor; gizlilik odaklı yerli uygulamalarda ise AI yok. Finage bu kesişimde konumlanıyor: **"AI koçun var, verin sende."**
4. **Gelirim, Türk kullanıcısının ne istediğini kanıtlıyor:** sade ve reklamsız arayüz, hesapsız kullanım, varlık (altın, döviz, fon) ve borç takibi. Finage bu temeli **standart özellik** olarak alır, farkını AI katmanıyla yaratır.
5. **Fiyat alanı uygun:** Gelirim Pro aylık 149,99 ₺; global AI uygulamaları 6–15 $/ay. Finage'ın aylık 99,99 ₺ / yıllık 799,99 ₺ fiyatı, daha fazla değer sunarken daha düşük giriş fiyatı demek — kullanıcı sayısı hedefimizle uyumlu.

---

## 1. Yöntem ve sınırlar

- **Yöntem:** Masa başı araştırma — resmi web siteleri, App Store sayfaları, üçüncü taraf incelemeler ve fiyat takip siteleri (Kasım 2026).
- **Rakip seti (odaklı):** 1 referans ürün + 2 yerli + 3 global AI uygulaması.
- **Sınırlar:**
  - Kullanıcı görüşmesi yapılmadı; kullanıcı ihtiyaçlarına dair çıkarımlar mağaza yorumları ve rakip konumlandırmalarına dayanır (bkz. [00 §7 Varsayımlar](00-proje-sarti.md#7-varsayımlar)).
  - Global uygulamaların fiyatları kaynaklara göre küçük farklılıklar gösteriyor; resmi sayfa ile doğrulanmalı.
  - İndirme sayıları çoğu uygulama için kamuya açık değil.

---

## 2. Pazar bağlamı: Türkiye

Türk kullanıcısının finansal davranışını globalden ayıran ve ürün kararlarını doğrudan etkileyen özellikler:

| Bağlam | Ürüne etkisi |
|---|---|
| **Yüksek ve kalıcı enflasyon** | "Geçen aydan fazla harcadım" bilgisi yanıltıcı; fiyat artışı ile tüketim artışını ayırmak gerekir → *Enflasyon lensi* |
| **Yaygın kredi kartı ve taksit kullanımı** | Taksitli harcamaların gelecek aylara yükü görünmüyor → taksit planlaması ve ay sonu tahmini |
| **Birikimin altın ve dövizde tutulması** | Net varlık TL'den ibaret değil → altın (gram, çeyrek), döviz, fon takibi zorunlu |
| **Sık abonelik zamları** | Dijital servis fiyatları yılda birkaç kez artıyor → zam tespiti değerli |
| **Açık bankacılık henüz tüketici uygulamalarına yaygın değil** | Otomatik banka verisi yok → kayıt sürtünmesini AI ile (doğal dil, fiş) azaltmak kritik |
| **Gizlilik hassasiyeti ve KVKK** | Finansal verinin bir sunucuda toplanması güven bariyeri → cihaz öncelikli mimari avantaj |
| **Banka uygulamalarının güçlü olması** | Kullanıcılar kendi bankasının harcama analizini görüyor ama bankalar arası tek görünüm yok → bankadan bağımsız tek görünüm |

---

## 3. Rakip haritası

| Segment | Uygulamalar | Özü |
|---|---|---|
| **A. Yerli sade takip** | Gelirim, GiderimVar | Manuel kayıt, kategori, rapor. Reklamsız / ücretsiz. AI yok. |
| **B. Banka destekli** | Cep Bütçem (Akbank) | Bankanın sunduğu basit bütçe aracı. Ücretsiz, temel. |
| **C. Global AI-öncelikli** | Cleo, Copilot Money, Monarch Money | Banka bağlantılı, AI kategorizasyon ve sohbet asistanı. Türkiye'de kullanılamaz. |

---

## 4. Rakip profilleri

### 4.1 Gelirim — *Referans ürün* ⭐

| | |
|---|---|
| **Konumlandırma** | "Gelir, gider, borç ve yatırımlar tek yerde." Reklamsız, hesapsız, banka bağlantısız. |
| **Geliştirici** | Bağımsız, Türkiye (tek geliştirici). Expo + React Native. |
| **Platform / dil** | iOS (16.4+), Android · Türkçe, İngilizce |
| **Modüller** | Nakit Akışı (ay sonu tahmini, tekrarlayanlar, hatırlatmalar) · Varlıklar (nakit, yatırım, net varlık) · Borçlar (borç/alacak) · Limitler (grup/etiket bazlı aylık harcama limiti) · Hedefler |
| **Öne çıkanlar** | Çoklu para birimi; altın, gümüş, platin, paladyum; TEFAS fonları; kripto; portföy kâr/zarar (gün, hafta, ay); paylaşılabilir borç linki ve PDF borç dökümü; ay başlangıç günü; tatil günleri ekranı; sürükle-bırak sıralama; haptic ayarı |
| **Gizlilik** | Hesapsız kullanım; veri cihazda şifreleniyor; isteğe bağlı uçtan uca şifreli senkron (Jazz); kişisel anahtar + iCloud yedeği |
| **AI** | ✗ Yok |
| **Fiyat** | Ücretsiz: nakit akışı, borç/alacak, tekrarlayanlar. **Pro:** haftalık 49,99 ₺ · aylık 149,99 ₺ · yıllık 1.249,99 ₺ (varlıklar, limitler, hedefler). Deneme süresi bulunamadı. |
| **Mağaza** | App Store TR: 4,7 ★ (111 değerlendirme) |
| **Kullanıcı ne seviyor** | Temiz, sade arayüz; reklamsızlık; basitlik |
| **Kullanıcı ne istiyor** | Bütçe/limit (eklendi), altın-gümüş ve borç verme (eklendi) → kullanıcılar varlık takibini aktif olarak talep ediyor |

**Güçlü yönler:** Türk kullanıcısına uygun varlık seti; güçlü gizlilik hikâyesi; sade tasarım; düşük sürtünmeli başlangıç.
**Zayıf yönler:** Veriyi yorumlamıyor, öneri yok; kayıt tamamen manuel (fiş, doğal dil yok); tasarruf "aktif" değil, kullanıcıya bırakılmış; bütçe ve hedef ücretli.

**Finage için dersler**
- ✅ **Benimse:** Sade/reklamsız arayüz, modül ayrımı, hesapsız başlangıç, cihazda şifreleme, varlık ve borç kapsamı, ay sonu tahmini, ay başlangıç günü.
- 🔀 **Farklılaş:** Limitler ve hedefler **ücretsiz** (Gelirim'de ücretli); Premium'un değeri AI. Kayıt AI ile hızlı. Varlık ekranında AI yorumu (örn. "Altın birikimin bu yıl enflasyonun üstünde getiri sağladı" — tavsiye değil, olgu).
- ⚠️ **Dikkat:** Gelirim'in AI eklemesi olası bir hamle; farkımız AI'ın derinliği (koç, Alsam mı?, sızıntı avcısı) ve ürün deneyimi olmalı, tek bir AI özelliği değil.

### 4.2 GiderimVar

| | |
|---|---|
| **Konumlandırma** | Basit, kullanımı kolay gelir-gider takibi |
| **Platform** | iOS, Android |
| **Fiyat** | Ücretsiz (ücretli plan bilgisi bulunamadı) |
| **Özellikler** | Gelir/gider kaydı, kategoriler, ileriye dönük planlama |
| **AI** | ✗ |

**Ders:** Pazarın tabanı "ücretsiz ve basit". Finage'ın ücretsiz planı bu tabanın **üzerinde** olmalı ki kullanıcı geçiş yapsın.

### 4.3 Cep Bütçem (Akbank)

| | |
|---|---|
| **Konumlandırma** | Bankanın sunduğu kişisel bütçe aracı |
| **Platform** | iOS, Android |
| **Fiyat** | Ücretsiz |
| **Özellikler** | Aylık gelir, gider ve nakit durumu; gün ve kategori bazlı giriş; geçmiş bütçe verisi; şube/ATM bulucu |
| **AI** | ✗ |

**Ders:** Bankalar bu alanı "yan ürün" olarak görüyor; ürün derinliği düşük. Banka uygulamalarının asıl rekabeti kendi içlerindeki harcama analizleri — ama bunlar **tek bankayla sınırlı**. Finage'ın "tüm bankaların, nakdin ve varlıkların tek görünümü" mesajı bu boşluğu hedefler.

### 4.4 Cleo — *AI kişiliği*

| | |
|---|---|
| **Pazar** | ABD (banka bağlantılı) |
| **Konumlandırma** | Sohbet temelli AI para asistanı; genç kitle; esprili/iğneleyici kişilik ("roast" ve "hype" modları) |
| **Özellikler** | Kişisel bütçe, harcama içgörüleri, otomatik birikim, faizsiz nakit avans (250 $'a kadar), kredi notu oluşturma kartı, borç planı (Debt Reset), 2026'da eklenen *Autopilot* |
| **Fiyat** | Ücretsiz · Plus 5,99 $/ay · Pro 8,99 $/ay · Builder 14,99 $/ay |
| **İş modeli** | Abonelik + finansal ürünler (avans, kart) |

**Ders:** AI'a **kişilik** vermek etkileşimi ve paylaşılabilirliği ciddi artırıyor; sohbet arayüzü ana deneyim olabiliyor. Ancak Cleo'nun geliri kısmen kredi ürünlerinden geliyor — Finage bu yolu **izlemez** (ürün ilkesi: borçlanmayı teşvik etme).
**Benimse:** Sıcak, kişilikli AI tonu (Türkçe'ye uyarlanmış, yargılamayan); paylaşılabilir içgörü kartları. **Kaçın:** Kredi/avans ürünleri.

### 4.5 Copilot Money — *AI + premium tasarım*

| | |
|---|---|
| **Pazar** | ABD; Apple ekosistemi odaklı |
| **Konumlandırma** | Premium, tasarım odaklı kişisel finans; "öğrenen" AI |
| **Özellikler** | *Copilot Intelligence* — kullanıcı düzeltmelerinden öğrenen otomatik kategorizasyon; *Money Assistant* — sohbet asistanı; bütçe, yatırım, abonelik takibi |
| **Fiyat** | 13 $/ay veya 95 $/yıl · 1 ay ücretsiz deneme · kalıcı ücretsiz plan yok |

**Ders:** Kategorizasyonun kullanıcıdan **öğrenmesi** en çok övülen AI özelliği — çünkü kullanıcı düzeltme yapmaktan kurtuluyor. Tasarım kalitesi premium fiyatı taşıyabiliyor. Eleştiri: AI farkındalık sağlıyor ama "disiplin" sağlamıyor.
**Benimse:** Düzeltmelerden öğrenen kategorizasyon (kullanıcıya özel kurallar, cihazda). **Farklılaş:** Finage'ın AI'ı farkındalıkta kalmaz; **aksiyona** dönüştürür (bütçe koy, hatırlat, Alsam mı?, kazanılan tasarruf sayacı).

### 4.6 Monarch Money — *Bütünsel finans + AI asistan*

| | |
|---|---|
| **Pazar** | ABD |
| **Konumlandırma** | Hane/çift odaklı bütünsel finans planlama |
| **Özellikler** | Kendi verisi üzerinde doğal dille soru-cevap yapan AI asistan; Goals 3.0; fiş tarama; net varlık; nakit akışı; Plus'ta tahminleme ve yatırım analizi |
| **Fiyat** | Core ≈ 14,99 $/ay veya 99,99 $/yıl · Plus ≈ 199 $/yıl · ücretsiz plan yok |

**Ders:** AI asistan, fiş tarama ve hedefler 2026 itibarıyla **temel paketin parçası** oldu — yani global pazarda bunlar artık farklılaştırıcı değil, beklenti. Türkiye'de ise hiç yok: Finage için **zamanlama avantajı**.
**Benimse:** "Kendi verine soru sor" deneyimi; net varlık + nakit akışı birlikteliği.

---

## 5. Özellik karşılaştırma matrisi

✓ var · ◐ kısmi/sınırlı · ✗ yok · 🌐 Türkiye'de kullanılamaz

| Özellik | Gelirim | GiderimVar | Cep Bütçem | Cleo 🌐 | Copilot 🌐 | Monarch 🌐 | **Finage (MVP)** |
|---|---|---|---|---|---|---|---|
| Türkçe / TL | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | **✓** |
| Hesapsız kullanım | ✓ | ◐ | ✗ | ✗ | ✗ | ✗ | **✓** |
| Veri cihazda / şifreli | ✓ | ◐ | ✗ | ✗ | ✗ | ✗ | **✓** |
| Reklamsız | ✓ | ? | ✓ | ✓ | ✓ | ✓ | **✓** |
| Manuel kayıt | ✓ | ✓ | ✓ | ◐ | ✓ | ✓ | **✓** |
| Doğal dille kayıt | ✗ | ✗ | ✗ | ◐ | ✗ | ✗ | **✓** |
| Fiş tarama | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | **✓** |
| Banka bağlantısı | ✗ | ✗ | ◐ | ✓ | ✓ | ✓ | ✗ (v2) |
| Öğrenen kategorizasyon | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | **✓** |
| Tekrarlayan / hatırlatma | ✓ | ◐ | ✗ | ✓ | ✓ | ✓ | **✓** |
| Ay sonu tahmini | ✓ | ✗ | ✗ | ◐ | ✓ | ✓ | **✓** |
| Bütçe / limit | ✓ (Pro) | ◐ | ✓ | ✓ | ✓ | ✓ | **✓ (ücretsiz)** |
| Tasarruf hedefleri | ✓ (Pro) | ✗ | ✗ | ✓ | ✓ | ✓ | **✓ (ücretsiz)** |
| Döviz / altın / fon / kripto | ✓ (Pro) | ✗ | ✗ | ✗ | ◐ | ◐ | **✓** |
| Borç / alacak | ✓ | ✗ | ✗ | ◐ | ✗ | ✗ | **✓** |
| Taksit planlaması | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | **✓** |
| Abonelik tespiti | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | **✓** |
| Zam tespiti | ✗ | ✗ | ✗ | ✗ | ◐ | ◐ | **✓** |
| AI içgörü / koç | ✗ | ✗ | ✗ | ✓ | ◐ | ◐ | **✓** |
| AI sohbet (kendi verin) | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | **✓** |
| Satın alma öncesi analiz | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | **✓ Alsam mı?** |
| Enflasyon lensi | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | **✓** |

**Okuma:** Finage'ın tek başına sahip olduğu üç özellik — *Alsam mı?*, *Enflasyon lensi*, *Taksit planlaması* — Türkiye'ye özgü bağlamdan doğuyor. Kalan AI özellikleri globalde kanıtlanmış ama Türkiye'de boş.

---

## 6. Fiyat karşılaştırması

| Uygulama | Ücretsiz plan | Aylık | Yıllık | Deneme |
|---|---|---|---|---|
| Gelirim Pro | ✓ (nakit akışı, borç) | 149,99 ₺ (haftalık 49,99 ₺) | 1.249,99 ₺ | — |
| GiderimVar | ✓ (tamamı) | — | — | — |
| Cep Bütçem | ✓ (tamamı) | — | — | — |
| Cleo | ✓ | 5,99–14,99 $ | — | — |
| Copilot Money | ✗ | 13 $ | 95 $ | 1 ay |
| Monarch Core | ✗ | ~14,99 $ | 99,99 $ | ✓ |
| **Finage Premium** | **✓ (cömert)** | **99,99 ₺** | **799,99 ₺** | **7 gün** |

**Çıkarım:** Finage, Türkiye'deki tek ücretli rakibin (Gelirim) yaklaşık **%33 altında**, üstelik AI ile daha fazla değer sunuyor. Limit ve hedeflerin ücretsiz olması Gelirim'in ücretsiz planından daha güçlü bir giriş kapısı yaratır. Ayrıntılı paket kurgusu: [11-is-modeli.md](11-is-modeli.md).

---

## 7. Boşluk analizi (white space)

| # | Boşluk | Kanıt | Finage cevabı |
|---|---|---|---|
| B1 | Türkçe AI finans koçu yok | Yerli rakiplerin hiçbirinde AI yok; global AI uygulamaları Türkiye'de yok | AI Koç, haftalık özet, Finage'a Sor |
| B2 | AI + gizlilik birlikte yok | AI uygulamaları veriyi bulutta topluyor; gizli olanlarda AI yok | Cihaz öncelikli mimari; AI'a sadece anonim özet |
| B3 | Kayıt sürtünmesi çözülmemiş | Banka bağlantısı yok, yerli uygulamalarda kayıt tamamen manuel | Doğal dil + fiş + öğrenen kategorizasyon |
| B4 | Türkiye'ye özgü finansal davranış modellenmiyor | Taksit, enflasyon, zam bağlamı hiçbir rakipte yok | Taksit planlaması, enflasyon lensi, zam tespiti |
| B5 | Tasarruf pasif bırakılıyor | Rakipler raporluyor, aksiyon önermiyor | Aksiyonlu içgörüler, Alsam mı?, kazanılan tasarruf sayacı |
| B6 | Bütçe/hedef ücretli duvarın arkasında | Gelirim'de Pro | Ücretsiz planda limit ve hedef |

---

## 8. Konumlandırma

### 8.1 Konumlandırma haritası

```
                     AI derinliği yüksek
                            ▲
                            │
        Cleo ●  Monarch ●   │          ★ FINAGE
             Copilot ●      │
   (bulut, banka bağlantılı,│  (cihazda, Türkçe,
    Türkiye'de yok)         │   Türkiye bağlamı)
                            │
 Veri bulutta ◄─────────────┼─────────────► Veri kullanıcıda
                            │
          Cep Bütçem ●      │      ● Gelirim
                            │   ● GiderimVar
                            │
                            ▼
                     AI derinliği düşük
```

### 8.2 Konumlandırma ifadesi

> **Paranın nereye gittiğini merak eden ve daha fazla biriktirmek isteyen Türkiye'deki bireyler için Finage**, harcamaları saniyeler içinde kaydettiren ve onları kişisel tasarruf önerilerine dönüştüren **yapay zeka destekli finans koçudur**.
> **Gelirim gibi sade takip uygulamalarından farklı olarak** Finage yalnızca kayıt tutmaz; sızıntıları yakalar, satın alma kararlarına eşlik eder ve hedeflerine giden yolu çizer.
> **Global AI uygulamalarından farklı olarak** Türkçe düşünür, enflasyonu, taksiti ve altını bilir — ve **verin telefonunda kalır.**

### 8.3 Ana mesaj adayları
1. "AI koçun var, verin sende."
2. "Paranı takip etme, büyüt."
3. **"Harcamalarını yaz, Finage biriktirsin."** ✅ *Seçildi (bkz. 02)*

> Nihai mesaj ve slogan [02-urun-vizyonu-ve-strateji.md](02-urun-vizyonu-ve-strateji.md)'de belirlenecek.

---

## 9. Stratejik çıkarımlar

### 9.1 Masa bahisleri (olmazsa olmaz — rakiplerde var)
Sade ve reklamsız arayüz · hesapsız başlangıç · cihazda şifreleme · çoklu para birimi · altın/fon/kripto · borç/alacak · tekrarlayan işlemler ve hatırlatmalar · ay sonu tahmini · açık/koyu tema · ay başlangıç günü.

### 9.2 Farklılaştırıcılar (rekabet avantajı)
1. **AI Koç** — aksiyonlu içgörüler ve haftalık özet
2. **Zahmetsiz kayıt** — doğal dil + fiş + öğrenen kategorizasyon
3. **Alsam mı?** — pazarda eşi yok
4. **Türkiye lensi** — enflasyon, taksit, zam tespiti
5. **Gizlilik + AI** — anonim özet mimarisi

### 9.3 Kaçınılacaklar
- Kredi, avans veya borçlanma ürünleri (Cleo modeli)
- Reklam (hiçbir planda)
- Ücretsiz planı işlevsiz bırakmak (kullanıcı sayısı hedefiyle çelişir)
- "Sassy/roast" ton: Türk kullanıcısında para konusu hassas; ton **sıcak ve yargılamayan** olmalı (opsiyonel "eğlenceli mod" v1.1'de değerlendirilebilir)

### 9.4 Rakip tepki riskleri

| Senaryo | Olasılık | Finage'ın korunma alanı |
|---|---|---|
| Gelirim AI özellikleri ekler | Orta | AI'ın derinliği ve bütünlüğü (koç + Alsam mı? + sızıntı), ürün hızı, Türkçe AI kalitesi |
| Bankalar AI asistanlarını harcama analizine genişletir | Yüksek | Banka bağımsız tek görünüm; nakit, altın ve tüm bankalar bir arada |
| Global AI uygulamaları Türkiye'ye gelir | Düşük | Yerel bağlam, TL fiyat, gizlilik, açık bankacılık olmadan çalışabilme |

---

## 10. Açık sorular ve doğrulanacak veriler
- [ ] Gelirim'in Google Play puanı ve indirme sayısı (Play sayfası okunamadı)
- [ ] Gelirim mağaza sayfasında "bağladığın hesaplar" ifadesi — banka bağlantısı ekleniyor mu?
- [ ] Türkiye'de banka uygulamalarındaki AI asistanlarının (harcama analizi kapsamı) güncel durumu
- [ ] Mağazalarda "bütçe", "gider takibi", "tasarruf" anahtar kelimelerinde ilk 10 uygulama (ASO analizi — [12-yayin-ve-lansman.md](12-yayin-ve-lansman.md))

---

## Kaynaklar
- Gelirim — [gelir.im](https://gelir.im/), [App Store](https://apps.apple.com/tr/app/gelirim/id6747617318?l=tr)
- GiderimVar — [App Store](https://apps.apple.com/tr/app/giderimvar-gelir-gider-takip/id977979268?l=tr), [Tamindir](https://www.tamindir.com/indir/giderimvar/)
- Cep Bütçem — [App Store](https://apps.apple.com/us/app/-/id426028958), [Tamindir](https://www.tamindir.com/indir/cep-butcem/)
- Cleo — [The Penny Hoarder incelemesi](https://www.thepennyhoarder.com/?p=217387), [Fincomparelab fiyat analizi](https://www.fincomparelab.com/?p=909)
- Copilot Money — [Resmi SSS](https://www.copilot.money/faq), [Fiyat 2026](https://getfinny.app/blog/copilot-money-pricing-2026), [AI incelemesi](https://personal-finance-tools.pages.dev/blog/copilot-money-ai-review-2026)
- Monarch Money — [The Penny Hoarder incelemesi](https://www.thepennyhoarder.com/budgeting/monarch-money-review/), [Monarch Plus incelemesi](https://personal-finance-tools.pages.dev/reviews/monarch-plus-review-299-per-year-worth-it-2026/), [CostBench fiyat değişikliği](https://costbench.com/changelog/monarch-money-price-increase-2026-05/)
