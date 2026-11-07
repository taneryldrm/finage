# 02 — Ürün Vizyonu ve Strateji

| | |
|---|---|
| **Doküman** | 02 — Ürün Vizyonu ve Strateji |
| **Faz** | 1 — Tanımlama |
| **Sürüm** | 1.0 |
| **Durum** | ✅ Onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [00 Proje Şartı](00-proje-sarti.md) · [01 Pazar ve Rekabet](01-pazar-ve-rekabet-analizi.md) |

---

## 1. Vizyon ve misyon

**Vizyon (3–5 yıl)**
> Türkiye'de herkesin cebinde, parasını anlayan ve biriktirmesine yardım eden bir finans koçu olması.

**Misyon**
> Harcama takibini zahmetsiz hale getirmek ve her kaydı kişisel, uygulanabilir bir tasarruf adımına dönüştürmek.

**Slogan**
> ### Harcamalarını yaz, Finage biriktirsin.

Slogan ürünün iki vaadini tek cümlede taşır: **kolaylık** (sadece yaz) ve **sonuç** (biriktirme işini Finage üstlenir).

---

## 2. Çözdüğümüz problemler

| # | Problem | Kanıt | Finage cevabı |
|---|---|---|---|
| P1 | **Kayıt yorucu, takip bırakılıyor.** | Yerli uygulamalarda kayıt tamamen manuel; Türkiye'de tüketici açık bankacılığı yaygın değil | Tek cümleyle veya fiş fotoğrafıyla kayıt; kategoriyi AI bulur ve kullanıcıdan öğrenir |
| P2 | **Grafikler ne yapılacağını söylemiyor.** | Rakipler rapor sunuyor, öneri sunmuyor | Her içgörü bir aksiyonla gelir: bütçe koy, hatırlat, vazgeç |
| P3 | **Sızıntılar görünmüyor.** | Abonelik zamları yılda birkaç kez; küçük ve sık harcamalar fark edilmiyor | Abonelik ve zam avcısı, "küçük ama sık" tespiti |
| P4 | **Türkiye bağlamı yok.** | Enflasyon, taksit, altın/döviz birikimi hiçbir AI uygulamasında modellenmiyor | Enflasyon lensi, taksit planlaması, tam varlık takibi |
| P5 | **Satın alma anı yalnız.** | Karar anında hedeflere etkiyi gösteren bir araç yok | "Alsam mı?" analizi |
| P6 | **Finansal veriyi paylaşmak güvensiz hissettiriyor.** | AI uygulamaları tüm veriyi bulutta topluyor | Veri telefonda; AI'a sadece anonim özet |

---

## 3. Hedef kitle

### 3.1 Birincil persona — "Ay sonunu düşünen genç profesyonel"

| | |
|---|---|
| **Örnek** | Ece, 28, İstanbul, yazılım şirketinde pazarlama uzmanı |
| **Durum** | Net maaş ~65.000 ₺, kirada, 2 kredi kartı, 6–7 dijital abonelik |
| **Davranış** | Yemek siparişi ve kafede sık harcama; büyük alımlarda taksit; birikimini gram altın ve dövizde tutuyor |
| **Teknoloji** | Günlük ChatGPT/AI kullanıcısı; banka uygulamalarını aktif kullanıyor |
| **Sıkıntı** | "Maaş yatıyor, 20'sinde bitiyor. Nereye gittiğini bilmiyorum." Daha önce 2 takip uygulamasını 2 haftada bıraktı. |
| **İstek** | Ayda birkaç bin lira biriktirmek, 1 yıl içinde yurt dışı tatili |
| **Finage'da ilk "aha" anı** | İlk haftalık özette yemek siparişinin aylık toplamını ve bunu kısmanın tatil hedefine etkisini görmek |

### 3.2 İkincil persona — "Hedefi olan biriktirici"
Can, 34, Ankara, evli. Ev peşinatı için birikim yapıyor; altın ve döviz tutuyor; taksitli büyük harcamaları var. **İhtiyaç:** hedefe ne zaman ulaşacağını görmek, varlıklarının toplamını tek yerde izlemek, büyük alımlarda bilinçli karar.

### 3.3 Üçüncül persona — "İlk maaşını alan"
Zeynep, 23, yeni mezun. İlk kez kendi bütçesini yönetiyor. **İhtiyaç:** basit başlangıç, yönlendirme, kötü alışkanlık oluşmadan farkındalık. *(Büyüme ve viral kanal için önemli; ödeme isteği düşük.)*

### 3.4 Yapılacak işler (Jobs to be Done)

| Durum | Motivasyon | Beklenen sonuç |
|---|---|---|
| Bir harcama yaptığımda… | …onu hiç uğraşmadan kaydetmek istiyorum… | …ki takibi bırakmayayım. |
| Ay ortasında… | …ay sonuna kadar ne kadar harcayabileceğimi bilmek istiyorum… | …ki ay sonunu rahat getireyim. |
| Haftanın başında… | …geçen haftamın bana ne söylediğini duymak istiyorum… | …ki neyi değiştireceğimi bileyim. |
| Pahalı bir şey almadan önce… | …bunun hedeflerime etkisini görmek istiyorum… | …ki pişman olacağım bir karar vermeyeyim. |
| Birikimimi düşündüğümde… | …altın, döviz ve fonlarımın toplamını görmek istiyorum… | …ki gerçekte ne kadar param olduğunu bileyim. |
| Birine borç verdiğimde… | …bunu not edip hatırlatılmak istiyorum… | …ki unutmayayım, ilişkiyi de germeyeyim. |

