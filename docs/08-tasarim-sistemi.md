# 08 — Tasarım Sistemi

| | |
|---|---|
| **Doküman** | 08 — Tasarım Sistemi |
| **Faz** | 1 → 2 → 3 (Stitch sonrası değerlerle tamamlanır) |
| **Sürüm** | 1.0 — çerçeve |
| **Durum** | 🟡 Çerçeve onaylı · değerler Faz 2–3'te |
| **Bağlı dokümanlar** | [02 Vizyon](02-urun-vizyonu-ve-strateji.md) · [04 Ekranlar](04-ekranlar-ve-akislar.md) · [09 Stitch](09-stitch-promptlari.md) |

> **Yön: Sade** (D-42) — ✅ Stitch'te onaylandı; kesin değerler Figma'daki aktarılan 2 ekrandan çıkarılır.
>
> Önceki not: **Yön: Sade** (D-42) — açık tema, beyaz kartlar, büyük ortalanmış tutar, renkler yalnızca detaylarda, **AI görünümünden uzak**. Stitch ekranları onaylandıktan sonra `⏳` alanları doldurulur; ikon seti Figma'da görsel olarak seçilir.

---

## 1. Marka

### 1.1 Kişilik
| Biz … | … ama değiliz |
|---|---|
| Sakin ve güven veren | Soğuk ve kurumsal |
| Akıllı | Karmaşık veya teknik |
| Sıcak ve destekleyici | Çocuksu veya şakacı |
| Net ve dürüst | Yargılayıcı veya korkutucu |

### 1.2 Ses tonu ve mikro metin
| Kural | ✅ | ❌ |
|---|---|---|
| "Sen" dili | "Harcamanı kaydettim." | "İşleminiz kaydedilmiştir." |
| Kısa ve eylem odaklı buton | "Limit koy" | "Bu kategori için bir limit belirleyin" |
| Hata mesajı: ne oldu + ne yapmalı | "Bağlantı yok. Kaydın telefonda, AI bağlanınca çalışır." | "Hata oluştu." |
| Boş durum öğretir | "İlk harcamanı yaz, gerisini ben hallederim." | "Veri yok." |
| Para konusunda yargısız | "Bütçeni 320 ₺ geçtin." | "Bütçenizi aştınız!" |
| Sayılar somut | "11 gün gecikir" | "Biraz gecikebilir" |

Büyük harf kullanımı: cümle düzeni ("Limit koy", "Limit Koy" değil). Türkçe İ/ı dönüşümleri `tr-TR` ile.

