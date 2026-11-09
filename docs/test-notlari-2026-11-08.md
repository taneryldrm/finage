# Cihaz Testi Notları — 8 Kasım 2026

**Cihaz:** Xiaomi 24090RA29C (HyperOS 3.0, Android 16, 1220×2712), dev client + Metro (localhost:8081)
**Ek:** Web/API (finage-phi.vercel.app) canlı olarak, uncommitted bildirim kodu da kod üzerinden incelendi.
**Durum (9 Kasım, düzeltme turu):** 76 maddenin 74'ü ve yeni bulunan 2 hata (33a, 61a) düzeltildi; her biri telefonda (1–38) ya da emülatörde (39–76) denendi ve üstü çizildi.
- ◐ Kısmen açık: **28** (gerçek satın alma: RevenueCat anahtarları ve yayındaki mağaza ürünleri gerekiyor), **76** (destek e-postası: alan adı kararı bekliyor).
- 🌐 Web değişiklikleri (14 fiş AI şeması, 32 `minAppVersion`, 69 geçersiz link 404) 9 Kas'ta production'a deploy edildi ve canlıda doğrulandı (deploy dpl_7GD7WxY6cNo1V7kq2G8xCaQk1Ywi, hata logu yok).
- Android OCR değişikliği (14) native olduğu için yeni bir APK/derleme gerektiriyor; geliştirme APK'sı telefona ve emülatöre kuruldu.

~~**Durum:** Hiçbir kod düzeltilmedi, sadece not alındı.~~

**Önem:** 🔴 Hata (çalışmıyor / yanlış veri / güvenlik) · 🟠 Önemli UX/mantık sorunu · 🟡 İyileştirme
**Doğrulama:** 📱 cihazda görüldü · 🧾 kod incelemesiyle tespit · 🌐 canlı sunucuda denendi

## Test yöntemi

HyperOS, adb'nin dokunma göndermesini (`INJECT_EVENTS`) engelledi. Bu yüzden:

1. **1. tur:** Ekranlar `finage://<rota>` deep link'iyle açıldı, ekran görüntüsü ve UI ağacı alındı. Veri `dev/seed` ile yüklendi.
2. **2. tur:** Metro'nun hata ayıklayıcısına (CDP) bağlanıldı. React fiber ağacında metne göre butonların `onPress`'i, `TextInput`'ların `onChangeText`'i çağrıldı; yerel `Alert` pencereleri çalışma anında yakalandı.
   - Her ekranda veri girildi, kaydedildi, düzenlendi, silindi.
   - Sonuç ekranda ve uygulamanın kendi veritabanında (`rawDb`) kontrol edildi.
   - Test için geçici olarak: koyu tema, 1.3x yazı boyutu, uçak modu, uygulama kilidi ve kural tarihleri değiştirildi; hepsi geri alındı.
3. Fiş OCR'ı için üretilmiş bir test fişi görseli uygulamanın önbelleğine kondu, galeri seçicisi bu dosyayı döndürecek şekilde yönlendirildi.
4. Sunucu uç noktaları (`/api/ai`, `/api/prices`, `/api/health`, borç linki sayfaları) `curl` ile denendi.

> Not: Testin sonunda telefonda demo veri yeniden yüklü. Test sırasında "Tüm verileri sil" ve onboarding uçtan uca denendi.

---

## 🔴 Hatalar

### Veri ve hesaplama

1. ✅ ~~**Menü: Varlıklar ve Borç/Alacak her zaman 0 ₺, Net varlık yanlış.** 📱🧾~~ — **Düzeltildi:** Menü artık Cüzdanlar/Varlıklar/Borç ekranlarıyla aynı hook'ları kullanıyor; telefonda 379.350 / −21.450 / +3.500 → Net 361.399 ₺ birebir tuttu.
   ~~[use-menu-stats.ts](../apps/mobile/src/features/menu/use-menu-stats.ts) içinde `assetsTotal = 0` ve `debtsNet = 0` sabit yazılmış. Varlıklar ekranı 379.350 ₺ gösterirken Menü 0 ₺, Net varlık −21.138 ₺ gösteriyor.~~

2. ✅ ~~**Kredi kartında taksitli alışverişin tamamı bu dönemin borcu sayılıyor.** 📱~~ — **Düzeltildi:** Kartta 'Güncel borç' artık bugüne kadarki işlemler; gelecek taksitler ayrı 'Gelecek taksitler' grubunda 'Taksit N' etiketiyle ve tutarıyla (26.666 ₺) gösteriliyor; limit kullanımı gelecek taksitleri de sayıyor, aşımda 'Limit X aşıldı' yazıyor. Kartı öde/Yaklaşanlar/bildirim de güncel borcu kullanıyor. Telefonda 6×5.000 ₺ ile doğrulandı.
   ~~6 × 5.000 ₺ taksitli alışveriş sonrası kart detayında:~~
   - ~~"Dönem borcu −30.000 ₺ · Son ödeme 25 Kas" (5.000 ₺ olmalı).~~
   - ~~Nisan'a kadarki taksitler "Bu dönem" altında **"Ödendi"** olarak listeleniyor.~~
   - ~~"Gelecek taksitler: —" görünüyor.~~
   - ~~Aynı şişik tutar "Kartı öde"ye, Yaklaşanlar'a ve kart son ödeme bildirimine de gidiyor.~~
   - ~~Limit aşımında uyarı yok ("Kalan limit −5.000 ₺").~~

3. ✅ ~~**Gelecek tarihli işlemler bugünkü bakiyeyi düşürüyor.** 🧾📱 [wallets/queries.ts](../apps/mobile/src/features/wallets/queries.ts) tarih filtresi olmadan topluyor. Taksitler peşin birer işlem olarak yazıldığı için nakit/banka bakiyesi bugünden düşüyor.~~ — **Düzeltildi:** useWalletsWithBalance artık bugünden sonraki işlemleri 'pending' olarak ayrı tutuyor; bakiye bugüne kadar olanlarla hesaplanıyor (2. madde testiyle doğrulandı).

