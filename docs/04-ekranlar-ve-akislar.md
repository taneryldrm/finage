# 04 — Ekranlar ve Kullanıcı Akışları

| | |
|---|---|
| **Doküman** | 04 — Ekran Envanteri ve Kullanıcı Akışları |
| **Faz** | 1 — Tanımlama (Figma'nın girdisi) |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [03 PRD](03-PRD.md) · [08 Tasarım Sistemi](08-tasarim-sistemi.md) · [09 Stitch](09-stitch-promptlari.md) |

---

## 1. Tasarım kuralları (Figma)

| Konu | Karar |
|---|---|
| Temalar | **Açık + koyu, tüm ekranlar.** Renkler Figma değişkenlerine bağlı; iki mod tek tasarımdan türetilir. |
| Platform | **Tek tasarım + platform detayları.** Sistem davranışları platforma uyar: geri hareketi, tarih/saat seçici, paylaşım sayfası, izin diyalogları, haptic. |
| Referans çerçeve | iPhone 15 — 393 × 852 pt. Kontrol: iPhone SE (375 × 667) ve Android 360 × 800. |
| Frame adı | `<ID> <Ekran adı> / <Tema>` → örn. `HOME-01 Ana Sayfa / Light` |
| Sayfa düzeni (Figma) | `00 Cover` · `01 Foundations` · `02 Components` · `03 Flows` · modül başına bir sayfa (`ONB`, `HOME`, `ADD` …) · `99 Store Assets` |
| Durumlar | Her ekranda ilgili durumlar ayrı frame: `HOME-01 … / Empty`, `/ Loading`, `/ Error`, `/ Offline`, `/ Locked` |
| Örnek veri | Tüm ekranlarda §2'deki **ortak veri seti** kullanılır. |
| Dil | Tüm arayüz metinleri Türkçe ve gerçekçi; "Lorem ipsum" yok. |

**Durum tanımları**
| Durum | Anlamı |
|---|---|
| **Boş** | Henüz veri yok → bir sonraki adımı öğreten kart |
| **Yükleniyor** | İskelet (skeleton) yer tutucular; AI işlerinde ilerleme animasyonu |
| **Hata** | Ne olduğunu ve ne yapılacağını söyleyen mesaj + "Tekrar dene" |
| **Çevrimdışı** | Üstte ince bant; AI/fiyat aksiyonları pasif, açıklama ile |
| **Kilitli** | Premium özellik: görünür, 🔒 rozetli; dokununca paywall |
| **AI kapalı** | Kullanıcı AI rızası vermemiş: AI giriş noktaları "AI'ı aç" yönlendirmesi gösterir |

---

## 2. Ortak örnek veri seti (persona: Ece)

| Alan | Değer |
|---|---|
| İsim | Ece |
| Ay | 15 Ekim – 14 Kasım (maaş günü: 15) · bugün 7 Kasım, maaşa 8 gün |
| Bu ay | Gelir **65.000 ₺** · Gider **41.250 ₺** · Kalan **23.750 ₺** |
| Günlük harcanabilir | **1.480 ₺** |
| Ay sonu tahmini | **+6.200 ₺** |
| Toplam limit | 45.000 ₺ · %68 |
| Cüzdanlar | Nakit 1.250 ₺ · Garanti Vadesiz 18.400 ₺ · Garanti Bonus Kart −12.300 ₺ (limit 60.000) · Enpara 9.800 ₺ |
| Varlıklar | 42 gr altın · 1.500 USD · AFT fonu 2.000 adet · 0,015 BTC · THYAO 50 lot |
| Net varlık | **412.600 ₺** |
| Borç/alacak | Mert'e verilen 5.000 ₺ (vade 20 Kas) · Ayşe'ye borç 1.200 ₺ |
| Hedef | Japonya Tatili ✈️ 84.000 / 200.000 ₺ (%42) · Acil Durum Fonu 🛟 60.000 / 100.000 ₺ |
| Abonelikler | Netflix 279,99 · Spotify 119,99 · YouTube Premium 79,99 · iCloud 49,99 · ChatGPT Plus 849 · Spor salonu 1.500 ₺ |
| Son işlemler | Migros 1.284,50 · Yemeksepeti 380 · İstanbulkart 500 · Starbucks 165 · Zara 2.499 (3 taksit) |
| İçgörü | "Bu hafta yemek siparişine 1.240 ₺ harcadın, geçen haftanın 2 katı. 2 akşam evde yemek 600 ₺ kazandırır." |
| Kazanılan tasarruf | 3.450 ₺ |

---

## 3. Bilgi mimarisi

### 3.1 Modül grupları
| Grup | İçerik |
|---|---|
| **Özet** | Ana sayfa, yaklaşan ödemeler |
| **Akış** | İşlemler, tekrarlayanlar, raporlar |
| **Planla** | Limitler, hedefler, abonelikler |
| **Varlık** | Net varlık, varlıklar, cüzdanlar, borç/alacak |
| **Koç** | İçgörüler, haftalık özet, Finage'a Sor, Alsam mı?, kazanılan tasarruf |
| **Kayıt** | Hızlı ekle (doğal dil, fiş, manuel) — her yerden |
| **Ayarlar** | Ana sayfa sağ üst |

### 3.2 Navigasyon (D-09)
```
┌────────────────────────────────────┐
│            23.750,00 ₺             │
│      Kasım 2026 · Kalan            │
│        [ Gelir | Gider ]           │
│   GARANTİ BONUS          4 İşlem   │
│   ...                              │
│                                    │
│      ( ⋯   F   ⚙ )   (+)           │  ← altta yüzen kapsül bar + yuvarlak [+]
└────────────────────────────────────┘
```
- **⋯ Menü:** Varlıklar, Cüzdanlar, Borç/Alacak, Limitler, Hedefler, Abonelikler, Raporlar
- **F Koç (AI, ikon: logo işareti):** Finage'a Sor, Haftalık özet, Öneriler (içgörüler), Alsam mı?, Kazanılan tasarruf
- **⚙:** Ayarlar
- **[+]:** Kayıt ekle
- Alt sekme çubuğu yok.

### 3.3 Hızlı ekle
Ortadaki **[+]** her ana ekranda görünür ve **doğal dil alanını** açar (klavye açık). Kamera ve manuel girişler aynı yüzeydedir.

---

## 4. Ekran envanteri

Biçim: **ID — Ad** · bağlı gereksinimler
Amaç · İçerik blokları (yukarıdan aşağı) · Aksiyonlar · Durumlar

### 4.1 Onboarding ve kilit (ONB, LOCK)

**ONB-01 — Açılış (splash)** · —
Logo animasyonu (≤ 1 sn). Veritabanı açılırken gösterilir.

**ONB-02 — Hoş geldin** · FR-ONB-01
- Bloklar: illüstrasyon · slogan "Harcamalarını yaz, Finage biriktirsin." · 3 değer maddesi (Saniyede kaydet · AI koçun · Verin sende) · "Hesap gerekmez, reklam yok" güven satırı
- Aksiyon: **Başla** · ikincil: "Yedeğim var, geri yükle" → ONB-11

**ONB-03 — Gizlilik ve AI onayı** · FR-ONB-02
- Bloklar: "Verin telefonunda kalır" açıklaması · AI'a ne gittiğine dair 3 madde · KVKK aydınlatma linki · ☐ AI özelliklerini kullanmak için anonim özetlerin işlenmesine onay veriyorum (ayrı, ön işaretsiz)
- Aksiyon: **Devam et** (AI onayı olmadan da aktif)

**ONB-04 — İsim** · FR-ONB-03 · "Sana nasıl hitap edelim?" metin alanı · **Devam** · "Atla"
**ONB-05 — Aylık gelir** · FR-ONB-04 · 6 aralık çipi + "Söylemek istemiyorum" · neden sorulduğu notu
**ONB-06 — Maaş günü** · FR-ONB-05 · gün seçici (1–31) + "Düzenli maaşım yok" · "Ayın bu gününden itibaren takip ederiz" notu
Ortak: üstte ilerleme çubuğu (adım 1/3, 2/3, 3/3), geri butonu.

**ONB-07 — İlk kayıt** · FR-ONB-06
- Bloklar: başlık "Hadi ilk harcamanı yaz" · doğal dil alanı (yer tutucu: "dün market 450") · 3 örnek çip · AI önizleme kartı (ADD-02 bileşeni)
- Aksiyon: **Kaydet** · "Şimdilik atla"
- Durumlar: Yükleniyor (önizleme) · AI kapalı → manuel mini form · Çevrimdışı → manuel mini form

**ONB-08 — Bildirim izni** · FR-ONB-07 · haftalık özet ve hatırlatma örnek bildirimleri görseli · **Bildirimlere izin ver** → sistem diyaloğu · "Şimdi değil"
**ONB-09 — Yedekleme** · FR-ONB-08 · "Telefonun kaybolursa verin kaybolmasın" · iCloud/Google Drive seçeneği · **Yedeklemeyi aç** → SET-06 (kurtarma kodu) · "Sonra"
**ONB-10 — Deneme teklifi** · FR-ONB-09 · PAY-01'in onboarding varyantı, kapatma (X) belirgin
**ONB-11 — Yedekten geri yükle** · FR-SET-03 · sağlayıcı seç → yedek bulundu kartı (tarih, işlem sayısı) → kurtarma kodu gerekirse giriş → ilerleme → başarı
- Durumlar: yedek yok · kod hatalı · ağ hatası

**LOCK-01 — Kilit ekranı** · FR-ONB-10 · logo · Face ID/parmak izi otomatik tetiklenir · "PIN ile aç" · 6 haneli PIN klavyesi · 5 hatalı denemede 1 dk bekleme

---

### 4.2 Ana sayfa (HOME)

**HOME-01 — Ana sayfa** · FR-HOME-01…08
- Amaç: "Bu ay nasıl gidiyorum?" sorusuna 3 saniyede cevap
- Bloklar:
  1. Üst bar: "Günaydın, Ece" · ay seçici (15 Eki – 14 Kas) · avatar → SET-01
  2. **Ay özeti kartı:** Kalan 23.750 ₺ (büyük) · Gelir 65.000 / Gider 41.250 · "Maaşa 8 gün — günde 1.480 ₺ harcayabilirsin"
  3. Ay sonu tahmini satırı: "Bu hızla ay sonunda +6.200 ₺"
  4. Toplam limit çubuğu (%68)
  5. **AI içgörü kartı** (en güncel) — aksiyon butonları; Pazartesi ise yerine **Haftalık özet kartı**
  6. Yaklaşan ödemeler (7 gün, en fazla 3) → HOME-03
  7. Net varlık kartı 412.600 ₺ + mini trend → AST-01
  8. Hedef özeti (aktif ilk hedef) → GOAL-01
  9. Son işlemler (5) → TRX-01
- Aksiyonlar: [+] · kart dokunuşları
- Durumlar: **Boş** → HOME-02 · Yükleniyor (ilk açılış) · Çevrimdışı (içgörü kartı son içerikle, AI aksiyonları pasif) · Ayın ilk 3 günü: tahmin yerine "Tahmin için biraz daha veri gerekiyor" · Gelir bilinmiyor: "Bu ay günlük ortalaman 1.375 ₺"

**HOME-02 — Ana sayfa / boş** · FR-HOME-08 · "Hadi başlayalım" rehber kartı: 1) İlk harcamanı yaz 2) Kartını ekle 3) Bir hedef koy — tamamlananlar işaretli
**HOME-03 — Yaklaşan ödemeler** · FR-HOME-07 · 30 günlük liste, tarihe göre gruplu: kart son ödeme, abonelik, taksit, tekrarlayan, borç vadesi · her satırda tür ikonu, tutar, kalan gün