---

## 4. Değer önerisi

| Temel | Kullanıcının yaptığı | Finage'ın yaptığı | Kazanım |
|---|---|---|---|
| **Zahmetsiz kayıt** | "dün migros 450" yazar veya fişi çeker | Tutarı, tarihi, kategoriyi ve cüzdanı bulur; düzeltmelerden öğrenir | 10 saniyede kayıt, takibi bırakmama |
| **Yorum yapan analiz** | Uygulamayı açar | Ne olduğunu, neden önemli olduğunu ve ne yapılacağını söyler | Grafik okumadan anlamak |
| **Aktif tasarruf** | Hedef koyar, karar anında sorar | Sızıntıları yakalar, bütçe önerir, Alsam mı? analizi yapar | Ölçülebilir birikim |

**Destekleyen temeller:** tam varlık ve borç görünümü · gizlilik (veri telefonda) · sade ve reklamsız deneyim.

---

## 5. Ürün ilkeleri

Her ürün ve tasarım kararı bu ilkelere göre değerlendirilir. Çatışma olursa sıralama önceliği belirler.

1. **Gizlilik pazarlık konusu değildir.** Finansal veri telefonda kalır; AI'a yalnızca gerekli anonim özet gider. Hiçbir planda reklam yoktur.
2. **AI önerir, kullanıcı karar verir.** AI hiçbir kaydı onaysız oluşturmaz, hiçbir kararı kullanıcı adına vermez.
3. **10 saniye kuralı.** Bir harcama 10 saniyeden kısa sürede kaydedilebilmelidir.
4. **Veri değil, içgörü.** Her ekran bir soruya cevap verir; her içgörü bir aksiyon önerir.
5. **Yargılamayan dil.** Harcamak suç değildir; Finage suçlamaz, yol gösterir.
6. **Sadelik.** Bir özellik ekranı karmaşıklaştırıyorsa ya sadeleştirilir ya da ikinci seviyeye taşınır.
7. **Sayıyı kod hesaplar, AI yorumlar.** AI sayı uydurmaz; tüm hesaplamalar deterministiktir.
8. **Yatırım tavsiyesi yok.** Finage olgu sunar ("altın birikimin bu yıl %X değer kazandı"), yön söylemez ("altın al").

---

## 6. Konumlandırma ve mesaj

**Konumlandırma ifadesi**
> Paranın nereye gittiğini merak eden ve biriktirmek isteyen Türkiye'deki genç profesyoneller için **Finage**, harcamaları saniyeler içinde kaydettiren ve onları kişisel tasarruf adımlarına dönüştüren **yapay zeka destekli finans koçudur**. Sade takip uygulamalarından farklı olarak yalnızca kayıt tutmaz, biriktirmeye yardım eder; global AI uygulamalarından farklı olarak Türkiye'yi bilir ve verini telefonunda tutar.

**Mesaj hiyerarşisi**

| Seviye | Mesaj |
|---|---|
| Slogan | Harcamalarını yaz, Finage biriktirsin. |
| Destek 1 — Kolaylık | Tek cümle yaz ya da fişi çek; gerisini Finage halleder. |
| Destek 2 — Koç | Her hafta ne olduğunu, neden önemli olduğunu ve ne yapacağını söyler. |
| Destek 3 — Tasarruf | Unutulan abonelikleri, sessiz zamları ve gereksiz alımları yakalar. |
| Destek 4 — Bütün resim | Nakit, kart, altın, döviz, fon ve borçların tek yerde. |
| Güven | Verin telefonunda kalır. Reklam yok. Hesap açmadan başla. |

**Kısa tanıtım (mağaza ve sosyal medya için)**
> Finage, yapay zeka destekli kişisel finans koçun. Harcamalarını tek cümleyle ya da fiş fotoğrafıyla kaydet; Finage onları kategorize etsin, sızıntıları yakalasın ve hedeflerine ulaşman için sana kişisel öneriler sunsun. Altın, döviz, fon ve borçların da tek yerde. Verin telefonunda kalır, reklam yok.

---

## 7. AI koç kişiliği

**Kişilik:** Parayı iyi bilen, sıcak ve yargılamayan bir arkadaş.

| Özellik | Açıklama |
|---|---|
| Hitap | "Sen" |
| Uzunluk | Kısa: içgörü kartında en fazla 2 cümle |
| Yapı | Olgu → anlamı → küçük, somut adım |
| Emoji | Ölçülü; kartta en fazla 1 |
| Kutlama | Başarıları görünür kılar ("Bu ay 1.200 ₺ biriktirdin 👏") |
| Sayılar | Her zaman somut ₺ ve süre ("3 hafta erken") |

