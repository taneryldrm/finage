# 03 — Ürün Gereksinimleri (PRD)

| | |
|---|---|
| **Doküman** | 03 — Ürün Gereksinimleri Dokümanı |
| **Faz** | 1 — Tanımlama |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [02 Vizyon](02-urun-vizyonu-ve-strateji.md) · [04 Ekranlar](04-ekranlar-ve-akislar.md) · [05 AI Sistemi](05-ai-sistemi.md) · [11 İş Modeli](11-is-modeli.md) |

---

## 1. Amaç

Bu doküman Finage **v1.0 (MVP)** sürümünün *ne* yapacağını tanımlar: modüller, kullanıcı hikâyeleri, iş kuralları, kabul kriterleri ve sınır durumları. *Nasıl* yapılacağı [05](05-ai-sistemi.md), [06](06-teknik-mimari.md) ve [07](07-veri-modeli.md)'de; *nasıl görüneceği* [04](04-ekranlar-ve-akislar.md) ve [08](08-tasarim-sistemi.md)'de anlatılır.

**Gereksinim kimlikleri:** `FR-<modül>-<no>` (örn. `FR-TRX-03`). Kod, test ve Yapılacaklar dokümanında bu kimlikler kullanılır.

---

## 2. Sürüm kapsamı

**Kapsam kararı: Tam kapsam.** 2 haftalık hedefte tüm farklılaştırıcılar dahil yayınlanır.

| # | Modül | Kod | MVP | Not |
|---|---|---|---|---|
| M01 | Onboarding ve uygulama kilidi | ONB | ✅ | Hesapsız, kısa + ilk kayıt |
| M02 | Cüzdanlar | WAL | ✅ | |
| M03 | İşlem kaydı (manuel, doğal dil, fiş) | TRX | ✅ | |
| M04 | Taksit ve tekrarlayan işlemler | REC | ✅ | |
| M05 | Kategoriler ve öğrenen kategorizasyon | CAT | ✅ | |
| M06 | Ana sayfa ve ay sonu tahmini | HOME | ✅ | |
| M07 | Limitler (bütçe) | LIM | ✅ | Ücretsiz |
| M08 | Hedefler | GOAL | ✅ | Ücretsiz |
| M09 | Varlıklar | AST | ✅ | Döviz, altın, TEFAS, hisse, kripto — gün sonu fiyat |
| M10 | Borç / alacak ve paylaşım linki | DEBT | ✅ | |
| M11 | AI Koç: içgörüler ve haftalık özet | COACH | ✅ | Enflasyon lensi dahil |
| M12 | Abonelik ve zam avcısı | SUB | ✅ | |
| M13 | Alsam mı? | BUY | ✅ | |
| M14 | Finage'a Sor (sohbet) | ASK | ✅ | |
| M15 | Raporlar | REP | ✅ | |
| M16 | Bildirimler | NOTIF | ✅ | Tamamı yerel bildirim |
| M17 | Premium | PAY | ✅ | |
| M18 | Ayarlar, yedekleme ve veri | SET | ✅ | |
| — | Cihazlar arası senkronizasyon | — | v1.1 | Uçtan uca şifreli |
| — | Ekstre (PDF/CSV) içe aktarma | — | v1.1 | |
| — | Ana ekran widget'ı, sesle kayıt | — | v1.1 / v1.2 | |
| — | Banka bağlantısı, ortak bütçe, İngilizce | — | v2 | |

---

## 3. Genel kurallar (tüm modüller)

| Kod | Kural |
|---|---|
| GR-01 | **Veri telefonda.** Tüm finansal veri cihazda şifreli veritabanında tutulur. Sunucuya sadece AI isteği için anonim özet, fiyat isteği ve abonelik doğrulaması gider. |
| GR-02 | **AI onayı.** AI'ın oluşturduğu hiçbir kayıt kullanıcı onayı olmadan kaydedilmez. |
| GR-03 | **Para.** Tutarlar kuruş hassasiyetinde tamsayı olarak saklanır; gösterim `12.450,75 ₺`. Varsayılan ana para birimi TRY. |
| GR-04 | **Ay tanımı.** "Ay", kullanıcının **ay başlangıç günü**nden (varsayılan: maaş günü) başlar. Tüm aylık hesaplar (limit, rapor, tahmin) buna göre yapılır. |
| GR-05 | **Çevrimdışı.** AI ve fiyat güncelleme dışındaki her şey çevrimdışı çalışır. AI özellikleri çevrimdışıyken açık bir mesajla devre dışı görünür. |
| GR-06 | **Geri alma.** Silme ve toplu işlemlerden sonra 5 saniyelik "Geri al" sunulur; silinen kayıtlar 30 gün **Son silinenler**'de kalır ve geri yüklenebilir. |
| GR-07 | **Yatırım tavsiyesi yok.** Hiçbir ekran ve AI çıktısı al/sat/tut önerisi içermez. |
| GR-09 | **AI içeriğini bildir.** Her AI çıktısında 👎 ile birlikte "Uygunsuz içeriği bildir" seçeneği bulunur (Google Play AI içerik politikası). |
| GR-08 | **Ücretsiz/Premium.** Kilitli özellikler gizlenmez; görünür ve dokunulduğunda paywall açılır. |