---

### 4.3 Hızlı ekle (ADD)

**ADD-01 — Hızlı ekle** · FR-TRX-01, 03
- Alt sayfa (bottom sheet), klavye açık
- Bloklar: "Ne harcadın ya da kazandın?" alanı (çok satırlı) · mikrofon ikonu (v1.2'de aktif — MVP'de gizli) · alt satır: **[📷 Fiş]** **[🔢 Manuel]** · kota göstergesi (ücretsiz: "Bu ay 9/15")
- Aksiyon: Gönder (klavye) → ADD-02
- Durumlar: AI kapalı/çevrimdışı → alan yerine "Manuel gir" vurgusu ve açıklama · kota doldu → PAY-02

**ADD-02 — Doğal dil önizleme** · FR-TRX-03, 04
- Bloklar: her işlem için kart: tutar (büyük) · mağaza · kategori çipi · cüzdan · tarih-saat · taksit/not (varsa) · düşük güven alanları sarı alt çizgili · birden fazla işlemde "2 işlem bulundu"
- Aksiyon: **Kaydet (2)** · alan dokunuşu → ilgili seçici · kart sola kaydır → çıkar
- Durumlar: Yükleniyor (kart iskeleti + "Finage anlıyor…") · Tutar bulunamadı → tutar alanı odakta · Anlaşılmadı → "Bunu bir harcama olarak anlayamadım" + örnekler · Hata → "Tekrar dene" / "Manuel gir"