| ✅ Yapar | ❌ Yapmaz |
|---|---|
| "Yeme-içmede bütçeni 320 ₺ geçtin. Bu hafta 2 akşam evde yemek dengeyi getirir." | "Bütçenizi aştınız!" |
| "Spotify 99,99 ₺'den 119,99 ₺'ye çıktı. Aile planına geçmek ayda 40 ₺ kazandırabilir." | "Gereksiz harcama yapıyorsun." |
| "Bu alım Japonya hedefini 11 gün geciktirir. Karar senin." | "Bunu alma." |
| "Altın birikimin bu yıl %38 değer kazandı." | "Altın almaya devam et." |

---

## 8. Kuzey yıldızı metriği

> ### Haftalık aktif kayıt yapan kullanıcı (WAL)
> Bir hafta içinde **en az 3 farklı günde** işlem kaydeden kullanıcı sayısı.

**Neden bu metrik:** Finage'ın tüm değeri (içgörü, bütçe, tahmin, tasarruf) düzenli kayda bağlıdır. Kayıt yoksa AI'ın söyleyecek bir şeyi yoktur. Ayrıca 90 günlük kullanıcı sayısı hedefimizin "sağlıklı" kısmını ölçer.

**Metrik ağacı**

```
                Haftalık aktif kayıt yapan kullanıcı (WAL)
                                  │
   ┌──────────────────┬───────────┴──────────┬──────────────────────┐
 Edinme            Aktivasyon            Alışkanlık              Geri dönüş
 - indirme         - onboarding %        - kayıt/gün             - haftalık özet açma %
 - mağaza dönüşüm  - ilk 24 sa. ilk kayıt - AI ile kayıt payı     - içgörü aksiyon %
                   - ilk hafta 3+ gün     - hatırlatma tepki %    - D7 / D30 tutunma
```

**Hedef:** 90. günde 1.200 WAU'nun ≥ %60'ı WAL (≈ 720).

**Destekleyici metrikler:** kazanılan tasarruf (₺, pazarlama için) · içgörü aksiyon oranı · Premium dönüşümü.

---

## 9. Büyüme stratejisi

| Kaldıraç | Taktik | Sürüm |
|---|---|---|
| **Mağaza optimizasyonu (ASO)** | "Bütçe, gider takibi, tasarruf, birikim, harcama" anahtar kelimeleri; AI vurgulu ekran görüntüleri; mağaza adı "Finage: Gelir Gider Takibi" | MVP |
| **Paylaşılabilir içgörüler** | Kişisel veri içermeyen, şık kartlar: "Bu ay 3.450 ₺ biriktirdim", "Yılın abonelik raporu" | MVP |
| **Paylaşılabilir borç linki** | Borç hatırlatma linkini alan kişi Finage'ı tanır | MVP |
| **Arkadaş daveti** | Davet eden ve edilen için Premium günleri | v1.1 |
| **İçerik** | Kısa video ve gönderiler: "Ortalama bir Türk ayda kaç ₺ aboneliğe veriyor?", "Alsam mı?" senaryoları | Lansman |
| **Yıl sonu özeti** | "Finage Yıl Özeti": kişisel finans yılı hikâye formatında, paylaşılabilir | Aralık 2026 |

---

## 10. Ürün yol haritası (sürüm temaları)

| Sürüm | Tema | Kapsam özeti |
|---|---|---|
| **MVP (v1.0)** | *Kaydet, anla, biriktir* | Zahmetsiz kayıt, AI koç (enflasyon lensi dahil), Alsam mı?, Finage'a Sor, sızıntı avcısı, limit/hedef, tam varlık ve borç takibi, Premium |
| **v1.1** | *Alışkanlık ve bağ* | Cihazlar arası şifreli senkronizasyon, ana ekran widget'ı, tasarruf challenge'ları, arkadaş daveti, ekstre içe aktarma |
| **v1.2** | *Daha derin koç* | Aylık finansal sağlık skoru, nakit akışı senaryoları ("maaş %20 artarsa"), sesle kayıt, gün içi varlık fiyatları |
| **v2.0** | *Genişleme* | Açık bankacılık (lisanslı aracı ile), ortak (hane) bütçe, İngilizce ve yeni pazarlar |

Detaylı MVP kesiti: [03-PRD.md](03-PRD.md)

---

## 11. Rekabet avantajı (kopyalanması zor olanlar)

1. **Türkçe finans AI kalitesi:** Türkçe doğal dil ayrıştırma, yerel mağaza ve kategori sözlüğü ve kullanıcı düzeltmelerinden öğrenen kurallar zamanla birikir.
2. **Gizlilik + AI mimarisi:** Cihaz öncelikli tasarım sonradan eklenemez; rakiplerin bulut mimarisini değiştirmesi zordur.
3. **Türkiye lensi:** Enflasyon, taksit ve zam modelleri yerel veriyle ve kullanıcı davranışıyla gelişir.
4. **Koç deneyimi:** Tek bir AI özelliği değil, kayıttan içgörüye ve aksiyona kadar uçtan uca bir döngü.
5. **Hız:** Küçük ekip + AI destekli geliştirme ile haftalık iterasyon.