4. ✅ ~~**Taksit tarihleri ay sonunda kayıyor.** 🧾 [service.ts:128](../apps/mobile/src/features/transactions/service.ts#L128) `new Date(y, m + i, gün)`: 31 Ocak'ta 3 taksit → 31 Oca, **3 Mart**, 31 Mart.~~ — **Düzeltildi:** gün ayın son gününe sabitleniyor; telefonda uygulamanın kendi createInstallments fonksiyonuyla 31 Oca 2027 → 31 Oca / 28 Şub / 31 Mar üretildi (test kayıtları silindi).

5. ✅ ~~**Cüzdan düzenlemede bakiye kaydedilmiyor.** 📱 Enpara'nın başlangıç bakiyesi 37.550 → 40.000 yapıldı: ad değişti, bakiye 29.550 ₺'de kaldı. [wallets/new.tsx:53-64](../apps/mobile/src/app/wallets/new.tsx#L53-L64) `update`'te `initialBalanceMinor` yok.~~ — **Düzeltildi:** nakit/banka düzenlemede başlangıç bakiyesi de güncelleniyor; telefonda Enpara 37.550 → 40.000 yapılınca bakiye 34.550 → 37.000 ₺ oldu (sonra geri alındı).

6. ✅ ~~**Ana ekran filtresi büyük tutara uygulanmıyor.** 📱 Kafe + Ekim filtresi: liste doğru (1.090 ₺), başlık "19.319 ₺ Harcanan · Filtreli" (Ekim'in tüm harcaması). Geçmiş ay seçiliyken alt satırda "Bu ay günlük ortalaman" yazıyor.~~ — **Düzeltildi:** kategori/cüzdan/tutar filtresinde büyük rakam filtrelenmiş işlemlerin toplamı ('Kafe+Ekim' → 1.090 ₺ · 1 işlem, 'Kafe' → 142 ₺); geçmiş ayda 'Bu ay' yerine 'Günlük ortalaman', ortalama tüm dönem gününe bölünüyor (Ekim 19.319 → 623 ₺/gün).

7. ✅ ~~**Borç/alacak: fazla ödeme kabul ediliyor.** 📱 Kalan 4.250 ₺ iken 5.000 ₺ ödeme girildi:~~ — **Düzeltildi:** ödeme kalanla sınırlı ('En fazla 4.250 ₺', Kaydet kapalı) + 'Tamamını öde'; kapanan kayıt 'Kapandı' gösteriyor, ödeme/link butonları gizli, listede 'Kapananlar' bölümü var; Yaklaşanlar/ana ekran kalan tutarı (4.250 ₺) gösteriyor. Telefonda Mert ile doğrulandı.
   - ~~Kalan **−750 ₺** oldu, detay hâlâ "Vade 21 Kas · 13 gün kaldı" diyor.~~
   - ~~Kapanan kayıt listeden tamamen kayboluyor; kapananları görecek bir yer yok.~~
   - ~~Öncesinde Yaklaşanlar ve ana ekran Gelir sekmesi kalan yerine ilk tutarı (5.000 ₺) gösteriyordu.~~

8. ✅ ~~**Varlıkta elde olandan fazlası satılabiliyor.** 📱 100 EUR'dan 150 EUR satış kabul edildi; −50 EUR'luk varlık listeden kayboldu ([assets/trade.tsx](../apps/mobile/src/app/assets/trade.tsx)).~~ — **Düzeltildi:** satışta eldeki miktar gösteriliyor ('Elinde 50 lot'), fazlası girilince 'daha fazlası satılamaz' + Kaydet kapalı; 'Tümünü sat' kısayolu eklendi. Telefonda THYAO ile doğrulandı.

### Çalışmayan butonlar: await edilmeyen Drizzle sorguları

9. ✅ ~~**Ortak kök neden:** Drizzle sorguları tembel (`await`/`.then` olmadan çalışmaz). Aşağıdaki handler'lar sorguyu döndürüyor ama çalıştırmıyor, butona basınca hiçbir şey olmuyor:~~ — **Düzeltildi:** 8 handler'ın hepsi artık sorguyu await ediyor. Telefonda: Geri yükle (deleted_at → null), Turkcell kuralında Duraklat/Oluşturma/Hatırlatma/Sıklık değişti, maaş günü 15→20→15 kaydedildi, AI onayı kapatılıp açıldı (0/1), Yakıt gizlendi/gösterildi, öğrenilen kural silindi, Sor 'Temizle' 6→0 mesaj, Koç 'Yoksay' kartı dismissed yaptı.
   - ~~📱 Son silinenler → **"Geri yükle"** (işlem, hedef, cüzdan): [deleted.tsx:57,65,72](../apps/mobile/src/app/deleted.tsx#L57)~~
   - ~~📱 Tekrar kuralı → **Sıklık, Oluşturma, Hatırlatma, Duraklat**: [recurring/[id].tsx:39-68](../apps/mobile/src/app/recurring/[id].tsx#L39-L68)~~
   - ~~📱 Tercihler → **Maaş günü, Ay başlangıç günü** (20 seçildi, 15'te kaldı): [preferences.tsx:29](../apps/mobile/src/app/settings/preferences.tsx#L29)~~
   - ~~📱 AI ve gizlilik → **"AI özellikleri" anahtarı kapanmıyor.** Kullanıcı AI onayını geri çekemiyor; **KVKK sorunu**: [settings/ai.tsx:32](../apps/mobile/src/app/settings/ai.tsx#L32)~~
   - ~~📱 Kategoriler → **Gizle / Göster**: [categories/index.tsx:40](../apps/mobile/src/app/categories/index.tsx#L40)~~
   - ~~📱 Öğrenilen kurallar → **Sil**: [categories/rules.tsx:36](../apps/mobile/src/app/categories/rules.tsx#L36)~~
   - ~~📱 Finage'a Sor → **Temizle**: [ask.tsx:64](../apps/mobile/src/app/ask.tsx#L64)~~
   - ~~🧾 Koç → **Yoksay**: [coach/index.tsx:47](../apps/mobile/src/app/coach/index.tsx#L47)~~

10. ✅ ~~**`Alert.prompt` Android'de yok.** 📱 Şunlar Android'de sessizce hiçbir şey yapmıyor:~~ — **Düzeltildi:** Alert.prompt yerine her platformda çalışan /text-prompt sheet'i (askText) eklendi. Telefonda ad 'Ece' → 'Ece Test' → 'Ece', kategori 'Spor' eklendi ve 'Spor & Fitness' olarak yeniden adlandırıldı. **Ek bulgu ve düzeltme:** kategori listesi `systemKey NOT IN (...)` yüzünden kullanıcı kategorilerini (systemKey NULL) hiç göstermiyordu; `or(isNull, notInArray)` ile düzeltildi.
    - ~~**Adını değiştirme** ([preferences.tsx:35](../apps/mobile/src/app/settings/preferences.tsx#L35))~~
    - ~~**Kategori ekleme** ve **yeniden adlandırma** ([categories/index.tsx:42,50](../apps/mobile/src/app/categories/index.tsx#L42))~~

### Bağlanmamış özellikler

11. ✅ ~~**Mobil uygulama sunucudaki AI'ı hiç çağırmıyor.** 🌐🧾~~ — **Düzeltildi:** src/lib/ai.ts istemcisi eklendi (onay kontrolü, kota önbelleği, hata eşlemesi). Yazarak ekleme: yerel ayrıştırıcı anlamazsa parse_transaction → telefonda 'altı yüz elli lira' cümlesi −650 ₺ Yeme-İçme/Dün olarak doldu, sayaç 0/15 → 1/15. Finage'a Sor: sunucunun araç döngüsü telefondaki yerel araçlarla (harcama, işlem, karşılaştırma, limit, hedef, net varlık, abonelik, yaklaşan) çalışıyor; 'Altınım ne kadar etti?' → '157.550,01 ₺ (gram 128.100, çeyrek 29.450)'. Premium durum ekranı kotaları sunucudan gösteriyor. Fiş AI yedeği 14. maddede. Haftalık özet/limit/hedef planı yerel hesaplamayla kalıyor (AI zorunlu değil).
    - ~~`/api/ai/*` canlıda çalışıyor (normalize_subscription "Netflix" döndü, kota uç noktası çalışıyor).~~
    - ~~Ama mobilde `api()` sadece borç linki ve veri silmede kullanılıyor.~~
    - ~~Yazarak ekleme yalnızca yerel regex ([parse-entry](../apps/mobile/src/domain/parse-entry.ts)); anlaşılmayan metin AI'a gitmiyor.~~
    - ~~"Finage'a Sor" sabit "AI bağlantısı kurulunca…" mesajı veriyor; fiş için AI yedeği yok.~~
    - ~~Haftalık özet, limit planı ve hedef planı AI'sız.~~
    - ~~"Bu ay 0/15 AI kaydı" sayacı hiç artmıyor.~~
    - ~~Sunucu kotaları (ask 3, buy 1, receipt 3) uygulamada hiç gösterilmiyor.~~

12. ✅ ~~**Varlık fiyatları hiç güncellenmiyor.** 🌐🧾~~ — **Düzeltildi:** PriceSync açılışta ve uygulama öne gelince (saatte en fazla bir) eldeki varlıkların fiyatını /api/prices'tan çekip prices tablosuna yazıyor; alım/satım ekranı da açılınca o kodu çekiyor. Telefonda USD 49,98 ₺ (1.500 USD → 74.970 ₺), gram altın 6.543,75 ₺ geldi; EUR alım ekranında birim fiyat 55,86 ₺ doldu. TEFAS/BIST sunucuda yok, onlar elle/son işlem fiyatında kalıyor.
    - ~~`/api/prices` canlı veri veriyor (USD 49,98 ₺, TCMB), ama mobil `prices` tablosuna sadece demo veri yazılıyor.~~
    - ~~Yeni eklenen EUR'da birim fiyat boş geldi; demo'da dolar hâlâ 43 ₺.~~
    - ~~Çevrimdışı bandı "fiyatlar bağlantı gelince güncellenir" diyor, ama güncelleyen bir kod yok.~~

13. ✅ ~~**Yedekten geri yükleme yok.** 🧾 [onboarding/restore.tsx:64](../apps/mobile/src/app/onboarding/restore.tsx#L64) `onPress={() => {}}`.~~ — **Düzeltildi:** geri yükleme yazıldı: .finage dosyası seçiliyor (ya da telefondaki yedek kendiliğinden bulunuyor), cihazdaki kod veya girilen kurtarma koduyla açılıp özet gösteriliyor, tablolar ortak kolonlarla aktarılıyor. Telefonda: yedek alındı → 4 işlem silinip ad değiştirildi → geri yükleme 37→41 işlem, ad geri geldi; yanlış kod 'wrong_code' ile reddedildi. Otomatik yedek uygulama arka plana geçince günlük alınıyor (test edildi, son 3 dosya tutuluyor; dosya klasörü Android cihaz yedeğiyle Google hesabına taşınıyor). Yedekleme/onboarding/silme ekranlarının metinleri buna göre düzeltildi; 'Tüm verileri sil' yerel yedekleri de siliyor.
    - ~~Alınan şifreli yedekler hiçbir şekilde açılamıyor.~~
    - ~~"Otomatik yedekleme · Her gün" anahtarı sadece ayar kaydediyor, yedek tetikleyen bir kod yok.~~
    - ~~Onboarding'deki "Yedeklemeyi aç" Google oturumu açmadan sadece ayarı değiştiriyor.~~
    - ~~"Tüm verileri sil" ekranı Drive yedeklerinin silineceğini söylüyor, ama Drive'a dokunulmuyor.~~

14. ✅ ~~**Fiş tarama gerçek OCR çıktısında tutarı bulamıyor.** 📱 Test fişinin ham ML Kit çıktısında etiketler ve tutarlar **ayrı satırlarda** ("TOPLAM" / "*565,35"). [receipt.ts](../apps/mobile/src/domain/receipt.ts) ikisinin aynı satırda olmasını bekliyor:~~ — **Düzeltildi:** Android OCR modülü ML Kit satırlarını dikey konuma göre fiziksel satırlarda birleştiriyor (APK yeniden derlenip kuruldu); JS ayrıştırıcı ayrı satıra düşen fiyatları önceki etiketle birleştiriyor, boşluklu tarihleri ('08.11. 2026') okuyor, ARA TOPLAM'ı toplam saymıyor, 'TICARET A.S.' gibi ekleri siliyor. Telefonda test fişi: MIGROS · 565,35 ₺ · KDV 56,54 · 08.11.2026 14:32 · 5 kalem; kayıt oluştu. Önizlemede Mağaza ve Tutar düzenlenebiliyor, toplam yoksa uyarı çıkıyor (248,90 ₺ elle girildi). OCR hatasında kullanıcıya uyarı gösteriliyor. AI yedeği (parse_receipt) bağlandı; Vercel loglarında Gemini'nin şemayı reddettiği görüldü ('too many states'), web şeması sadeleştirildi; 9 Kas'ta production'a deploy edildi: canlıda BİM fişinden 248,90 ₺ okundu, emülatörde uygulamanın AI yedeği toplamı (24.890 kuruş) ve kategoriyi doldurdu.
    - ~~Toplam, KDV ve kalemlerin hepsi boş çıkıyor.~~
    - ~~Tarih OCR'ın eklediği boşluk yüzünden ("08.11. 2026") okunamıyor.~~
    - ~~Önizlemede tutar ve mağaza **düzenlenemiyor**: Kaydet kapalı kalıyor, kullanıcı çıkmaza giriyor.~~
    - ~~Mağaza adındaki "A.S." temizlenmiyor (regex sadece "A.Ş." arıyor).~~
    - ~~[add/receipt.tsx](../apps/mobile/src/app/add/receipt.tsx) `process()` içinde `catch` yok: OCR hata verirse kullanıcı hiçbir mesaj görmüyor.~~
    - ~~ML Kit'in satır kutuları (konum bilgisi) kullanılarak etiket ile tutar eşleştirilmeli.~~

15. ✅ ~~**"Alsam mı? → Sonra hatırlat" bildirimi hiç planlanmıyor.** 🧾 [scheduler.tsx](../apps/mobile/src/features/notifications/scheduler.tsx) `remindAt`'i hiç kullanmıyor; geçmişte "10 Kas hatırlatılacak" yazıyor ama bildirim gelmeyecek.~~ — **Düzeltildi:** planlayıcı 'later' kararlarını remindAt zamanında (sessiz saat dışına kaydırarak) bildirim olarak kuruyor. Telefonda bildirim kuyruğunda 'Hâlâ istiyor musun? Oyun konsolu · 22.000 ₺' 10 Kas 08:00'e planlanmış görüldü.

### Güvenlik ve çökme

16. ✅ ~~**`finage://demo` production'da tüm veriyi siliyor.** 🧾~~ — **Düzeltildi:** /demo artık sadece onboarding tamamlanmamışken (gerçek veri yokken) demo yüklüyor, kurulu telefonda ana ekrana dönüyor; dev/seed ve dev/first production'da çalışmıyor (__DEV__). Telefonda finage://demo açıldı, 42 işlem yerinde kaldı.
    - ~~[app/demo.tsx](../apps/mobile/src/app/demo.tsx) `__DEV__` kontrolü olmayan `dev/seed`'i dışa aktarıyor.~~
    - ~~Bir web sayfası, QR kod ya da mesajdaki link kullanıcının tüm kayıtlarını silip demo veri yüklüyor.~~
    - ~~`dev/first` ve `dev/seed` de production'da korumasız.~~

17. ✅ ~~**`dev/first` geçersiz parametreyle çöküyor.** 📱 `finage://dev/first?table=yok` → "right operand of 'in' is not an object" render hatası.~~ — **Düzeltildi:** parametre/tablo geçersizse ana ekrana dönüyor; telefonda 'table=yok' ile çökme olmadı.

### Gösterim ve navigasyon

18. ✅ ~~**Toast'lar çoğu ekranda görünmüyor.** 📱 `ToastHost` sadece ana ekran, işlem detayı ve onboarding bildirim ekranında var. Mesaj başka ekrandan tetiklenince arkadaki ekranda çiziliyor, kullanıcı görmüyor. Görünmeyenler:~~ — **Düzeltildi:** ekran başına ToastHost yerine kökte tek global host (iOS'ta FullWindowOverlay içinde). Telefonda Premium 'Satın alma… açılacak' ve Kurtarma kodu 'Kopyalandı' toast'ları artık ekranda görünüyor; işlem silme toast'ı ve 'Geri al' çalışıyor.
    - ~~Premium "Satın alma, mağaza ürünleri yayına alınınca açılacak": butona basınca hiçbir tepki yok.~~
    - ~~Kurtarma kodu "Kopyalandı".~~
    - ~~Ayrıca limit önerisi, abonelik iptali, lens, Alsam mı?, yedek hatası, taksit silme toast'ları (toplam 10 ekran).~~

19. ✅ ~~**Koç'taki kayıtlı öneri kartları var olmayan rotaya gidiyor.** 📱 `/coach/insight/<id>` → "Unmatched Route" ([coach/index.tsx:84](../apps/mobile/src/app/coach/index.tsx#L84)).~~ — **Düzeltildi:** coach/insight/[id] ekranı yazıldı (başlık, metin, faydalı mıydı → feedback, aksiyon → acted, Yoksay → dismissed; açılınca seen). Telefonda test kartı açıldı: status seen, 'Evet' → feedback 1, 'Limit koy' limit formunu açıp status acted yaptı (test kartı silindi).

20. ✅ ~~**"Finage'a Sor": varlık soruları harcama olarak yanıtlanıyor.** 📱 Koç'ta hazır öneri olarak sunulan "Altınım ne kadar etti?" sorusuna cevap "Bu ay 28.173 ₺ harcadın, 11 işlem" ([domain/ask.ts](../apps/mobile/src/domain/ask.ts)).~~ — **Düzeltildi:** yerel cevaplayıcı artık sadece harcama sorularını (harca/ödedim/verdim/neye…) alıyor; varlık/hedef/abonelik/limit/borç soruları AI'a gidiyor. Telefonda 'Kafeye ne kadar verdim?' yerelde 142 ₺, 'Altınım ne kadar etti?' AI'dan doğru cevap.

21. ✅ ~~**Abonelik tespiti taksitleri ve gelecek tarihli işlemleri abonelik sanıyor.** 📱 "Zara'e son 3 ayda her ay ~833 ₺ ödemişsin": listedeki tarihler 3 Kas, **3 Ara, 3 Oca**; bunlar 3 taksitlik tek bir alışveriş.~~ — **Düzeltildi:** tespit sorgusu taksit işlemlerini (installmentPlanId) ve bugünden sonraki işlemleri dışarıda bırakıyor. Telefonda 'Bulduklarım'dan Zara kalktı, gerçek aday Exxen kaldı.

22. ✅ ~~**Koç önerisi yanıltıcı.** 📱~~ — **Düzeltildi:** kira/fatura/abonelik/eğitim/vergi gibi aylık sabit kategoriler haftalık anomali ve 'azaldı' kartlarından çıkarıldı; pozitif kart metni kategori adını içeriyor ('X için geçen haftaya göre…'); Koç kartları aynı haftanın grafiğini gösteren Haftalık özete gidiyor (dönem kıyaslayan lens yerine). Telefonda 'Kira harcaman azaldı / 18.000 ₺ daha az' kartı kalktı, kart haftalık özeti (1/2) açtı.
    - ~~Koç'taki kart "Geçen haftaya göre 18.000 ₺ daha az harcadın" diyor; haftalık özette bunun başlığı "Kira harcaman azaldı". Koç ekranı başlığı göstermediği için kullanıcı bunu toplam harcama sanıyor (gerçek toplam fark 9.427 ₺).~~
    - ~~Aylık kira için haftalık kıyas anlamsız.~~
    - ~~Anomali kartı ("bu hafta yeme-içme arttı") lens'e gidiyor; lens Eylül → Ekim'i karşılaştırıp "%0 arttı, 4.000 ₺'den 4.000 ₺'ye çıktı" diyor.~~

23. ✅ ~~**Büyük yazı boyutunda (1.3x) manuel girişte Kaydet ekran dışında.** 📱 Tuş takımının son satırı ve Kaydet görünmüyor; kayıt yapılamıyor.~~ — **Düzeltildi:** manuel girişte tutar ve alanlar kaydırılabilir alana alındı, tuş takımı ve Kaydet sabit; tuş etiketleri en fazla 1.2x büyüyor. Telefonda 1.3x yazı boyutunda tuş takımının tamamı ve Kaydet ekranda, 125 ₺ kayıt yapıldı (test kaydı silindi, yazı boyutu 1.0'a döndü).

24. ✅ ~~**Tema ayarı uygulanmıyor.** 📱 Ayar Koyu/Sistem/Açık arasında değişip kaydediliyor, ama [theme/index.tsx:14](../apps/mobile/src/theme/index.tsx#L14) sadece sistem temasına bakıyor. Sistem koyu moduna alınınca koyu tema düzgün görünüyor.~~ — **Düzeltildi:** ThemeSync, ayarı Appearance.setColorScheme ile uygulama geneline (klavye dâhil) uyguluyor. Telefonda sistem açık temadayken 'Koyu' seçilince uygulama koyuya geçti, 'Sistem'de açığa döndü.

25. ✅ ~~**"Geri al" tekrarlayan kuralı silmiyor.** 🧾 [save-draft.ts](../apps/mobile/src/features/transactions/save-draft.ts): toast'taki "Geri al" sadece işlemi siliyor, `recurringRules` kaydı kalıyor ve her ay işlem üretmeye devam ediyor.~~ — **Düzeltildi:** Tekrar kuralı oluşturulduysa toast'taki 'Geri al' işlemle birlikte kuralı da siliyor. Telefonda 'Her ay' ile 99 ₺ kaydedilip geri alındı: işlem silindi, oluşan kural da deleted (aktif kural sayısı 3'te kaldı).

---

## 🟠 Önemli sorunlar

### Eksik işlevler
26. ✅ ~~**Cüzdan, hedef, borç ve kategori silinemiyor ya da arşivlenemiyor.** 🧾📱 Hiçbir ekranda silme yok. "Son silinenler" ekranı silinmiş hedef/cüzdanları gösterecek şekilde tasarlanmış.~~ — **Düzeltildi:** cüzdan, hedef ve borç düzenleme formlarına onaylı 'Sil' eklendi (cüzdan için işlem sayısı uyarısı); kullanıcının eklediği kategorilere 'Sil' seçeneği geldi; Son silinenler'e Borç/alacak bölümü eklendi, cüzdan geri yükleme arşivi de temizliyor, 30 gün sonra cüzdan/borç da kalıcı siliniyor. Telefonda: QA Cüzdan silindi → listeden kalktı → Son silinenler'de göründü → geri yüklendi; QA Hedef ve QA Kişi silindi, Son silinenler'de göründü, borç geri yüklendi; QA Kategori silindi (test verileri temizlendi).
27. ✅ ~~**Manuel girişte mağaza alanı yok.** 📱 Mağaza adı girilemiyor, düzeltilemiyor; yazarak eklemede "Mağaza"ya basınca mağaza alanı olmayan manuel form açılıyor.~~ — **Düzeltildi:** manuel forma (transfer dışında) 'Mağaza' satırı eklendi; yazarak eklemede 'Mağaza'ya basınca da aynı form açıldığı için mağaza artık girilip düzeltilebiliyor. Telefonda 'Şok Market' · 77 ₺ kaydedildi, merchant alanına yazıldı (test kaydı silindi).
28. ◐ **Premium satın alma bağlanmamış.** 🧾 ~~Onboarding deneme ekranı "ilk yıl 399,99 ₺" diyor, Premium sayfası 799,99 ₺.~~ — **Kısmen düzeltildi:** lansman teklifi tek bayrağa (`LAUNCH_OFFER`/`yearlyOffer`) bağlandı, iki ekran da telefonda aynı fiyatı (399,99 ₺ ilk yıl, sonra 799,99 ₺) gösteriyor; satın alma toast'ı artık görünüyor (18. madde). **Açık:** gerçek satın alma RevenueCat anahtarları ve yayındaki mağaza ürünleri gerektiriyor ([premium/index.tsx](../apps/mobile/src/app/premium/index.tsx)).
29. ✅ ~~**Borç detayında "Döküm · PDF" satırının `onPress`'i yok.** 📱 Ölü satır. Borç formundaki "Birim" sabit TRY, seçilemiyor.~~ — **Düzeltildi:** Döküm satırı bağlandı: kişinin tüm kayıt ve ödemelerini, kalanı ve vadeyi içeren metin dökümü paylaşım menüsüyle gönderiliyor (uygulamada PDF motoru yok; expo-print eklenirse PDF'e çevrilebilir). 'Birim' satırı bilgi amaçlı 'Para birimi · TRY' oldu. Telefonda Mert dökümü doğru üretildi.
30. ✅ ~~**Sessiz saatler değiştirilemiyor.** 🧾 Sadece gösteriliyor.~~ — **Düzeltildi:** Sessiz saatler satırına dokununca 22:00–07:00 / 23:00–08:00 / 00:00–09:00 / Kapalı arasında geçiyor ve bildirim planlayıcısı bunu kullanıyor. Telefonda döngü doğrulandı.
31. ✅ ~~**"Titreşim" ayarı hiçbir şey yapmıyor.** 🧾 `expo-haptics` projede hiç kullanılmıyor.~~ — **Düzeltildi:** src/lib/haptics.ts eklendi; Titreşim ayarı ThemeSync üzerinden okunuyor, işlem kaydı/düzenleme/taksit, hedef katkısı ve borç ödemesinde hafif başarı titreşimi veriliyor. Telefonda ayar açıkken kayıtta 1 titreşim çağrısı, kapalıyken 0.
32. ✅ ~~**Güncelleme ekranı hiç tetiklenmiyor.** 🧾 Minimum sürüm kontrolü yok; App Store linki yer tutucu (`apps.apple.com/app/finage`).~~ — **Düzeltildi:** açılışta /api/health'teki minAppVersion ile sürüm karşılaştırılıyor, eskiyse güncelleme ekranı açılıyor (çevrimdışıysa engellemiyor); mağaza linkleri config'e taşındı, iOS için kimlik verilene kadar App Store araması kullanılıyor. Telefonda minAppVersion=9.0.0 taklit edilince güncelleme ekranı açıldı, normalde ana ekran. Web health uç noktası MIN_APP_VERSION env'ini döndürüyor; production'a deploy edildi, canlıda 'minAppVersion' alanı geliyor (zorunlu güncelleme için Vercel'de MIN_APP_VERSION ayarlanması yeterli).

### Mantık ve tutarlılık
33. ✅ ~~**Dönem etiketi ekrandan ekrana farklı.** 📱 Maaş günü 25 iken Ana ekran ve Limitler "Ekim 2026" gösteriyor (bugün 8 Kasım). Menü, Cüzdanlar, Borç ve Raporlar takvim ayını kullanıyor. "25 Eki – 24 Kas" gibi aralık göstermek daha anlaşılır olur ([period.ts:42](../apps/mobile/src/domain/period.ts#L42)).~~ — **Düzeltildi:** maaş günü bazlı dönemlerde etiket gerçek aralığı gösteriyor ('25 Eki – 24 Kas'), takvim ayında 'Kasım 2026'; anlık bakiye ekranları (Menü, Cüzdanlar, Borç, Varlıklar) 'Bugün' diyor. Telefonda ay başlangıcı 25 iken Ana ekran/Limitler '25 Eki – 24 Kas', diğerleri 'Bugün' gösterdi. Bu testte yeni bir hata bulundu (ay başlangıcı değişince saklı period_key yenilenmiyordu) → aşağıda 33a.
33a. ✅ ~~**(Yeni bulgu) Ay başlangıç günü değişince ana ekran ve limitler boşalıyordu.**~~ 📱 İşlemlerde `period_key` kayıt anında saklanıyor; ay başlangıç günü değişince yenilenmiyordu (9. madde düzeltilince ayar kaydedilir hâle geldiği için ortaya çıktı). — **Düzeltildi:** `rekeyPeriods` ay başlangıcı değişince tüm işlemlerin dönem anahtarını yeniden hesaplıyor; telefonda Tercihler'den 25 → 1 yapıldı, ana ekran dolu kaldı ve toplam aynı.
34. ✅ ~~**Menü'deki cüzdan toplamı Cüzdanlar ekranından farklı hesaplanıyor.** 🧾 `adjustment` işlemleri ve döviz transferindeki `toAmountMinor` hesaba katılmıyor.~~ — **Düzeltildi:** 1. madde ile birlikte; cüzdan toplamı artık useWalletsWithBalance'tan (transfer/adjustment dâhil).
35. ✅ ~~**Hedefe katkı, borç ödemesi ve varlık alım/satımı cüzdan bakiyesine yansımıyor.** 📱 Hedefe Enpara'dan 33.000 ₺ eklendi, Enpara 29.550 ₺'de kaldı.~~ — **Düzeltildi:** recordWalletMove eklendi: çıkışlar hedefsiz transfer, girişler düzeltme (adjustment) olarak cüzdana yazılıyor, raporlarda harcama/gelir sayılmıyor. Hedef katkısı, borç ödemesi (yeni 'Hangi cüzdandan/cüzdana' seçimi) ve varlık alım/satımı bağlandı; cüzdan detayında 'Hedef: …', 'Borç ödemesi: …', '… alımı' başlıklarıyla görünüyor. Telefonda Enpara 34.550 → 33.550 → 33.050 → 32.550,20 ₺; rapor gider toplamı değişmedi (test kayıtları silindi).
36. ✅ ~~**Hedefe bağlanan cüzdan.** 📱~~ — **Düzeltildi:** hedef için cüzdan seçicisi kredi kartlarını ve başka aktif hedefe bağlı cüzdanları göstermiyor (çift sayım yok); alan adı 'Bağlı cüzdan' oldu; özet metni 'Hedeflerin için ayda toplam X ayırman gerekiyor'. Telefonda Yeni bilgisayar → Enpara bağlanınca Japonya'nın seçicisinde sadece Nakit ve Garanti Vadesiz kaldı (test bağlantısı geri alındı).
    - ~~Cüzdanın tüm bakiyesi "biriken" sayılıyor; aynı cüzdan iki hedefe bağlanırsa para iki kez sayılır.~~
    - ~~Kredi kartı da bağlanabiliyor.~~
    - ~~Alanın adı "cüzdan / varlık" ama listede varlık yok.~~
    - ~~"Ayda toplam 89.600 ₺ ayırıyorsun" aslında "ayırman gereken" tutar.~~
37. ✅ ~~**Hedef tarihi ve borç vadesi seçicisi sadece 120 gün ileri gidiyor.** 📱 Hedefler genelde yıllarca sürer (demo'da Haziran 2027 hedefi var).~~ — **Düzeltildi:** tarih seçici ay ay gezilen bir takvime çevrildi; vade/hedef tarihi yarından 10 yıl sonrasına kadar seçilebiliyor (yıla dokununca bir yıl ileri). Telefonda hedef tarihi Kasım 2028 seçildi, geçmiş aylara gidilemedi.
38. ✅ ~~**Aynı kategoriye birden fazla limit eklenebiliyor.** 📱 İki ayrı "Market" limiti oluştu.~~ — **Düzeltildi:** aynı kategori (ya da toplam) için aktif limit varsa formda 'zaten X ₺ limitin var; kaydedersen o limit güncellenir' uyarısı çıkıyor ve kayıt yeni limit eklemek yerine mevcut limiti güncelliyor. Telefonda Market için 9.000 ₺ girildi: uyarı göründü, mevcut limit 8.000 → 9.000 oldu, ikinci limit oluşmadı (sonra 8.000'e geri alındı).
39. ✅ ~~**Limit önerisi, bu ay şimdiden harcanana eşit limit verebiliyor.** 📱 "Uygula" sonrası Yeme-İçme 3.800 / 3.800 ₺: ayın 8'inde limit %100 doldu.~~ — **Düzeltildi:** öneri bu dönemde zaten harcananı hesaba katıyor (en az +%10, 100 ₺'ye yuvarlı) ve bunu satırda yazıyor. Emülatörde Yeme-İçme: eskiden 3.800 ₺ (=harcanan) önerilirken artık 4.200 ₺ · 'Bu dönem şimdiden 3.800 ₺ · 3 ay ort. 4.000 ₺'.
40. ✅ ~~**Onaylı tekrarlayan (Maaş) onayı sadece Menü → Tekrarlayanlar'da.** 📱 Vadesi gelmişken ana ekranda hiçbir işaret yok ve "Maaşa 7 gün" yazmaya devam ediyor. Otomatik kurallar doğru çalışıyor.~~ — **Düzeltildi:** vadesi gelen onaylı kurallar ana ekranın üstünde kart olarak çıkıyor ('Maaş (65.000 ₺) yattı mı? · Onayla'; birden fazlaysa 'Gör' ile Tekrarlayanlar). Emülatörde karttan Onayla → maaş işlemi oluştu, kart kayboldu, sonraki tarih 15 Ara oldu (test geri alındı).
41. ✅ ~~**Abonelik.** 📱~~ — **Düzeltildi:** katalogdan seçilen serviste tutar ve sonraki tarih kullanıcının o servise yaptığı son ödemeden öneriliyor (uydurma fiyat yok); 'Sonraki ödeme' seçilmeden Kaydet kapalı + ipucu; fiyat geçmişi 'Ödendi' yerine 'Fiyat/Başlangıç fiyatı'; hiç ödenmemiş abonelik iptali tasarruf sayılmıyor; 'İptal edilenler' bölümü ve 'Yeniden başlat'; birden fazla zam varsa bant hepsini sayıyor. Emülatörde: Exxen → 149 ₺ · 12 Kas doldu; Disney+ tarihsiz kaydedilemedi, tarihle kaydedildi; iptalde tasarruf eklenmedi, İptal edilenler'den yeniden başlatıldı; bant '2 abonelikte zam var: Netflix +%7, Spotify +%20' (test verileri geri alındı).
    - ~~Katalogdan seçince fiyat dolmuyor.~~
    - ~~Tarih seçilmeden kaydedilince bugün varsayılıyor, işlem oluşmadan "Fiyat geçmişi · Ödendi" yazıyor.~~
    - ~~Hiç ödenmemiş aboneliği iptal etmek "tasarruf" sayılıyor.~~
    - ~~İptal edilen abonelikler hiçbir yerde görünmüyor.~~
    - ~~Zam bandı sadece son zammı gösteriyor.~~
42. ✅ ~~**Yazarak ekle → Manuel / Tarih seçici açılınca klavye açık kalıyor.** 📱 Sheet'in yarısını örtüyor. Yazılan metin doğrudan "Manuel gir"e aktarılmıyor (anlaşılamayan metin ekranından aktarılıyor).~~ — **Düzeltildi:** 'Manuel gir' ve 'Fiş tara' klavyeyi kapatıyor; yazılan metin ayrıştırılabiliyorsa tutar/kategori/mağaza/tarih manuel forma doluyor, değilse not olarak aktarılıyor. Emülatörde 'dün market 450' → 450 ₺ · Market · Dün, 'arkadaşa doğum günü hediyesi' → Not; klavye kapalı (mInputShown=false).
43. ✅ ~~**Tarih seçici sadece son 45 günü gösteriyor, saat seçilemiyor.** 📱~~ — **Düzeltildi:** 37. maddedeki takvimle: geçmiş modda bugüne kadar tüm tarihler (10 yıl geriye), Bugün/Dün kısayolları ve 'Saat SS:DD' ayarı var. Telefonda 3 ay geri gidilip 15 Ağustos 09:30 seçildi.
44. ✅ ~~**Düzenleme modu.** 📱 Sheet başlığı "Yeni kayıt" kalıyor; Taksit ve Tekrar seçilebiliyor ama kaydederken yok sayılıyor.~~ — **Düzeltildi:** düzenleme modunda başlık 'Kaydı düzenle', Taksit ve Tekrar satırları gizli (sadece yeni kayıtta). Emülatörde Sinema kaydının düzenleme ekranında doğrulandı.
45. ✅ ~~**Taksit + Tekrar birlikte seçilince tekrar sessizce yok sayılıyor.** 📱 Kural sayısı değişmedi. Taksitli kayıt ve taksit silme toast'larında "Geri al" yok.~~ — **Düzeltildi:** taksit seçiliyken Tekrar 'Taksitte olmaz' olup kilitleniyor, tekrar seçiliyken Taksit kilitli; taksitli kayıt toast'ında 'Geri al' tüm taksitleri ve planı siliyor. Emülatörde 600 ₺ × 2 taksit kaydedilip geri alındı (2/2 işlem silindi).
46. ✅ ~~**Gider eklenince ana ekran açık olan Gelir sekmesinde kalıyor.** 📱 Kullanıcı yeni kaydını görmüyor.~~ — **Düzeltildi:** ana ekran sekmesi store'a taşındı; kayıt yapılınca sekme kaydın türüne geçiyor. Emülatörde Gelir sekmesindeyken gider kaydedildi → sekme Gider oldu, yeni satır görünür.
47. ✅ ~~**"Alsam mı?".** 📱~~ — **Düzeltildi:** 'Kalan' gerçek değeriyle gösteriliyor; öneri kartındaki 'Yoksay' kartı gizliyor; taksit zaten seçiliyse '3 taksit' alternatifi çıkmıyor; 'Aldım' kararı kaydedip gider formunu ürün adı, tutar ve taksitle hazır açıyor. Emülatörde Kulaklık · 3.000 ₺ · 3 taksit: 'Kalan −12.473 → −13.473 ₺', Aldım → manuel form Kulaklık / 3.000 / 3 taksit.
    - ~~"Kalan 0 ₺ → −44.140 ₺": başlangıç 0'a sabitlenmiş, sonuç gerçek negatif kalanla (−12.473 ₺) hesaplanmış.~~
    - ~~"Aldım" gider kaydı oluşturmuyor.~~
    - ~~Zaten seçili olan 3 taksit alternatif olarak öneriliyor.~~
    - ~~Sonuç ekranındaki "Yoksay" boş bir fonksiyon.~~
48. ✅ ~~**"Kartı öde" kaynak olarak Nakit'i seçiyor.** 📱 Nakit'in bakiyesi zaten −24.812 ₺.~~ — **Düzeltildi:** 'Kartı öde' kaynak olarak en yüksek bakiyeli banka hesabını seçiyor. Emülatörde Garanti Bonus → Nereden: Enpara (Nakit değil).
49. ✅ ~~**Negatif "Kalan"da "Günde 0 ₺ harcayabilirsin" yazıyor.** 📱 Bütçe aşımı açıkça söylenmeli; nakit bakiyesi eksiye düşünce de uyarı yok.~~ — **Düzeltildi:** kalan eksideyse ana ekran 'Bütçeyi X ₺ aştın · Maaşa N gün' diyor; nakit/banka bakiyesi eksiye düşünce Cüzdanlar'da kırmızı 'Eksi bakiye · kontrol et'. Emülatörde ikisi de görüldü.
50. ✅ ~~**Transferde kaynak ve hedef aynı cüzdan olabiliyor.** 📱 Nakit → Nakit transferi kaydedildi.~~ — **Düzeltildi:** cüzdan seçicisi transferde karşı taraftaki cüzdanı listelemiyor. Emülatörde Nereden: Enpara iken Nereye listesi Nakit, Garanti Vadesiz, Garanti Bonus (Enpara yok).
51. ✅ ~~**Yaklaşanlar'daki Netflix satırı aboneliği değil eski işlemi açıyor.** 📱~~ — **Hata değilmiş:** satır `/subscriptions/<id>`'ye gidiyor; emülatörde Yaklaşanlar'daki Netflix satırı abonelik detayını ('İptal ettim') açtı. İlk testteki gözlem, test aracımın arkadaki ana ekran satırına basmasından kaynaklanmıştı.
52. ✅ ~~**Bildirim zamanlaması Android'de gecikiyor.** 📱 15 sn'ye zamanlanan bildirim yaklaşık 1 dk sonra geldi; `SCHEDULE_EXACT_ALARM` izni yok.~~ — **Bilinçli olarak değiştirilmedi:** Google Play, alarm uygulaması olmayanlara SCHEDULE_EXACT_ALARM/USE_EXACT_ALARM iznini kısıtlıyor ve Android 14+'ta kullanıcı onayı gerekiyor; gün bazlı hatırlatmalar (son ödeme, abonelik, vade) için birkaç dakikalık gecikme kabul edilebilir. Sessiz saatler artık ayarlanabilir (30. madde).
53. ✅ ~~**Türkçe ekler sabit yazılmış.** 📱 Ünlü uyumu yardımcısı gerekiyor. Cihazda görülenler:~~ — **Düzeltildi:** src/domain/tr.ts (yönelme/ayrılma/bulunma/sayı iyelik eki; ünlü uyumu, kaynaştırma y/s, d/t benzeşmesi, ₺ ve sayıların okunuşu, Drive/Google gibi yabancı kelime istisnaları) eklendi ve tüm sabit ekler buna bağlandı. Emülatörde: "Ağustos 2026'da tamamlandı", "Mert'ten alacak", "Ayşe'ye borç", "%63'ü harcandı · ayın %30'u geçti", "Exxen'e son 3 ayda"; fonksiyon testleri: Zara'ya, Yeme-İçme'ye, Selin'e, Kasım'da, 14'ü, 6'sı, 25'i, 119,99 ₺'ya, Google Drive'a.
    - ~~"Zara**'e**", "Garanti Vadesiz**'ya** bağlı", "Yeme-İçme**'ya** limit koy", "Yeme-İçme**'e** limit koy" (lens)~~
    - ~~"Yeni bilgisayar**'ne** ekle"~~
    - ~~Kodda: "Ekim**'a** kadar", "Kasım**'de**", "Ayın 3**'i**"~~
54. ✅ ~~**Android'de "Face ID" yazıyor.** 📱 Güvenlik ekranı ve kilit butonu ("Face ID ile aç"). Android'de "Yüz tanıma" ya da "Biyometrik" olmalı.~~ — **Düzeltildi:** src/lib/biometric.ts platforma göre ad veriyor (iOS: Face ID/Touch ID, Android: Yüz tanıma/Parmak izi); güvenlik ekranı ve kilit ekranı bunu kullanıyor. Emülatörde 'Yöntem: Parmak izi', kodda başka 'Face ID' kalmadı.
55. ✅ ~~**Yedek paylaşımı iptal edilse de "Son yedek" zamanı kaydediliyor.** 📱~~ — **Düzeltildi:** 13. madde ile: 'Şimdi yedekle' artık telefonda gerçek şifreli yedek dosyası (Belgeler klasörü, cihaz yedeğine dâhil) oluşturuyor; paylaşım iptal edilse de yedek telefonda mevcut olduğundan 'Son yedek' doğru. Geri yükleme ekranı bu dosyayı kendiliğinden buluyor (13'te test edildi).

---

## 🟡 İyileştirmeler

56. ✅ ~~**"Hadi başlayalım" sayacı** sadece kredi kartına bakıyor; tamamlanan adım işaretlenmiyor ([home/index.tsx:110](../apps/mobile/src/app/home/index.tsx#L110)).~~ — **Düzeltildi:** sayaç üç adımı gerçek veriyle sayıyor (herhangi bir işlem, kredi kartı, hedef); tamamlanan adım tik + 'Tamamlandı'. Emülatörde dönem boşaltılınca '3/3', hedefler gizlenince '2/3' ve 'Bir hedef koy' açık (test verisi geri alındı).
57. ✅ ~~**Kuruş yuvarlaması tutarsız.** "28.173 / 45.000, Kalan 16.826" (toplamı 44.999); Market bir ekranda 1.668 ₺, diğerinde 1.669 ₺.~~ — **Düzeltildi:** tam lira gösteriminde kuruş kesilmek yerine yuvarlanıyor; limit satırlarında 'Kalan' yuvarlanmış rakamların farkı. Emülatörde Toplam 28.173 / 45.000 · Kalan 16.827 (toplam 45.000), Market 1.669 / 8.000 · Kalan 6.331; Market Raporlar'da da 1.669.
58. ✅ ~~**Kategori raporu** "6 aylık ortalama" diyor ama 3 ayın ortalaması; yarım ay tam ayla kıyaslanıyor. "Sor" ekranında da aynısı ("Bir önceki aya göre %95 az").~~ — **Düzeltildi:** kategori raporu gerçek ay sayısını yazıyor ('Son 3 ay ort.') ve devam eden ayı ortalamanın ayın bu gününe düşen payıyla kıyaslıyor; Sor'daki 'önceki aya göre' de geçen ayın aynı dönemine göre. Emülatörde Market: −%79 → 'bu noktaya göre −%30'; Sor: %95 → 'Geçen ayın aynı dönemine göre %31 az'.
59. ✅ ~~**Raporlar.** "Yıl" grafiği de 6 ay çiziyor. Karşılaştırmadaki ay sekmeleri içeriği değiştirmiyor; hangi ayların karşılaştırılacağı seçilemiyor. "50 ₺ · bunun %100'ü fiyat artışı" yüzdesi yanıltıcı.~~ — **Düzeltildi:** 'Yıl' grafiği Ocak'tan bu aya kadar tüm ayları çiziyor; karşılaştırmada ay çifti seçilebiliyor (Eyl→Eki, Ağu→Eyl…), ay sekmeleri o ayın kategori toplamlarını gösteriyor; yanıltıcı yüzde yerine 'fiyat etkisi +160 ₺, miktar etkisi −110 ₺'. Emülatörde üçü de doğrulandı.
60. ✅ ~~**Lens.**~~ — **Düzeltildi:** mağaza satırında binlik ayırıcı ('Sepet 3.960 ₺ → 4.040 ₺'); değişmeyen sepet/alışveriş sayısı için 'aynı kaldı'; Evet/Hayır ayarlarda (lens_feedback) saklanıyor ve tekrar sorulmuyor; 'Bildir' geri bildirim ekranını hazır metinle açıyor; limit butonu kategoriyi seçili açıyor. Emülatörde hepsi doğrulandı (Market'e limit koy → Kategori: Market; Bildir → 'Öneri hatalı: Yeme-İçme (Eylül → Ekim)').
    - ~~"Sepet 3960 → 4.040 ₺" (ilk sayıda binlik ayırıcı yok); "alışveriş sayın 0 arttı" ifadesi bozuk.~~
    - ~~Evet / Hayır / Bildir hiçbir yere kaydedilmiyor.~~
    - ~~Limit butonu kategoriyi doldurmadan boş form açıyor.~~
61. ✅ ~~**Haftalık özet** grafik etiketi "18.8..." diye kesiliyor; başlık "Son 4 hafta · Toplam" ama büyük rakam bu haftanın toplamı.~~ — **Düzeltildi:** grafik sütunları esnek genişlikte ve değer küçülerek sığıyor ('18.800' tam görünüyor); başlık 'Son 4 hafta · haftalık toplamlar'. Emülatörde doğrulandı. Bu testte yeni bulgu → 61a.
61a. ✅ ~~**(Yeni bulgu) Pazartesi 'Haftalık özet' yeni başlayan boş haftayı gösteriyordu.**~~ 📱 Pazartesi 09:00 bildirimi 'özetin hazır' derken ekran 9–15 Kas (0 ₺) gösteriyordu. — **Düzeltildi:** özet ekranı son tamamlanan haftayı gösteriyor, başlıklar 'Önceki haftadan az/fazla harcadın'. Emülatörde (Pazartesi) '2–8 Kas haftan · 9.373 ₺' göründü; Koç'taki canlı öneriler içinde bulunulan haftada kaldı.
62. ✅ ~~**Dışa aktar.**~~ — **Düzeltildi:** tarih aralığı seçilebiliyor (Tümü/Bu yıl/Son 12 ay/Bu ay), türler Türkçe (gider/gelir/transfer/düzeltme, alış/satış), transferlerde 'hedef_cuzdan' kolonu, yeni 'Planlar' seçeneği hedef/abonelik/limit/tekrarlayan kuralları da aktarıyor, borç/alacak varsayılan açık. Biçim CSV olarak kaldı (Excel uyumlu, tek biçim). Emülatörde 'Bu ay' ile yalnız Kasım satırları ve tüm bölümler içeren dosya üretildi.
    - ~~Tarih aralığı ve biçim sabit.~~
    - ~~Tür alanları İngilizce ("expense").~~
    - ~~Transferlerde hedef cüzdan yazmıyor.~~
    - ~~Hedef, abonelik, limit ve tekrarlayan kurallar aktarılmıyor; borçlar varsayılan olarak kapalı.~~
63. ✅ ~~**Filtre ekranına giriş gizli** (başlık yazısına dokunma). Gelecek ay (Aralık) seçilebiliyor, yıl seçimi yok.~~ — **Düzeltildi:** ana ekran başlığında dokunulabilir olduğunu gösteren '⌄' ve filtre açıkken 'Filtreyi temizle'; filtre ekranı son 12 ayı gösteriyor (gelecek ay yok, geçen yıl 'Ara 25'). Emülatörde Kafe filtresi uygulanıp başlıktan temizlendi.
64. ✅ ~~**Son silinenler** listesinde başlık "Gider" (kategori/mağaza yok). Taksit silme sheet'inin başlığı "İşlem".~~ — **Düzeltildi:** Son silinenler başlığı mağaza yoksa kategori adını gösteriyor (transfer için 'Transfer'); taksit silme sayfası mağaza → kategori → 'Taksitli işlem' sırasıyla ad gösteriyor. Emülatörde mağazasız silinen kayıt 'Yeme-İçme', taksit sayfası 'Zara · 3 taksit · 2.499,00 ₺'.
65. ✅ ~~**Limit** onaysız kaldırılıyor; "İdeal 166 ₺/gün" yerine "kalan / kalan gün" daha faydalı.~~ — **Düzeltildi:** limit kaldırma onay istiyor (38. maddeyle eklendi, 'Vazgeç' limiti koruyor); limit detayında 'İdeal X/gün' yerine 'Kalan N günde X ₺/gün'. Emülatörde Market: 'Kalan 22 günde 288 ₺/gün'.
66. ✅ ~~**Yazarak ekleme ayrıştırıcısı** "benzin" ve "maaş yattı"yı mağaza adı sanıyor; gelir varsayılan olarak Nakit'e yazılıyor.~~ — **Düzeltildi:** dolgu kelimeler (yattı, ödedim, aldım…) ve genel isimler (benzin, maaş, kira, market…) mağaza adına girmiyor; gelir kayıtlarında cümlede cüzdan yoksa banka hesabı seçiliyor. Emülatörde: 'benzin 1.250 tl' → mağaza yok, 'shell benzin 900' → Shell, 'maaş yattı 65 bin' → mağaza yok · Cüzdan: Garanti Vadesiz.
67. ✅ ~~**AI onayı yokken** soru sorulunca hem "AI gerekiyor" cevabı hem onay penceresi aynı anda çıkıyor.~~ — **Düzeltildi:** 11. maddedeki Sor akışı değişikliğiyle: onay yoksa önce onay penceresi açılıyor, cevap balonu eklenmiyor. Emülatörde onay kapalıyken AI sorusu → sadece 'Bu özellik AI kullanır' penceresi, asistan mesaj sayısı değişmedi.
68. ✅ ~~**Hisse/fon aramasında** sonuç yoksa "bulunamadı" mesajı ya da "elle ekle" seçeneği yok.~~ — **Düzeltildi:** katalogda olmayan aramada '"X" listede yok' ve 'X olarak ekle' çıkıyor (hisse BIST:, fon TEFAS:, diğerleri elle fiyatlı varlık); alım ekranı açılıyor. Emülatörde 'KONTR' hissesiyle doğrulandı.
69. ✅ ~~**Geçersiz borç linki** doğru mesajı gösteriyor ama HTTP 200 dönüyor; 404 ya da `noindex` olmalı.~~ — **Düzeltildi:** geçersiz/iptal edilmiş linkte notFound() → HTTP 404 ve aynı mesajı gösteren özel not-found sayfası (noindex). Yerel web sunucusunda: /d/yanlisid123 → 404 'Bu link artık geçerli değil', /d/ornek → 200. Production'a deploy edildi; canlıda /d/yanlisid123 → 404, /d/ornek → 200.
70. ✅ ~~**Tüm verileri sil:** İngilizce klavyeyle yazılan noktasız "SIL" kabul edilmiyor.~~ — **Düzeltildi:** onay hem 'SİL' hem noktasız 'SIL' (İngilizce klavye) ile kabul ediliyor. Emülatörde 'abc' → buton kapalı, 'SIL' ve 'sil' → açık (silme yapılmadı).
71. ✅ ~~**Boş durumlar:** Yaklaşanlar boşken açıklama yok. `subscriptions/detect` parametresiz açılınca boş beyaz ekran.~~ — **Düzeltildi:** Yaklaşanlar boşken açıklama metni var; subscriptions/detect geçersiz/parametresiz açılınca 'Bu öneri artık geçerli değil' + Tamam. Emülatörde ikisi de görüldü (Yaklaşanlar için veriler geçici gizlenip geri alındı).
72. ✅ ~~**Erişilebilirlik:** Logo ekran okuyucuya "inage" diye okunuyor.~~ — **Düzeltildi:** logo tek erişilebilir öğe (role=image, etiket 'Finage'); ekran okuyucu 'inage' yerine 'Finage' okuyor. Emülatörde Hakkında ekranında 'Finage' etiketi görüldü.
73. ✅ ~~**Paylaşım kartında** slogan logoya göre sola kaymış.~~ — **Düzeltildi:** slogan kart içinde ortalı (textAlign center). Emülatörde paylaşım kartında logo ve slogan ortalı göründü.
74. ✅ ~~**Yazı boyutu değişince** (activity yeniden oluşturulunca) ana ekran bir an boş "0,00 ₺ Harcanan" gösteriyor.~~ — **Düzeltildi:** ana ekran, dönem satırları ilk kez yüklenene kadar rakam yerine yer tutucu gösteriyor (usePeriodData.ready artık sorgu yüklendi mi diye de bakıyor). Emülatörde yazı boyutu değişimi sırasında örneklenen karelerde '0 · Harcanan' görülmedi.
75. ✅ ~~**Dev uyarıları:**~~ — **Düzeltildi:** Reanimated uyarısının kaynağı Varlıklar ekranındaki style={{ flex: s.value }} idi (babel eklentisi '.value'yu paylaşılan değer sanıyor) → alan 'share' oldu, uyarı kalktı; liste ekranı olan yığınlara (assets, coach, debts, goals, limits, subscriptions, wallets) unstable_settings.anchor='index' eklendi, 'transparentModal first screen' uyarıları kalktı. Emülatörde log temiz; kalan tek 'index shown as modal' notu test sırasında açık modalın üstüne deep link açılmasından (geliştirme notu).
    - ~~Reanimated "shared value .value inline style" uyarısı.~~
    - ~~Router "fullScreenModal / transparentModal first screen" uyarıları (`unstable_settings.anchor` eksik).~~
    - ~~"Route index shown as modal" uyarısı.~~
76. ◐ **Destek adresi** `destek@finage.com`, ama alan adı henüz alınmamış ([config.ts](../apps/mobile/src/lib/config.ts) yorumu). — **Kısmen:** adres tek yerde toplandı (`SUPPORT_EMAIL`, `EXPO_PUBLIC_SUPPORT_EMAIL` ile değiştirilebilir; Hakkında ve Geri bildirim bunu kullanıyor). **Karar bekliyor:** alan adı alınana kadar hangi gelen kutusunun kullanılacağı.

---

## Doğru çalışanlar (cihazda denendi)

- **İşlemler:** Manuel ekleme (tuş takımı, kategori, cüzdan, tarih, not), düzenleme, kopyalama, silme ve toast'tan "Geri al".
- **Transfer:** Bakiyeler doğru değişiyor.
- **Taksit:** Oluşturma ve "sadece bu / sonrakiler / tümü" silme seçenekleri.
- **Yazarak ekleme:** "dün market 450", "2 gün önce starbucks 142", "65 bin" doğru ayrışıyor. Anlaşılamayan metin nota aktarılıyor.
- **Hedef:** Oluşturma, katkı, tamamlama ekranı, paylaşma, düzenleme.
- **Borç:** Ekleme, düzenleme, link oluşturma (karşı taraf sayfası doğru), link iptali (sayfa "geçersiz" oluyor).
- **Limit:** Ekleme, düzenleme, kaldırma, öneriyi uygulama.
- **Abonelik:** Ekleme, tespit edileni takip etme ve yok sayma, iptal (tasarrufa ekleniyor), fiyat düzenleme ve zam bandı.
- **Kategori kuralı öğrenme:** Migros → Ev.
- **Tekrarlayan kurallar:** Otomatik kural işlem üretti; onaylı kural "Onayla" ile işlem oluşturdu.
- **Ayarlar:** Bildirim anahtarları, arka planda gizle, anonim veri anahtarı.
- **Dışa aktarma dosyası:** UTF-8 BOM, `;` ayraçlı, varlık işlemleri dâhil.
- **Görünüm ve bağlantı:** Sistem koyu temasında görünüm. Çevrimdışı bant ve borç linkinde "mesaj olarak paylaş" seçeneği.
- **Onboarding** uçtan uca (gizlilik, ad, gelir, maaş günü, ilk kayıt, bildirim, yedek, deneme); profil doğru kaydediliyor.
- **Tüm verileri sil**, AI onay ekranı ("AI'ı aç" kaydediliyor).
- **Limit uyarısı bildirimleri:** `notif_fired` kayıtları oluştu. Anlık ve zamanlı test bildirimleri geldi.
- **Web ve API:** Tüm yasal sayfalar 200; `/api/health`, `/api/prices`, `/api/ai/*`, kota çalışıyor; cron uç noktası 401 ile korunuyor.

## Test edilemeyenler (elle doğrulanmalı)

- **iOS:** Build ve simulatör kontrol aracı yok.
- **Gerçek fiş fotoğrafı:** Kamera telefonda karanlıktı; OCR üretilen bir görselle test edildi.
- **Biyometrik kilit penceresi:** Kilit ekranı doğru göründü. "Face ID ile aç"a basınca kilit görünür bir pencere ya da log kaydı olmadan açıldı (yüz tanıma kendiliğinden geçmiş olabilir). Açılışta biyometrik istem otomatik başlamıyor.
- **Bildirimlerin gerçek saatleri:** Pazartesi 09:00 haftalık özet, 21:00 günlük hatırlatma, son ödeme 2 gün önce.
- **Rehberden kişi seçme:** Sistem seçicisi.
- **Arka planda bulanıklaştırma:** Görsel kontrol.
- **Google Drive'a gerçek yükleme:** Yükleme, Android paylaşım menüsü üzerinden yapılıyor.