**ADD-03 — Manuel form** · FR-TRX-02
- Bloklar: segment (Gider · Gelir · Transfer) · büyük tutar + numpad · satırlar: Kategori · Cüzdan (transferde Kimden/Kime) · Tarih · Not · Etiketler · Taksit (kredi kartında görünür) · Tekrar
- Aksiyon: **Kaydet** · "Kaydet ve yeni ekle"
- Varsayılan: son kullanılan cüzdan/kategori

**ADD-04 — Kategori seçici** · FR-CAT-01 · ızgara (ikon + ad), arama, sık kullanılanlar üstte, "+ Yeni kategori"
**ADD-05 — Cüzdan seçici** · liste, bakiye ile · "+ Yeni cüzdan"
**ADD-06 — Taksit ve tekrar** · FR-REC-01, 04 · taksit: 2–36 seçici + "aylık 833,00 ₺ × 3" önizleme · tekrar: sıklık, bitiş, otomatik/onaylı
**ADD-07 — Fiş kamera** · FR-TRX-05 · tam ekran kamera · fiş çerçeve kılavuzu · flaş · galeri · ipucu "Fişi düz bir zemine koy"
- Durumlar: kamera izni yok → açıklama + "Ayarlara git"
**ADD-08 — Fiş işleniyor** · fiş görseli üstünde tarama animasyonu · "Fişi okuyorum…" (≤ 6 sn)
**ADD-09 — Fiş önizleme** · FR-TRX-05 · küçük fiş görseli (büyütülebilir; kaydedince silinir) · mağaza, tarih, toplam, kategori, cüzdan · katlanır kalem listesi · **Kaydet**
- Durumlar: okunamadı → "Fiş net değil" + "Tekrar çek" / "Manuel gir" · çevrimdışı → "Sonra işle" kuyruğu
**ADD-10 — Kaydedildi geri bildirimi** · FR-TRX-08 · toast: "Migros · 1.284,50 ₺ kaydedildi" + **Geri al** (5 sn) · hafif haptic