### 1.3 Logo ve uygulama ikonu
- ✅ **Seçilen logo (2026-11-07):** Taner'in referans görselinden uyarlandı. **F işareti** üç parçadan oluşur: kanat biçimli üst kol, yükselen **zikzak grafik bandı** (ok ucuyla biter) ve alt gövde; parçalar paralel çapraz boşluklarla ayrılır. Yazı: "inage" — **Poppins SemiBold**, harf aralığı −%1.
- **Renk:** F her zaman düz **#EF233C** (gradyan yok). Yazı açık zeminde **#111217**, koyu zeminde **#FFFFFF**.
- **Oran:** F yüksekliği = yazı boyutunun 1,12 katı; tabanı satır tabanının 0,22 em altına iner; F ile yazı arası 0,09 em.
- **AI ikonu:** F işareti (tek renk, ikon rengi değişkenine bağlı) — Koç sekmesi ve AI bağlamlarında ✦ yerine kullanılır. Figma: `icon/isilti` bileşeni ve kapsül bar.
- **Uygulama ikonu:** koyu zemin (#111217) + kırmızı F (işaret, ikonun %56'sı).
- **Figma bileşenleri:** `Logo / Açık`, `Logo / Koyu`, `Logo / İşaret`, `Uygulama İkonu / Koyu` (+ Kırmızı, Açık alternatifleri). En küçük kullanım: yatay logo 24 px, ikon 29 px.
- **Dışa aktarım çerçeveleri (PNG):** `ios-icon-1024` (köşesiz kare; maskeyi iOS uygular) · `android-adaptive-foreground-432` (işaret 264 px güvenli alanda) · `android-adaptive-background-432` (#111217) · `android-monochrome-432` (beyaz) · `play-store-512` · `splash-icon-1024` (şeffaf, açılış ekranı #111217 / açık temada #F2F4F7 zemin).

---

## 2. Tasarım ilkeleri

1. **Sayı kahramandır.** Ana tutarlar büyük, net, sabit genişlikli rakamlarla.
2. **Ekran başına tek birincil aksiyon.**
3. **Başparmak bölgesi.** Sık aksiyonlar alt yarıda; [+] her yerden erişilebilir.
4. **Renk anlam taşır.** Marka kırmızısı (#EF233C) yalnızca aksiyon ve vurgu içindir; **hiçbir tutar kırmızı gösterilmez**. Limit uyarıları amber/turuncu + ikon + metin.
5. **AI görünür ama baskın değil.** AI içerikleri tutarlı bir imzayla ayırt edilir (§6).
6. **Sade ve reklamsız.** Bir öğe karar vermeye yardım etmiyorsa ekrandan çıkar.
7. **Boş durumlar öğretir.**
8. **Hareket minimum.** Sadece sistem geçişleri ve mikro geri bildirim (§8).

---

## 3. Renk

### 3.1 Kaynak
⏳ **Marka renkleri Taner tarafından verilecek** (hex). Stitch'teki 3 yön bu renklerle üretilir; seçilen yöne göre aşağıdaki semantik token'lar doldurulur.

| Girdi | Değer |
|---|---|
| Birincil marka rengi | `#EF233C` (canlı kırmızı) — aksiyon ve vurgu, noktasal |
| Koyu nötr | `#111217` |
| Açık nötr | `#DFE5EB` (soğuk gri ailesi) |
| Para renkleri | Gider nötr/grafit · gelir yeşil · limit uyarısı amber/turuncu · kayıp koyu turuncu — **hiçbir tutar kırmızı değil** |

### 3.2 Semantik token'lar (açık / koyu)
| Token | Kullanım | Açık | Koyu |
|---|---|---|---|
| `bg/canvas` | Ekran arka planı | ⏳ | ⏳ |
| `bg/surface` | Kart | ⏳ | ⏳ |
| `bg/surface-raised` | Alt sayfa, modal | ⏳ | ⏳ |
| `bg/inverse` | Toast | ⏳ | ⏳ |
| `text/primary` · `secondary` · `tertiary` · `inverse` | Metin hiyerarşisi | ⏳ | ⏳ |
| `border/subtle` · `strong` | Ayraç, giriş alanı | ⏳ | ⏳ |
| `brand/primary` · `on-primary` · `primary-subtle` | Birincil buton, seçili durum | ⏳ | ⏳ |
| `ai/accent` · `ai/surface` · `ai/gradient` | AI imzası (§6) | ⏳ | ⏳ |
| `money/income` | Gelir (yeşil ailesi) | ⏳ | ⏳ |
| `money/expense` | Gider (nötr — kırmızı değil) | ⏳ | ⏳ |
| `money/positive` · `negative` | K/Z, değişim | ⏳ | ⏳ |
| `status/success` · `warning` · `danger` · `info` | Limit eşikleri, hata | ⏳ | ⏳ |
| `focus/ring` | Klavye/erişilebilirlik odağı | ⏳ | ⏳ |

### 3.3 Kategori renkleri
20 gider + 6 gelir kategorisi için **12 tonluk kategori paleti** (tekrar kullanılır); her ton için `fg` (ikon) ve `bg` (zemin) çifti, açık ve koyu temada ayrı. Komşu kategoriler ayırt edilebilir; renk körlüğü simülasyonunda test edilir. ⏳

### 3.4 Grafik renkleri
- Tek seri: `brand/primary`
- Kategori dağılımı: kategori paleti
- Karşılaştırma: bu dönem `brand/primary`, önceki dönem `text/tertiary`
- Enflasyon lensi: fiyat etkisi / miktar etkisi için iki ayrı ton ⏳
- Limit ilerleme: < %80 `brand`, %80–100 `warning` (amber), > %100 `danger` (koyu turuncu) — her zaman ikon + metinle

---

## 4. Tipografi

| Konu | Karar |
|---|---|
| Yazı tipi | ⏳ Stitch yönüyle seçilir. Şartlar: Türkçe karakter tam desteği (ğ ş ı İ ç ö ü), **tabular rakamlar**, açık lisans (Google Fonts), değişken ağırlık. Adaylar: Inter, Plus Jakarta Sans, Manrope, DM Sans, Figtree |
| Rakamlar | Tüm tutarlarda `tabular-nums` |

| Stil | Boyut / satır yüksekliği | Ağırlık | Kullanım |
|---|---|---|---|
| `display/xl` | ⏳ (~44/52) | ⏳ | Ana tutar (Kalan, Net varlık) |
| `display/l` | ⏳ (~34/40) | | Detay tutarı, numpad |
| `title/l` | ⏳ (~28/34) | | Ekran başlığı |
| `title/m` | ⏳ (~22/28) | | Bölüm başlığı |
| `title/s` | ⏳ (~18/24) | | Kart başlığı |
| `body/l` | ⏳ (~17/24) | | Ana metin |
| `body/m` | ⏳ (~15/22) | | Liste satırı |
| `label` | ⏳ (~13/18) | | Buton, çip |
| `caption` | ⏳ (~12/16) | | Yardımcı metin |

Dinamik yazı boyutu: tüm stiller %200'e kadar ölçeklenir; `display` stilleri ekrana sığmazsa otomatik küçülür.

---

## 5. Ölçekler

| Ölçek | Değerler |
|---|---|
| Boşluk | 0 · 2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 |
| Ekran yan boşluğu | 20 |
| Köşe yarıçapı | `xs` · `sm` · `md` · `lg` · `xl` · `full` — ⏳ değerler yöne göre |
| Yükseklik (elevation) | `0` düz · `1` kart · `2` alt sayfa · `3` modal — açık temada gölge, koyu temada yüzey tonu farkı ⏳ |
| Dokunma hedefi | min. 44 × 44 pt |
| Izgara | 4 pt taban |

---

## 6. AI içeriği (imza yok)

**Karar (D-40): AI görünümünden uzak.** Işıltı ikonu, gradyan, parlama, asistan avatarı kullanılmaz. Öneri ve özetler, uygulamanın geri kalanıyla aynı sade **beyaz kartlarda** gösterilir; gerekirse küçük gri bir "Öneri" etiketi taşır. Finage bir "AI uygulaması" gibi değil, akıllı ama sakin bir finans uygulaması gibi görünür.

---

## 7. İkonografi ve görseller

- ⏳ **İkon seti görsel karşılaştırma ile seçilecek:** Figma'da aynı 24 ikon (kategoriler, sekmeler, aksiyonlar) Phosphor, Lucide ve platforma özgü setlerle yan yana gösterilir.
- Kural: tek set, tek çizgi kalınlığı ailesi; boyutlar 16 · 20 · 24 · 32.
- Kategori ikonları: kategori renginde yuvarlak/yuvarlatılmış kare zemin üzerinde.
- Abonelik servisleri: marka logoları yerine **servis baş harfi + renk** (marka logosu lisans riski); ⏳ v1.1'de değerlendirilir.
- İllüstrasyon: yalnızca onboarding ve boş durumlarda, sade ve tek stilde ⏳.

---

## 8. Hareket (minimum)

| Kullanım | Kural |
|---|---|
| Ekran geçişleri | Platformun yerel geçişleri |
| Alt sayfa / modal | Sistem varsayılanı |
| Basma geri bildirimi | Opaklık/ölçek, ≤ 100 ms |
| Kayıt kaydedildi | Hafif haptic + toast (animasyonlu ikon yok) |
| Yükleme | İskelet (skeleton); AI beklemesinde sade ilerleme göstergesi |
| Kutlama | **Yok** — başarı anları sade onay ekranı + haptic |
| Sayı animasyonu | Yok |
| Erişilebilirlik | "Hareketi azalt" açıksa geçişler anlık |

---

## 9. Bileşen kataloğu

Her bileşen Figma'da açık/koyu, tüm durumlar (varsayılan, basılı, odak, pasif, yükleniyor, hata) ve boyut varyantlarıyla; kodda aynı adla.

| Grup | Bileşenler |
|---|---|
| **Eylem** | Button (primary · secondary · tertiary · destructive × sm · md · lg; ikonlu), IconButton, FAB/AddButton ([+]), Link |
| **Giriş** | TextField, TextArea (doğal dil), SearchField, AmountInput + Numpad, Select/Picker satırı, DateField, Switch, Checkbox, Radio, SegmentedControl, Chip, FilterChip, Stepper (taksit), OTP/PIN Input |
| **Gösterim** | AmountDisplay (birim, işaret, renk), Badge (Premium, AI, durum), Tag, Avatar, CategoryIcon, MerchantMark, ProgressBar (limit eşikleri), ProgressRing (hedef), Divider, KeyValueRow |
| **Liste** | ListItem, TransactionRow, WalletRow, AssetRow, DebtRow, SubscriptionRow, LimitRow, SectionHeader (günlük toplamlı), SwipeActions |
| **Kart** | Card, SummaryCard (ay özeti), InsightCard (AI), DigestStoryCard, GoalCard, WalletCard, NetWorthCard, UpcomingPaymentCard, BuyResultBlock, PaywallPlanCard, ShareCard |
| **Sohbet** | ChatBubble (kullanıcı · Finage), ChatInlineCard (sayı · grafik · liste), SuggestedQuestionChip, TypingIndicator |
| **Grafik** | BarChart, DonutChart, LineChart, Sparkline, StackedBar (enflasyon lensi), Legend |
| **Gezinme** | TabBar (aday A/B), TopBar (büyük/küçük başlık), PeriodSwitcher (ay seçici), StoryProgress |
| **Katman** | BottomSheet, Modal/Dialog, Toast (Geri al'lı), Tooltip, OfflineBanner |
| **Durum** | EmptyState, Skeleton (satır · kart · grafik), ErrorState, LockedOverlay (Premium), PermissionPrompt |

---

## 10. Erişilebilirlik

- [ ] Metin kontrastı ≥ 4.5:1, büyük metin ve ikonlar ≥ 3:1 (her iki tema)
- [ ] Dokunma hedefleri ≥ 44 × 44 pt
- [ ] Dinamik yazı %200'de taşma yok
- [ ] Renk tek başına bilgi taşımaz (limit aşımı: renk + ikon + metin)
- [ ] Ekran okuyucu: tutarlar "bin iki yüz elli lira elli kuruş" okunur; grafiklerin metin özeti var
- [ ] Odak sırası mantıklı; tüm etkileşimli öğelerin etiketi var
- [ ] "Hareketi azalt" desteklenir

---

## 11. Figma yapısı ve koda aktarım

**Değişken koleksiyonları (Figma Variables)**
| Koleksiyon | Modlar | İçerik |
|---|---|---|
| `primitives` | — | Ham renk skalası (marka tonları 50–950, nötrler), boşluk, yarıçap |
| `semantic` | Light · Dark | §3.2 token'ları → primitives'e bağlı |
| `type` | — | §4 stilleri |

**Koda aktarım**
- Figma değişkenleri → `packages/config/tokens.json` → NativeWind `tailwind.config` (renkler CSS değişkeni olarak; açık/koyu tema `dark:` ile).
- Bileşen adları Figma ↔ kod birebir (`InsightCard` ↔ `components/InsightCard.tsx`).
- Figma bileşenleri koda bağlandıkça Code Connect eşlemesi eklenir.