---

## 4. Modüller

### M01 — Onboarding ve uygulama kilidi (ONB)

**Amaç:** Kullanıcıyı 45 saniyede ilk değere (ilk kayıt) ulaştırmak.

**Kullanıcı hikâyeleri**
- Yeni kullanıcı olarak hesap açmadan hemen başlamak istiyorum.
- Kullanıcı olarak ilk harcamamı yazıp Finage'ın ne yapabildiğini görmek istiyorum.

**Gereksinimler**
| Kod | Gereksinim |
|---|---|
| FR-ONB-01 | Hoş geldin ekranı: slogan, 3 değer maddesi, "Başla" butonu. Hesap/giriş istenmez. |
| FR-ONB-02 | KVKK aydınlatma ve AI veri işleme açık rızası tek ekranda; rıza zorunlu olmayan AI kısmı ayrı onay kutusu. AI rızası verilmezse uygulama AI'sız çalışır. |
| FR-ONB-03 | Soru 1: "Sana nasıl hitap edelim?" (opsiyonel). |
| FR-ONB-04 | Soru 2: Aylık net gelir aralığı (6 aralık + "Söylemek istemiyorum"). |
| FR-ONB-05 | Soru 3: Maaş günü (1–31, "Düzenli maaşım yok"). Ay başlangıç günü buna ayarlanır. |
| FR-ONB-06 | İlk kayıt denemesi: örnek cümleli doğal dil alanı ("dün market 450"); AI önizlemesi gösterilir, kaydedilebilir veya atlanabilir. Varsayılan "Nakit" cüzdanı otomatik oluşur. |
| FR-ONB-07 | Bildirim izni: değer anlatımıyla (haftalık özet, hatırlatmalar) istenir; reddedilebilir. |
| FR-ONB-08 | Yedekleme önerisi: iCloud / Google Drive şifreli yedek açma; "Sonra" seçilebilir (7 gün sonra tekrar hatırlatılır). |
| FR-ONB-09 | Soft paywall: 7 gün ücretsiz Premium deneme teklifi; kapatılabilir. |
| FR-ONB-10 | Uygulama kilidi (opsiyonel, Ayarlar'dan): Face ID / parmak izi / 6 haneli PIN. Arka plana alınınca ekran içeriği gizlenir. |

**Kabul kriterleri**
- Yeni kullanıcı ilk kayda **≤ 45 saniyede** ulaşır (test: 5 kullanıcı ortalaması).
- Tüm sorular atlanabilir; atlanırsa varsayılanlar kullanılır (gelir: bilinmiyor, ay başı: 1).
- AI rızası verilmemişse AI giriş noktaları "AI'ı aç" yönlendirmesi gösterir.

---

### M02 — Cüzdanlar (WAL)

| Kod | Gereksinim |
|---|---|
| FR-WAL-01 | Türler: Nakit, Banka hesabı, Kredi kartı, Diğer. |
| FR-WAL-02 | Alanlar: ad, tür, para birimi, başlangıç bakiyesi, renk/ikon. |
| FR-WAL-03 | Kredi kartı ek alanları: limit, hesap kesim günü, son ödeme günü. Kart borcu = dönem harcamaları + gelecek taksitler. |
| FR-WAL-04 | Bakiye = başlangıç bakiyesi + işlemler. "Bakiyeyi düzelt" fark işlemi oluşturur (kategori: Düzeltme). |
| FR-WAL-05 | Cüzdanlar arası transfer (kredi kartı ödemesi dahil) gider sayılmaz. |
| FR-WAL-06 | Arşivleme (işlemleri korunur), sıralama (sürükle-bırak). |

**Sınır durumları:** Döviz cüzdanı (USD) → işlemler kendi biriminde, toplamlarda gün sonu kuruyla TRY'ye çevrilir. Arşivli cüzdan seçicilerde görünmez.

---

### M03 — İşlem kaydı (TRX)

**Amaç:** 10 saniye kuralı — her yöntemle hızlı ve doğru kayıt.

**Kullanıcı hikâyeleri**
- Markette sıradayken harcamamı tek cümleyle yazıp kaydetmek istiyorum.
- Restoran fişinin fotoğrafını çekip tutarı yazmadan kaydetmek istiyorum.
- Bazen tutarı numpad'den hızlıca girmek istiyorum.

**Gereksinimler**
| Kod | Gereksinim |
|---|---|
| FR-TRX-01 | **Hızlı ekle** her ana ekrandan tek dokunuşla açılır; varsayılan giriş doğal dil alanıdır; kamera ve "Manuel" seçenekleri aynı yüzeyde. |
| FR-TRX-02 | **Manuel form:** tür (gider/gelir/transfer), tutar (büyük numpad), kategori, cüzdan, tarih-saat, not, etiketler, taksit sayısı, tekrar kuralı. Son kullanılan cüzdan ve kategori önerilir. |
| FR-TRX-03 | **Doğal dil:** Türkçe serbest metin → bir veya birden fazla işlem önizlemesi. Göreli tarih ("dün", "geçen cuma"), Türkçe sayı biçimleri ("1.250,50", "bin iki yüz", "1,2k"), taksit ("3 taksit"), cüzdan adı ("garanti kartla") anlaşılır. |
| FR-TRX-04 | Önizlemede her alan dokunarak düzenlenebilir; düşük güvenli alanlar vurgulanır; "Kaydet" tümünü kaydeder. |
| FR-TRX-05 | **Fiş tarama:** kamera/galeri → mağaza, tarih, toplam, (varsa) kalemler ve önerilen kategori çıkarılır → önizleme → kaydet. Fiş görseli okunduktan sonra **silinir**; okunan veri (mağaza, toplam, kalemler) işlemle saklanır. |
| FR-TRX-06 | **İşlem listesi:** güne göre gruplu, sonsuz kaydırma; arama (not, mağaza, tutar); filtre (tarih, kategori, cüzdan, tür, etiket, tutar aralığı). |
| FR-TRX-07 | İşlem detayı: tüm alanlar, fiş kalemleri (varsa), taksit bilgisi ("3/6"), düzenle, kopyala, sil. |
| FR-TRX-08 | Kaydetmeden sonra hafif titreşim + onay geri bildirimi + "Geri al". |

**Kabul kriterleri**
- Doğal dil test setinde (300+ cümle): tutar ≥ %98, tarih ≥ %95, kategori ≥ %90 doğruluk.
- Fiş test setinde (50+ Türk fişi): toplam ≥ %95, tarih ≥ %90, mağaza ≥ %90.
- Doğal dil önizlemesi ≤ 3 sn (p90); fiş ≤ 6 sn (p90).

**Sınır durumları:** Tutar bulunamazsa önizleme tutar alanında açılır. Metin finansal değilse ("merhaba") nazik bir yönlendirme gösterilir. Çevrimdışıyken doğal dil alanı manuel forma yönlendirir; fiş fotoğrafı "sonra işle" kuyruğuna alınabilir.

---

### M04 — Taksit ve tekrarlayan işlemler (REC)

| Kod | Gereksinim |
|---|---|
| FR-REC-01 | Kredi kartı giderinde taksit sayısı (2–36) seçilebilir; toplam tutar eşit taksitlere bölünür, her taksit ilgili kart dönemine yazılır (kuruş farkı ilk taksitte). |
| FR-REC-02 | Taksit grubu tek işlem gibi düzenlenir/silinir ("tümü" / "sadece bu ve sonrası"). |
| FR-REC-03 | **Gelecek taksit yükü:** önümüzdeki 6 ayın taksit toplamları ana sayfa ve raporlarda gösterilir. |
| FR-REC-04 | Tekrarlayan kural: haftalık, aylık, yıllık; bitiş tarihi opsiyonel. Kira, maaş, fatura için kullanılır. |
| FR-REC-05 | Tekrarlayan işlemler vade gününde **otomatik oluşur** (varsayılan) veya **onay ister** (kural bazında seçilir). |
| FR-REC-06 | Vade öncesi hatırlatma (1 gün önce, ayarlanabilir). |

---

### M05 — Kategoriler ve öğrenen kategorizasyon (CAT)

| Kod | Gereksinim |
|---|---|
| FR-CAT-01 | Varsayılan Türkçe set — Gider: Market, Yeme-İçme, Kafe, Ulaşım, Yakıt, Kira, Faturalar, Abonelikler, Sağlık, Eğitim, Giyim, Elektronik, Eğlence, Kişisel Bakım, Ev, Hediye, Evcil Hayvan, Seyahat, Vergi/Harç, Diğer. Gelir: Maaş, Ek Gelir, Prim/İkramiye, Kira Geliri, İade, Diğer. |
| FR-CAT-02 | Alt kategori, özel kategori, ikon ve renk; gizleme ve sıralama. |
| FR-CAT-03 | **Öğrenen kural:** Kullanıcı bir mağazanın kategorisini düzeltince "Getir → Market" kuralı cihazda kaydedilir ve sonraki kayıtlarda AI'dan önce uygulanır. |
| FR-CAT-04 | Kategorizasyon sırası: kullanıcı kuralı → yerel mağaza sözlüğü (500+ Türk markası) → AI. |
| FR-CAT-05 | Kategori silinirse işlemler seçilen başka kategoriye taşınır. |

**Kabul:** Aynı mağaza için 1 düzeltmeden sonra kategori %100 doğru gelir.

---

### M06 — Ana sayfa ve ay sonu tahmini (HOME)

**Amaç:** "Bu ay nasıl gidiyorum?" sorusuna 3 saniyede cevap.

| Kod | Gereksinim |
|---|---|
| FR-HOME-01 | Ay özeti: gelir, gider, kalan (ay başlangıç gününe göre). |
| FR-HOME-02 | **Günlük harcanabilir:** (kalan − bekleyen tekrarlayan giderler − bu ay düşecek taksitler − hedef katkıları) ÷ maaşa kalan gün. |
| FR-HOME-03 | **Ay sonu tahmini:** son 4 haftanın günlük harcama hızı + bilinen tekrarlayanlar ile "Bu hızla ay sonunda +X ₺ / −X ₺". |
| FR-HOME-04 | Toplam limit durumu (ilerleme çubuğu, renk eşikleri). |
| FR-HOME-05 | En güncel AI içgörü kartı (varsa) ve haftalık özet girişi (Pazartesi). |
| FR-HOME-06 | Net varlık kartı (varlıklar + cüzdanlar − borçlar) → Varlıklar'a geçiş. |
| FR-HOME-07 | Aktif hedef özeti, son 5 işlem, yaklaşan ödemeler (7 gün: kart son ödeme, abonelik, taksit, borç vadesi). |
| FR-HOME-08 | Boş durum: ilk kayda yönlendiren rehber kart. |

**Sınır durumları:** Gelir bilinmiyorsa günlük harcanabilir yerine "bu ay günlük ortalaman" gösterilir. Ayın ilk 3 gününde tahmin gösterilmez ("Tahmin için biraz daha veri gerekiyor").

---

### M07 — Limitler (LIM)

| Kod | Gereksinim |
|---|---|
| FR-LIM-01 | Aylık toplam limit ve kategori/etiket bazlı limitler. **Ücretsiz ve sınırsız.** |
| FR-LIM-02 | Eşikler: %80 (uyarı), %100 (aşım); her eşikte bir kez yerel bildirim. |
| FR-LIM-03 | **Hız göstergesi:** "Ayın %40'ındasın, limitin %65'ini harcadın." |
| FR-LIM-04 | Devreden limit (rollover) seçeneği: kullanılmayan tutar sonraki aya eklenir. |
| FR-LIM-05 | **AI limit önerisi (Premium):** son 3 ay + gelir + hedefler → kategori dağılımı ve her kalem için tek cümle gerekçe; tek tek düzenlenip uygulanır. |

---

### M08 — Hedefler (GOAL)

| Kod | Gereksinim |
|---|---|
| FR-GOAL-01 | Hedef: ad, emoji/görsel, tutar, hedef tarih (opsiyonel), bağlı cüzdan veya varlık (opsiyonel). **Ücretsiz ve sınırsız.** |
| FR-GOAL-02 | Gerekli aylık/haftalık katkı hesaplanır; tarih yoksa mevcut hızla tahmini ulaşma tarihi gösterilir. |
| FR-GOAL-03 | Katkı ekleme/çıkarma; bağlı varlık varsa (örn. altın) ilerleme varlık değerinden otomatik hesaplanır. |
| FR-GOAL-04 | **AI hedef planı (Premium):** "Bu hedefe X tarihinde ulaşmak için şu 3 kalemi kısabilirsin" — somut kategori ve tutarlarla. |
| FR-GOAL-05 | Tamamlanınca sade onay ekranı (haptic) ve paylaşılabilir kart. |

---

### M09 — Varlıklar (AST)

**Amaç:** Kullanıcının gerçek net varlığını tek yerde göstermek.

| Kod | Gereksinim |
|---|---|
| FR-AST-01 | Varlık türleri: **Döviz** (USD, EUR, GBP, CHF ve diğer büyük birimler) · **Altın** (gram, çeyrek, yarım, tam, cumhuriyet, 22 ayar bilezik — gram), gümüş · **TEFAS fonları** (fon kodu ile arama) · **BIST hisseleri** (sembol ile arama) · **Kripto** (BTC, ETH ve ilk 100). |
| FR-AST-02 | Her varlık için alım işlemleri (tarih, adet, birim fiyat) → ortalama maliyet, güncel değer, kâr/zarar (₺ ve %). |
| FR-AST-03 | **Fiyatlar günde bir kez (gün sonu)** güncellenir; ekranda "Son güncelleme: 6 Kas 18:00" gösterilir. Çevrimdışıyken son fiyat kullanılır. |
| FR-AST-04 | Net varlık = cüzdan bakiyeleri + varlık değerleri + alacaklar − borçlar − kredi kartı borçları. |
| FR-AST-05 | Varlık dağılımı (halka grafik) ve net varlık trendi (aylık). |
| FR-AST-06 | Satış/çıkış kaydı ve gerçekleşmiş kâr/zarar. |
| FR-AST-07 | AI yorumları **sadece olgu** sunar (GR-07): "Altın birikimin bu yıl %38 değer kazandı; aynı dönemde TÜFE %X." |

**Gizlilik notu:** Fiyat isteği sadece varlık kodlarını içerir (örn. `XAU, USD, TEFAS:AFT`), miktarlar asla gönderilmez.

**Sınır durumları:** Fiyatı bulunamayan varlık "Fiyat yok" etiketiyle manuel fiyat girilebilir. Hisse bölünmesi/fon birleşmesi v1.0'da manuel düzeltme ile çözülür.

---

### M10 — Borç / alacak (DEBT)

| Kod | Gereksinim |
|---|---|
| FR-DEBT-01 | Kayıt: kişi adı, yön (borç aldım / borç verdim), tutar, para birimi (TRY, döviz, altın gramı), tarih, vade (opsiyonel), not. |
| FR-DEBT-02 | Kısmi ödeme/tahsilat kaydı; kalan tutar. |
| FR-DEBT-03 | Vade hatırlatması (yerel bildirim). |
| FR-DEBT-04 | **Paylaşılabilir borç linki:** kişi adı, tutar ve vadeyi içeren, salt okunur bir web sayfası linki oluşturulur; WhatsApp vb. ile paylaşılır. Link 30 gün geçerli, kullanıcı istediğinde iptal eder. Sayfada Finage tanıtımı ve indirme linki bulunur. |
| FR-DEBT-05 | Borç dökümü PDF olarak dışa aktarılabilir. |
| FR-DEBT-06 | Kişi bazlı özet (toplam borç/alacak). |

**Gizlilik notu:** Paylaşım linki, kullanıcının açıkça paylaşmayı seçtiği tek kaydın kopyasını sunucuda tutar; başka veri içermez. Link iptal edilince sunucudan silinir.

---

### M11 — AI Koç (COACH)

**Amaç:** Veriyi aksiyona dönüştürmek. Finage'ın ana farklılaştırıcısı.

**İçgörü türleri** (kod tespit eder, AI metni yazar — bkz. [05](05-ai-sistemi.md))
| Tür | Tetik | Örnek |
|---|---|---|
| Anomali | Kategori haftalık harcaması 4 hafta ortalamasının ≥ %50 üstü | "Bu hafta yemek siparişi geçen haftanın 2 katı." |
| Hız | Ayın %X'inde limitin ≥ %X+25'i harcandı | "Ayın yarısında market limitinin %80'i gitti." |
| Küçük ama sık | Aynı kategori/mağazada ayda ≥ 10 küçük işlem | "Bu ay 14 kahve = 1.680 ₺." |
| Zam | Tekrarlayan ödemede tutar artışı | "Netflix 229,99 → 279,99 ₺." |
| **Enflasyon lensi** | Aynı mağaza/kategoride 3+ aylık veri | "Market harcaman %30 arttı: %22'si fiyat artışı, %8'i daha fazla alışveriş." |
| Taksit yükü | Gelecek ay taksitleri gelirin ≥ %30'u | "Aralık'ta 8.400 ₺ taksit seni bekliyor." |
| Hedef | Hedef hızı değişti | "Bu ayki birikimle Japonya'ya 3 hafta erken gidiyorsun." |
| Pozitif | Limit altında hafta, birikim artışı | "Market limitinin altındasın 👏" |

**Gereksinimler**
| Kod | Gereksinim |
|---|---|
| FR-COACH-01 | İçgörüler uygulama açılışında cihazda hesaplanır; yeni tetik varsa AI metni üretilir ve akışa eklenir (günde en fazla 3 yeni içgörü). |
| FR-COACH-02 | Her içgörüde aksiyon: "Limit koy", "Hatırlat", "Detay", "Yoksay"; ve geri bildirim (👍/👎). |
| FR-COACH-03 | **Haftalık özet:** Pazartesi 09:00'da yerel bildirim "Haftalık özetin hazır". Açılışta cihaz anonim özet verisini hazırlar, AI 3–5 kartlık hikâye üretir (≤ 5 sn). Ücretsiz: 1 kart; Premium: tam. |
| FR-COACH-04 | Haftalık özet hikâye formatında (kaydırmalı kartlar): Ne oldu → Neden önemli → Ne yapmalı; son kartta paylaşılabilir özet. |
| FR-COACH-05 | **Kazanılan tasarruf sayacı:** Alsam mı?'da vazgeçilen tutarlar + iptal edildi işaretlenen aboneliklerin yıllık tutarı. |
| FR-COACH-06 | Koç ekranı alt bilgisi: "Finage yatırım danışmanlığı değildir." |

**Kabul:** İçgörü metinlerindeki tüm sayılar cihazda hesaplanan metriklerle birebir eşleşir (otomatik test). 👍 oranı ≥ %60.

---

### M12 — Abonelik ve zam avcısı (SUB)

| Kod | Gereksinim |
|---|---|
| FR-SUB-01 | **Otomatik tespit:** aynı (normalize) mağaza + benzer tutar (±%15) + düzenli aralık (7/30/365 ± 3 gün), en az 2 tekrar → "Abonelik olabilir mi?" önerisi. |
| FR-SUB-02 | Manuel abonelik ekleme; popüler Türk servisleri hazır listesi (Netflix, Spotify, YouTube Premium, Disney+, Amazon Prime, BluTV/Max, Exxen, iCloud, Google One, ChatGPT, Getir/Yemeksepeti üyelikleri, spor salonu, operatör ek paketleri). |
| FR-SUB-03 | Liste: aylık ve yıllık toplam maliyet, sonraki yenileme tarihi. |
| FR-SUB-04 | **Zam tespiti:** tutar artışında içgörü ve abonelik detayında fiyat geçmişi. |
| FR-SUB-05 | Yenileme hatırlatması (varsayılan 2 gün önce); deneme süresi bitiş hatırlatması. |
| FR-SUB-06 | "İptal ettim" işareti → kazanılan tasarrufa yıllık tutar eklenir; sonraki ödeme gelirse kullanıcı uyarılır. |

---

### M13 — Alsam mı? (BUY)

| Kod | Gereksinim |
|---|---|
| FR-BUY-01 | Giriş: ürün adı, fiyat, opsiyonel taksit sayısı, opsiyonel fotoğraf. |
| FR-BUY-02 | **Cihaz hesaplar:** bu ayki kalan bütçeye etkisi; ilgili limit ve hedeflere etkisi (gün olarak gecikme); saatlik net gelir karşılığı (gelir biliniyorsa); taksitli ise gelecek aylara yükü. |
| FR-BUY-03 | **AI yazar:** kısa değerlendirme + 2–3 alternatif (48 saat bekle, ikinci el, muadil, hedef sonrası). Kesin "al/alma" hükmü vermez. |
| FR-BUY-04 | Karar: "Vazgeçtim" (onay mesajı + kazanılan tasarrufa ekleme), "Aldım" (işlem formu ön dolu açılır), "Sonra hatırlat" (48 saat sonra bildirim). |
| FR-BUY-05 | Geçmiş kararlar listesi. |

---

### M14 — Finage'a Sor (ASK)

| Kod | Gereksinim |
|---|---|
| FR-ASK-01 | Kendi verisi üzerinde Türkçe soru-cevap: "Geçen ay kahveye ne kadar verdim?", "En çok hangi ay harcadım?", "Altınım ne kadar etti?" |
| FR-ASK-02 | **Cihaz üzerinde araç çalıştırma:** AI hangi veriye ihtiyaç duyduğunu araç çağrısıyla söyler; sorgu **telefonda** çalışır, sadece sonuç (agrega) AI'a gönderilir. Ham işlem listesi gönderilmez. |
| FR-ASK-03 | Cevaplar metin + opsiyonel kart (sayı, mini grafik, işlem listesi — liste cihazda render edilir). |
| FR-ASK-04 | Önerilen sorular (bağlama göre 3 adet). |
| FR-ASK-05 | Yatırım tavsiyesi, kredi, vergi danışmanlığı sorularında nazik ret + yönlendirme. |
| FR-ASK-06 | Sohbet geçmişi cihazda; "Sohbeti temizle". |

**Kabul:** 100 soruluk test setinde ≥ %90 doğru cevap; tavsiye testlerinde %100 uygun ret.

---

### M15 — Raporlar (REP)

| Kod | Gereksinim |
|---|---|
| FR-REP-01 | Dönem seçici (ay, 3 ay, 6 ay, yıl, özel). |
| FR-REP-02 | Gelir-gider çubuk grafiği, kategori dağılımı (halka), kategori trendi (çizgi). |
| FR-REP-03 | Kategori detayı: trend, işlemler, AI yorumu. |
| FR-REP-04 | Dönem karşılaştırma + enflasyon lensi görünümü. |
| FR-REP-05 | Cüzdan ve etiket bazlı rapor. |
| FR-REP-06 | Gelecek taksit takvimi. |

---

### M16 — Bildirimler (NOTIF)

Tüm bildirimler **cihazda planlanan yerel bildirimlerdir** (sunucu push gerekmez, veri dışarı çıkmaz).

| Bildirim | Varsayılan | Not |
|---|---|---|
| Günlük kayıt hatırlatması | Kapalı (onboarding'de önerilir), 21:00 | O gün kayıt varsa gönderilmez |
| Haftalık özet | Açık, Pazartesi 09:00 | |
| Limit %80 / %100 | Açık | Eşik başına bir kez |
| Kredi kartı son ödeme | Açık, 2 gün önce | |
| Abonelik yenileme / deneme bitişi | Açık, 2 gün önce | |
| Tekrarlayan işlem / taksit | Açık | |
| Borç vadesi | Açık | |
| Alsam mı? hatırlatması | 48 saat sonra | |
| Yedekleme hatırlatması | Yedek kapalıysa haftalık | |

Ayarlar'dan tümü tek tek kapatılabilir; sessiz saatler (23:00–08:00).

---

### M17 — Premium (PAY)

| Kod | Gereksinim |
|---|---|
| FR-PAY-01 | Planlar: aylık 99,99 ₺, yıllık 799,99 ₺; 7 gün ücretsiz deneme (yeni kullanıcı). |
| FR-PAY-02 | Paywall: değer maddeleri, plan seçimi, deneme bilgisi, otomatik yenileme açıklaması, "Satın alımları geri yükle", Koşullar ve Gizlilik linkleri. |
| FR-PAY-03 | Gösterim noktaları: onboarding sonu, kilitli özelliğe dokunma, AI kotası dolunca, haftalık özetin 1. kartından sonra. |
| FR-PAY-04 | Hesapsız satın alma: abonelik mağaza hesabına bağlıdır; yeni cihazda "Geri yükle" ile açılır. |
| FR-PAY-05 | Abonelik durumu Ayarlar'da; yönetim mağaza ayarlarına yönlendirir. |
| FR-PAY-06 | AI kullanım kotası Ayarlar'da görünür ("Bu ay 9/15 doğal dil kaydı"). |

### Ücretsiz / Premium özeti
| Alan | Ücretsiz | Premium |
|---|---|---|
| Manuel kayıt, cüzdan, kategori, taksit, tekrarlayan | Sınırsız | Sınırsız |
| Limitler ve hedefler | Sınırsız | Sınırsız + AI limit önerisi ve AI hedef planı |
| Varlıklar ve borç/alacak | Sınırsız | Sınırsız |
| Doğal dil kaydı, fiş tarama | Aylık kota | Sınırsız (adil kullanım) |
| İçgörüler | Temel (anomali, hız, pozitif) | Tümü (zam, enflasyon lensi, sık küçük, taksit yükü) |
| Haftalık özet | 1 kart | Tam |
| Abonelik avcısı | Tespit + liste | + zam uyarıları ve hatırlatmalar |
| Alsam mı?, Finage'a Sor | Aylık kota | Sınırsız (adil kullanım) |
| Raporlar | Aylık özet + kategori dağılımı | Tümü |

> Kota rakamları ve adil kullanım sınırları: [11-is-modeli.md](11-is-modeli.md).

---

### M18 — Ayarlar, yedekleme ve veri (SET)

| Kod | Gereksinim |
|---|---|
| FR-SET-01 | Tercihler: isim, ana para birimi, maaş günü, ay başlangıç günü, tema (açık/koyu/sistem), haptic. |
| FR-SET-02 | **Şifreli yedekleme:** iCloud (iOS) / Google Drive (Android) — otomatik günlük + manuel. Yedek, cihazda üretilen anahtarla şifrelenir; anahtar platform anahtar zincirinde ve kullanıcıya gösterilen **kurtarma kodu** ile korunur. |
| FR-SET-03 | Yedekten geri yükleme (yeni cihaz / yeniden kurulum). |
| FR-SET-04 | CSV dışa aktarma (işlemler, varlıklar, borçlar). |
| FR-SET-05 | **Tüm verileri sil:** cihazdaki veri, yedekler ve varsa paylaşım linkleri kalıcı silinir (çift onay). |
| FR-SET-06 | AI ve gizlilik: AI'a ne gönderildiğinin açıklaması, örnek anonim özet görüntüleme, AI'ı tamamen kapatma. |
| FR-SET-07 | Uygulama kilidi, bildirim ayarları, kategori yönetimi. |
| FR-SET-09 | **Son silinenler:** son 30 günde silinen işlem, cüzdan, hedef, varlık, borç ve abonelikler; tek tek veya toplu geri yükleme / kalıcı silme. |
| FR-SET-08 | Yasal: KVKK aydınlatma, gizlilik, kullanım koşulları, abonelik koşulları; sürüm; destek e-postası; "Geri bildirim gönder". |

---

## 5. Fonksiyonel olmayan gereksinimler

| Alan | Gereksinim |
|---|---|
| **Performans** | Soğuk açılış < 2 sn (orta segment Android); kayıt kaydetme < 100 ms (yerel); 10.000 işlemde liste kaydırma 60 fps |
| **AI gecikmesi** | Doğal dil ≤ 3 sn, fiş ≤ 6 sn, haftalık özet ≤ 5 sn, sohbet ilk token ≤ 2 sn (p90) |
| **Çevrimdışı** | AI ve fiyat dışındaki tüm özellikler çevrimdışı çalışır |
| **Güvenilirlik** | Çökmesiz oturum ≥ %99,5; veri kaybına yol açan hata: 0 |
| **Güvenlik** | Cihaz veritabanı şifreli; anahtar Keychain/Keystore'da; bkz. [10](10-guvenlik-ve-kvkk.md) |
| **Erişilebilirlik** | Dinamik yazı boyutu (%200), ekran okuyucu etiketleri (tutarlar sesli okunabilir), WCAG AA kontrast, 44 pt dokunma hedefi |
| **Yerelleştirme** | Türkçe; tüm metinler çeviri dosyasında (EN için hazır); `tr-TR` sayı/tarih biçimleri; Türkçe büyük/küçük harf (İ/ı) doğru |
| **Cihaz desteği** | iOS 16+, Android 8+ (API 26); telefon (tablet ölçeklenir, özel düzen yok) |
| **Tema** | Açık ve koyu tema |
| **Uygulama boyutu** | < 50 MB indirme |

---

## 6. Analitik olayları (temel set)

Analitik **anonimdir**: tutar, mağaza adı, not veya kategori dışı kişisel veri gönderilmez.

| Olay | Özellikler | Kullanım |
|---|---|---|
| `app_opened` | `source` (ikon, bildirim) | Aktiflik |
| `onboarding_step_completed` | `step` | Onboarding hunisi |
| `onboarding_completed` | `duration_sec`, `ai_consent` | Aktivasyon |
| `transaction_created` | `method` (manual/nl/receipt/recurring), `type`, `category_key`, `has_installment` | **Kuzey yıldızı (WAL)** |
| `ai_parse_corrected` | `field` | AI kalitesi |
| `insight_shown` / `insight_actioned` | `kind`, `action` | Koç değeri |
| `insight_feedback` | `kind`, `value` | AI kalitesi |
| `weekly_digest_opened` / `completed` | `cards_seen` | Geri dönüş |
| `buy_decision_made` | `decision` | Alsam mı? değeri |
| `subscription_detected` / `confirmed` / `cancelled` | — | Sızıntı avcısı |
| `ask_question_sent` | `answered` | Sohbet kullanımı |
| `asset_added` / `debt_created` / `debt_link_shared` | `asset_type` | Modül kullanımı |
| `paywall_viewed` / `trial_started` / `subscribed` | `placement`, `plan` | Gelir hunisi |
| `backup_enabled` | `provider` | Veri güvenliği |
| `share_card_created` | `kind` | Viral büyüme |

---

## 7. Bağımlılıklar ve riskler

| Konu | Not |
|---|---|
| Fiyat verisi (döviz, altın, TEFAS, BIST, kripto) | Gün sonu fiyatlar için kaynak seçimi ve kullanım koşulları [06](06-teknik-mimari.md)'da; BIST gün sonu verisinin lisans durumu doğrulanmalı |
| Tam kapsam + 2 hafta | Kapsam riski yüksek ([00 R1](00-proje-sarti.md#8-riskler)); günlük ilerleme takibi; gerekirse ikinci haftanın ortasında P1 → v1.0.1 kararı Taner'e sunulur |
| Borç paylaşım linki | Tek sunucu tarafı veri; KVKK metninde ayrıca belirtilir |