---

### 4.4 İşlemler ve tekrarlayanlar (TRX)

**TRX-01 — İşlemler (Akış)** · FR-TRX-06
- Bloklar: üst bar (ay seçici, arama, filtre) · aktif filtre çipleri · ay toplamı satırı (gelir/gider) · gün gruplu liste (gün başlığında günlük toplam) · satır: kategori ikonu, mağaza/not, cüzdan, tutar, taksit rozeti "2/3", yöntem ikonu (✨ AI / 📷 fiş)
- Aksiyonlar: satır → TRX-03 · sola kaydır → sil / kopyala
- Durumlar: Boş (bu ay) · Filtre sonucu boş · Yükleniyor (sayfalama)

**TRX-02 — Dönem ve filtre** · ana sayfada büyük tutarın altındaki **"Kasım 2026" dönem yazısına dokununca** açılan alt sayfa: dönem (ay çipleri), tür, kategoriler (çoklu), cüzdanlar, tutar aralığı · **Uygula** · "Temizle" (Figma onaylı)
**TRX-03 — İşlem detayı** · FR-TRX-07 · büyük tutar, kategori, mağaza · bilgi satırları · fiş kalemleri (varsa) · taksit bloğu (tüm taksitler listesi) · tekrar kuralı linki · **Düzenle** · Kopyala · Sil
**TRX-04 — Taksit/tekrar düzenleme seçimi** · FR-REC-02 · diyalog: "Sadece bu" · "Bu ve sonrakiler" · "Tümü"
**TRX-05 — Tekrarlayanlar** · FR-REC-04 · aktif kurallar (ad, tutar, sıklık, sonraki tarih) · onay bekleyenler bölümü
**TRX-06 — Tekrar kuralı detayı** · kural bilgisi, geçmiş oluşturulan işlemler, duraklat/düzenle/sil

---

### 4.5 Cüzdanlar (WAL)

**WAL-01 — Cüzdanlar** · FR-WAL-01…06 · toplam bakiye · türe göre gruplu kartlar (kredi kartında: dönem borcu, kalan limit, son ödeme günü) · arşiv · sürükle-bırak · "+ Cüzdan ekle"
**WAL-02 — Cüzdan detayı** · bakiye, bu ay giriş/çıkış, işlemler · kartta: kesim/son ödeme, dönem harcaması, gelecek taksitler, **Kartı öde** (transfer) · Düzenle · Bakiyeyi düzelt
**WAL-03 — Cüzdan ekle/düzenle** · tür seçimi (4 kart) → ad, para birimi, başlangıç bakiyesi, renk/ikon; kartta limit, kesim, son ödeme
**WAL-04 — Transfer** · kimden, kime, tutar (farklı birimde kur alanı), tarih, not
**WAL-05 — Bakiyeyi düzelt** · mevcut vs gerçek bakiye · fark işlemi önizlemesi

---

### 4.6 Kategoriler (CAT)

**CAT-01 — Kategoriler** · FR-CAT-02 · gider/gelir segmenti · liste (ikon, ad, alt kategori sayısı) · sürükle-bırak · gizli kategoriler · "+ Yeni"
**CAT-02 — Kategori düzenle** · ad, ikon seçici, renk paleti, üst kategori · sil → taşıma hedefi seçimi (FR-CAT-05)
**CAT-03 — Öğrenilen kurallar** · FR-CAT-03 · "Getir → Market" satırları, kullanım sayısı · düzenle/sil · açıklama: "Düzelttiğin kategorileri hatırlıyorum"

---

### 4.7 Planla: limitler, hedefler (LIM, GOAL)

**LIM-01 — Limitler** · FR-LIM-01…04
- Bloklar: toplam limit kartı (45.000 ₺, %68, hız: "Ayın %75'indesin") · kategori limitleri (ikon, harcanan/limit, ilerleme çubuğu — %80 turuncu, %100+ kırmızı ton) · **"✨ AI ile limit öner"** (Premium rozeti)
- Durumlar: Boş → "İlk limitini koy" + AI öneri kartı
**LIM-02 — Limit ekle/düzenle** · kategori/etiket veya toplam, tutar, devretme anahtarı · son 3 ay ortalaması bilgi satırı
**LIM-03 — AI limit önerisi** · FR-LIM-05 · önerilen dağılım listesi (kategori, tutar, tek cümle gerekçe) · satır düzenleme · toplam vs gelir/hedef özeti · **Uygula** · Durumlar: Yükleniyor · Kilitli · Yetersiz veri ("En az 1 aylık kayıt gerekiyor")
**LIM-04 — Limit detayı** · günlük harcama grafiği vs ideal çizgi, işlemler, ilgili içgörüler

**GOAL-01 — Hedefler** · FR-GOAL-01 · hedef kartları (emoji/görsel, ad, ilerleme halkası, tutar, tahmini tarih) · tamamlananlar · "+ Yeni hedef"
**GOAL-02 — Hedef detayı** · FR-GOAL-02…04 · büyük ilerleme · "Ayda 9.500 ₺ ile Haziran 2027'de" · katkı geçmişi · bağlı varlık bilgisi · **✨ AI planı** kartı (Premium) · **Para ekle**
**GOAL-03 — Hedef oluştur** · ad, emoji/görsel, tutar, tarih (opsiyonel), bağlı cüzdan/varlık (opsiyonel) · canlı "aylık gereken" hesabı
**GOAL-04 — Katkı ekle** · alt sayfa: tutar, kaynak cüzdan, not
**GOAL-05 — Hedef tamamlandı** · FR-GOAL-05 · sade onay ekranı (haptic, animasyon yok) · paylaşılabilir kart → COACH-05

---

### 4.8 Abonelikler (SUB)

**SUB-01 — Abonelikler** · FR-SUB-01…03
- Bloklar: aylık toplam 2.879 ₺ / yıllık 34.548 ₺ · **"Bulduklarım"** öneri bölümü (onay/yoksay) · zam uyarıları · aktif liste (logo, ad, tutar, sonraki yenileme) · iptal edilenler
**SUB-02 — Abonelik detayı** · FR-SUB-04…06 · fiyat geçmişi grafiği, ödeme geçmişi, hatırlatma ayarı, **İptal ettim** · düzenle/sil
**SUB-03 — Abonelik ekle** · FR-SUB-02 · popüler servis ızgarası (logo) + arama · sonra tutar, döngü, yenileme tarihi, deneme bitişi
**SUB-04 — Tespit önerisi** · alt sayfa: "Spotify'a her ay ~119,99 ₺ ödüyorsun. Abonelik olarak takip edeyim mi?" · 3 eşleşen işlem · **Evet** · Hayır

---

### 4.9 Varlıklar ve borçlar (AST, DEBT)

**AST-01 — Varlıklar / net varlık** · FR-AST-04, 05
- Bloklar: **Net varlık 412.600 ₺** + aylık değişim · dağılım halkası (Nakit, Altın, Döviz, Fon, Hisse, Kripto) · net varlık trendi (12 ay) · tür bölümleri (her biri: toplam, kâr/zarar) · cüzdanlar özeti → WAL-01 · borç/alacak özeti → DEBT-01 · "Son güncelleme: 6 Kas 18:00" · AI olgu kartı (Premium)
- Aksiyon: **+ Varlık ekle**
- Durumlar: Boş → tür kartlarıyla başlangıç · Çevrimdışı/fiyat eski → tarih vurgusu

**AST-02 — Varlık türü seç** · 6 kart: Döviz, Altın & Değerli maden, Fon (TEFAS), Hisse (BIST), Kripto, Diğer
**AST-03 — Varlık ara** · sembol/kod/isim arama (örn. "AFT", "THYAO", "BTC") · sonuç satırı: ad, kod, son fiyat · altın için hazır liste (gram, çeyrek, yarım, tam, cumhuriyet, bilezik, gümüş)
**AST-04 — Alım/satım formu** · FR-AST-02, 06 · alım/satım segmenti, adet, birim fiyat (varsayılan: son fiyat), tarih, kaynak cüzdan (opsiyonel) · toplam önizleme
**AST-05 — Varlık detayı** · adet, ortalama maliyet, güncel değer, K/Z (₺, %), fiyat grafiği (gün sonu), işlem geçmişi · **Al** · **Sat** · manuel fiyat
**AST-06 — Manuel fiyat** · fiyatı bulunamayan varlık için birim fiyat girişi + tarih

**DEBT-01 — Borç / alacak** · FR-DEBT-06 · özet: Alacağım 5.000 ₺ · Borcum 1.200 ₺ · segment (Hepsi · Alacaklar · Borçlar) · kişi satırları (ad, net tutar, en yakın vade) · "+ Ekle"
**DEBT-02 — Kişi detayı** · net durum, kayıtlar ve ödemeler zaman çizelgesi · **Ödeme ekle** · **Link paylaş** · PDF döküm
**DEBT-03 — Borç/alacak ekle** · FR-DEBT-01 · yön (Borç verdim / Borç aldım), kişi (rehberden seç veya yaz), tutar + birim (₺, döviz, gram altın), tarih, vade, not
**DEBT-04 — Ödeme ekle** · tutar, tarih, cüzdan
**DEBT-05 — Paylaşım linki** · FR-DEBT-04 · link önizlemesi (karşı tarafın göreceği) · geçerlilik (30 gün) · **Paylaş** (sistem paylaşım sayfası) · Linki iptal et
**WEB-01 — Borç linki web sayfası** · Finage logosu · "Ece, 5.000 ₺ alacağını hatırlatıyor" · vade · kalan tutar · "Finage ile sen de takip et" + mağaza butonları · *(mobil web, açık tema)*

---

### 4.10 Koç (COACH, BUY, ASK)

**COACH-01 — Koç**
- Bloklar (Figma onaylı yerleşim): üstte büyük **Kazanılan tasarruf 3.450,00 ₺** → COACH-04 · **BU HAFTA** kartı: Haftalık özet → COACH-02, Alsam mı? → BUY-01 · **İçgörü akışı** (yeni → eski; tür ikonları; aksiyonlar; 👍/👎) · alt bilgi: "Finage yatırım danışmanlığı değildir." · **Finage'a Sor** giriş alanı + örnek sorular ekranın **altında sabit**, kapsül barın hemen üstünde → ASK-01
- Durumlar: Boş içgörü ("Birkaç gün kayıt sonrası ilk içgörülerin gelecek") · AI kapalı · Çevrimdışı · Kilitli içgörü türleri bulanık önizleme + 🔒

**COACH-02 — Haftalık özet (hikâye)** · FR-COACH-03, 04
- Tam ekran, üstte ilerleme segmentleri, dokunarak ilerleme
- Kart şablonu: başlık · büyük metrik · mini grafik · 1–2 cümle · aksiyon butonu
- Örnek kartlar: 1) "Bu hafta 9.840 ₺ harcadın" 2) "Yemek siparişi 2 katına çıktı" (aksiyon: Limit koy) 3) "Spotify'a zam geldi" 4) "Japonya'ya 1 hafta yaklaştın 👏" 5) Paylaşılabilir özet
- Durumlar: Üretiliyor (animasyon, ≤ 5 sn) · Ücretsiz: 1. karttan sonra kilitli kart → PAY-01 · Hata → tekrar dene

**COACH-03 — İçgörü detayı** · açıklama, ilgili grafik, ilgili işlemler, aksiyonlar, geri bildirim
**COACH-04 — Kazanılan tasarruf** · FR-COACH-05 · toplam + aylık grafik · kaynaklar listesi (vazgeçilen alımlar, iptal edilen abonelikler) · **Paylaş**
**COACH-05 — Paylaşım kartı** · kişisel tutar içermeyen/isteğe bağlı gizlenebilir kart önizlemesi · format: hikâye (9:16) ve kare · **Paylaş**

**BUY-01 — Alsam mı? giriş** · FR-BUY-01 · ürün adı, fiyat, taksit (opsiyonel), fotoğraf (opsiyonel) · **Analiz et** · geçmiş → BUY-04
**BUY-02 — Analiz ediliyor** · animasyon ≤ 4 sn
**BUY-03 — Alsam mı? sonuç** · FR-BUY-02…04
- Bloklar: ürün + fiyat başlığı · **Bütçene etkisi**: kalan 23.750 → 14.751 ₺ · **Hedefine etkisi**: Japonya 11 gün gecikir · **Emeğin**: ≈ 22 saatlik çalışma · taksitliyse aylık yük · **AI değerlendirmesi** (2–3 cümle) · **Alternatifler** (3 kart) · "Karar senin" notu
- Aksiyonlar: **Vazgeçtim** (birincil) · Aldım → ADD-03 ön dolu · Sonra hatırlat (48 sa)
**BUY-04 — Geçmiş kararlar** · liste: ürün, fiyat, karar rozeti, tarih

**ASK-01 — Finage'a Sor** · FR-ASK-01…06
- Bloklar: boşken karşılama + önerilen sorular · mesaj balonları (kullanıcı/Finage) · Finage cevabında satır içi kartlar: sayı kartı, mini grafik, işlem listesi · "Verilerin telefonunda sorgulandı" mikro notu · alt: giriş alanı, kota göstergesi
- Durumlar: Yazıyor göstergesi · Ret (tavsiye talebi) nazik mesaj · Çevrimdışı · Kota doldu → PAY-02 · Hata (mesaj altında "Tekrar dene")
- Menü: Sohbeti temizle

---

### 4.11 Raporlar (REP)

**REP-01 — Raporlar** · FR-REP-01, 02, 05 · dönem seçici · gelir-gider çubukları · kategori halkası + liste · trend çizgisi · cüzdan/etiket sekmesi · **Kilitli** bölümler (Premium)
**REP-02 — Kategori detayı** · FR-REP-03 · trend, ortalama, işlemler, AI yorumu
**REP-03 — Karşılaştırma ve enflasyon lensi** · FR-REP-04 · iki dönem yan yana · kategori bazlı fark · **enflasyon lensi çubuğu**: artışın "fiyat" ve "miktar" payları · açıklama metni
**REP-04 — Taksit takvimi** · FR-REP-06, FR-REC-03 · önümüzdeki 12 ay taksit yükü çubukları · ay detayında taksitler

---

### 4.12 Premium (PAY)

**PAY-01 — Paywall** · FR-PAY-01, 02
- Bloklar: kapat (X) · başlık "Finage Premium ile daha çok biriktir" · değer maddeleri (Sınırsız AI kayıt ve fiş · Tam haftalık özet ve tüm içgörüler · Alsam mı? ve Finage'a Sor sınırsız · AI limit ve hedef planı · Gelişmiş raporlar) · plan kartları: **Yıllık 799,99 ₺** (seçili, "ayda 66,67 ₺", "%33 tasarruf", 7 gün ücretsiz) / Aylık 99,99 ₺ · CTA **"7 gün ücretsiz dene"** · deneme ve otomatik yenileme açıklaması · Geri yükle · Koşullar · Gizlilik
- Varyantlar: onboarding (ONB-10), özellik bağlamlı (başlık bağlama göre değişir)
- Durumlar: Ürünler yükleniyor · Mağaza hatası · Satın alma iptal
**PAY-02 — AI kotası doldu** · alt sayfa: "Bu ayki 15 AI kaydını kullandın" · yenilenme tarihi · **Premium'a geç** · "Manuel gir"
**PAY-03 — Hoş geldin Premium** · onay · açılan özellikler · **Başla**
**PAY-04 — Abonelik durumu** · plan, yenileme tarihi, deneme kalan gün · AI kullanım istatistiği · "Aboneliği yönet" → mağaza

---

### 4.13 Ayarlar (SET)

**SET-01 — Ayarlar** · profil satırı (isim, Premium rozeti) · gruplar: Genel (Tercihler, Kategoriler, Cüzdanlar, Tekrarlayanlar) · Bildirimler · Güvenlik · Veri (Yedekleme, Dışa aktar, Son silinenler, Tüm verileri sil) · AI ve gizlilik · Premium · Destek (Geri bildirim, SSS, İletişim) · Yasal · sürüm
**SET-02 — Tercihler** · FR-SET-01 · isim, ana para birimi, maaş günü, ay başlangıç günü, tema, haptic
**SET-03 — Bildirimler** · M16 listesi anahtarlar + saatler · sessiz saatler
**SET-04 — Güvenlik** · uygulama kilidi, yöntem (biyometri/PIN), PIN değiştir, arka planda gizle
**SET-05 — Yedekleme** · FR-SET-02, 03 · durum (son yedek, boyut) · otomatik anahtar · **Şimdi yedekle** · Geri yükle · kurtarma kodu → SET-06
**SET-06 — Kurtarma kodu** · 24 karakterli kod gösterimi · kopyala/kaydet · "Kodu sakladım" onayı · uyarı: "Bu kod olmadan yedeğin açılamaz"
**SET-07 — AI ve gizlilik** · FR-SET-06 · AI açık/kapalı · AI'a giden veri açıklaması · **"Örnek anonim özeti göster"** (gerçek bir isteğin önizlemesi) · AI kullanım istatistiği
**SET-08 — Veriyi dışa aktar** · FR-SET-04 · CSV seçimleri (işlemler, varlıklar, borçlar), tarih aralığı · **Dışa aktar** → paylaşım sayfası
**SET-09 — Tüm verileri sil** · FR-SET-05 · silinecekler listesi · "SİL" yazarak onay · son onay diyaloğu
**SET-10 — Hakkında ve yasal** · sürüm, KVKK aydınlatma, gizlilik, kullanım koşulları, abonelik koşulları, açık kaynak lisansları
**SET-12 — Son silinenler** · FR-SET-09 · türe göre gruplu liste (silinme tarihi, kalan gün) · satır: **Geri yükle** · toplu seçim · "Kalıcı sil"
**SET-11 — Geri bildirim** · tür (öneri/hata/diğer), metin, opsiyonel ekran görüntüsü, opsiyonel e-posta

---

### 4.14 Sistem durumları (SYS)

| ID | Ad | Tanım |
|---|---|---|
| SYS-01 | Çevrimdışı bandı | Üstte ince bant: "Çevrimdışısın — AI ve fiyatlar bağlantı gelince güncellenecek" |
| SYS-02 | AI hatası | Satır içi kart: "Şu an cevap veremiyorum" + Tekrar dene |
| SYS-03 | Genel hata | Tam ekran: açıklama + Tekrar dene + Geri bildirim gönder |
| SYS-04 | Zorunlu güncelleme | Mağazaya yönlendiren tam ekran |
| SYS-05 | İskelet yükleme | Liste, kart ve grafik iskeletleri |
| SYS-06 | AI kapalı yönlendirmesi | "Bu özellik AI kullanır. AI'ı açmak ister misin?" → SET-07 |
| SYS-07 | İzin reddedildi | Kamera/bildirim/rehber: açıklama + "Ayarlara git" |

**Toplam:** ~95 ekran ve durum × 2 tema.

---

## 5. Kritik akışlar

| # | Akış | Adımlar |
|---|---|---|
| A01 | **İlk açılış → ilk değer** | ONB-01 → ONB-02 → ONB-03 → ONB-04 → ONB-05 → ONB-06 → ONB-07 → ADD-10 → ONB-08 → ONB-09 (→ SET-06) → ONB-10 → HOME-01 |
| A02 | **Doğal dille kayıt** | [+] → ADD-01 → ADD-02 (düzenle) → Kaydet → ADD-10 → önceki ekran |
| A03 | **Fiş ile kayıt** | [+] → ADD-01 → 📷 → ADD-07 → ADD-08 → ADD-09 → Kaydet → ADD-10 |
| A04 | **Taksitli harcama** | ADD-01 "zara 2499 3 taksit garanti kart" → ADD-02 (taksit gösterilir) → Kaydet · veya ADD-03 → ADD-06 |
| A05 | **Haftalık özet** | Bildirim → COACH-02 (kartlar) → aksiyon (örn. LIM-02) → COACH-01 |
| A06 | **İçgörüden aksiyona** | HOME-01 içgörü kartı → "Limit koy" → LIM-02 (ön dolu) → Kaydet → HOME-01 |
| A07 | **Alsam mı?** | COACH-01 → BUY-01 → BUY-02 → BUY-03 → Vazgeçtim → onay mesajı → COACH-04 |
| A08 | **Abonelik tespiti** | Uygulama açılışı → SUB-04 alt sayfa → Evet → SUB-01 |
| A09 | **Varlık ekleme** | AST-01 → AST-02 → AST-03 → AST-04 → AST-05 |
| A10 | **Borç linki** | DEBT-03 → DEBT-02 → Link paylaş → DEBT-05 → paylaşım sayfası → (karşı taraf) WEB-01 |
| A11 | **Premium'a geçiş** | Kilitli özellik / PAY-02 → PAY-01 → mağaza ödeme sayfası → PAY-03 → kaldığı yere dönüş |
| A12 | **Yeni telefonda geri yükleme** | ONB-02 "Yedeğim var" → ONB-11 → (kurtarma kodu) → HOME-01 · Premium: PAY-01 "Geri yükle" |
| A13 | **Tüm verileri silme** | SET-01 → SET-09 → onay → ONB-02 |

---

## 6. Figma teslim kontrol listesi
- [ ] Tüm ekranlar açık ve koyu temada
- [ ] Her ekranın ilgili durum frame'leri (boş, yükleniyor, hata, çevrimdışı, kilitli)
- [ ] Ortak veri seti ile tutarlı içerik
- [ ] 13 kritik akış `03 Flows` sayfasında prototip bağlantılı
- [ ] Bileşenler ve değişkenler kütüphanede, ekranlar bunlara bağlı
- [ ] iPhone SE ve Android 360 genişliğinde taşma kontrolü
- [ ] Mağaza ekran görüntüleri (`99 Store Assets`)
