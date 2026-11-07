# 09 — Google Stitch Promptları

| | |
|---|---|
| **Doküman** | 09 — Stitch Promptları |
| **Faz** | 2 — Tasarım yönü |
| **Sürüm** | 3.0 |
| **Durum** | ✅ Tamamlandı — yön onaylandı (2026-11-07) |
| **Bağlı dokümanlar** | [04 Ekranlar](04-ekranlar-ve-akislar.md) · [08 Tasarım Sistemi](08-tasarim-sistemi.md) |

## Yön: Sade

Taner'in tarifi ve referans görsele göre **tek yön**:
- **Açık tema**, sade, karmaşadan uzak, estetik.
- Renkler (**#111217**, **#DFE5EB**, **#EF233C**) yalnızca **detaylarda**.
- **AI görünümünden uzak:** ışıltı ikonu, gradyan, parlama, "akıllı asistan" süsü yok. AI içerikleri sıradan, sakin kartlardır.
- Üstte **3 öğeli bar** (sol menü · orta ikon · sağ ayarlar).
- Ana ekran: büyük ortalanmış tutar → tarih/etiket → **Gelir | Gider** seçici → gruplu beyaz kartlarda liste.

## Kullanım
1. Stitch → **App (mobile)** → yeni proje `Finage – Sade`.
2. İlk mesaj: **§1 Stil** + **§2 S1 Ana ekran** (birlikte yapıştır).
3. Sonra aynı projede S2 → S6'yı sırayla gönder (her birinin başında "Same style as the home screen." yazıyor).
4. Beğenmediğin noktayı kısa düzeltme mesajıyla iste (§3).

---

## 1. Stil (ilk mesajın başına)

```
App: "Finage" — a simple personal finance app for Turkey (income, expenses, assets, goals).
Native mobile app, iPhone 15 frame (393x852). ALL UI TEXT IN TURKISH. Money format: 23.750,00 ₺.

STYLE — SIMPLE, CALM, AESTHETIC, LIGHT THEME
- Canvas: very light cool gray (a light tint of #DFE5EB, around #F2F4F7). Content sits in WHITE rounded cards (16px radius),
  no borders, no shadows or an extremely subtle one.
- Text: #111217. Secondary text: mid gray. Generous spacing, clean alignment, nothing decorative.
- Font: one clean neutral sans-serif (Inter or SF Pro style), tabular figures.
- Money style: the integer part in #111217, the decimals and "₺" in lighter gray (e.g. "−1.284" dark + ",50 ₺" light).
- Category tags: a tiny colored rounded square with "#" inside + category name in small gray text (e.g. "# Market").
- Brand colors ONLY as small details:
  · #EF233C (red): the add button, selected/checked toggles, a due-soon date, the active small indicator. Never for amounts.
  · #DFE5EB: segmented control track, dividers, inactive toggles.
  · #111217: primary text, icons.
- NO "AI look": no sparkles, no gradients, no glow, no neon, no robot/assistant visuals, no chat bubbles on the home screen.
- Very few icons; simple outline style.
- Top bar with exactly 3 items: left a small round "⋯" menu button, center a simple trend-line icon (reports/coach),
  right a settings gear icon.
```

---

## 2. Ekranlar

### S1 — Ana ekran
```
SCREEN: Home.
- Top bar (3 items): left "⋯" round button, center trend-line icon, right settings gear.
- Big centered amount: "23.750" dark + ",00 ₺" light gray, very large.
- Under it, small centered gray text: "Kasım 2026 · " + bold "Kalan".
- One small centered line under that: "Günde 1.480 ₺ harcayabilirsin · Maaşa 8 gün" (subtle, gray).
- Segmented control (full width, #DFE5EB track, white selected pill): "Gelir" | "Gider" — "Gider" selected.
- Grouped lists. Each group has a small header with an emoji + wallet name, then a white rounded card with rows.
  Each row: title (dark, medium weight), under it date + category tag; on the right the amount (decimals lighter)
  and under it a tiny gray meta text + a small toggle/check (checked = paid, red check; unchecked = gray).

  Group "💳 Garanti Bonus":
   - "Migros" · "6 Kas  # Market" · "−1.284,50 ₺" · meta "Ödendi" · checked
   - "Zara" · "3 Kas  # Giyim" · "−833,00 ₺" · meta "Taksit 1/3" · checked
   - "Netflix" · "11 Kas  # Abonelik" (date in red = due soon) · "−279,99 ₺" · meta "Her ay" · unchecked
   - "Kart son ödeme" · "9 Kas  # Kredi kartı" (date in red) · "−12.300,00 ₺" · meta "Ekstre" · unchecked

  Group "🏦 Enpara":
   - "Kira" · "1 Kas  # Kira" · "−18.000,00 ₺" · meta "Her ay" · checked
   - "Turkcell" · "14 Kas  # Faturalar" · "−449,90 ₺" · meta "Her ay" · unchecked

  Group "👛 Nakit":
   - "Yemeksepeti" · "6 Kas  # Yeme-İçme" · "−380,00 ₺" · meta "Ödendi" · checked

- A round floating "+" button bottom-right in #EF233C with a white plus.
- No bottom tab bar.
```

### S2 — Kayıt ekle
```
Same style as the home screen.
SCREEN: Add entry (bottom sheet over the dimmed home screen).
- Segmented control "Gider | Gelir | Transfer" (Gider selected).
- Large centered amount "380,00 ₺" (decimals lighter).
- A simple single-line text field above the keypad with placeholder "Yazarak ekle: dün yemeksepeti 380".
- Simple rows in a white card: "Kategori — Yeme-İçme", "Cüzdan — Nakit", "Tarih — Dün 20:30", "Not", "Taksit — Yok", "Tekrar — Yok".
- Numeric keypad (clean, light gray keys).
- Full-width dark (#111217) button "Kaydet".
```

### S3 — Menü (sol "⋯")
```
Same style as the home screen.
SCREEN: Menu sheet opened from the "⋯" button.
- Simple list in white cards, each row: small outline icon + title + value on the right + chevron:
  Card 1: "Varlıklar — 412.600 ₺", "Cüzdanlar — 29.450 ₺", "Borç / Alacak — +3.800 ₺"
  Card 2: "Limitler — %68", "Hedefler — 2 aktif", "Abonelikler — 2.879 ₺/ay"
  Card 3: "Raporlar", "Alsam mı?"
```

### S4 — Özet ve öneriler (orta ikon)
```
Same style as the home screen. Calm, NO AI visuals (no sparkles, no gradients, no assistant avatar).
SCREEN: Reports & suggestions.
- Top: segmented "Bu hafta | Bu ay" (Bu ay selected).
- Simple bar chart in a white card: spending per week (4 bars, dark gray, current week bar #111217), total "41.250 ₺".
- Category list card: rows with category tag, amount, small percent ("# Kira 18.000 ₺ %44", "# Market 6.420 ₺ %16", "# Yeme-İçme 3.980 ₺ %10"...).
- Section header "Öneriler" then 3 plain white cards with one short sentence each and a small text button:
  "Yemek siparişi bu hafta geçen haftanın 2 katı. 2 akşam evde yemek 600 ₺ bırakır." — "Limit koy"
  "Spotify 99,99 ₺'den 119,99 ₺'ye çıktı." — "Detay"
  "Bu ay 14 kahve: 1.680 ₺." — "Limit koy"
- Footer small gray text: "Finage yatırım danışmanlığı değildir."
```

### S5 — Varlıklar
```
Same style as the home screen.
SCREEN: Assets.
- Big centered amount "412.600" + ",00 ₺" light; under it "Net varlık · +12.800 ₺ bu ay" (the change in green).
- Thin full-width allocation bar in muted tones (no gradients) with a small legend: Altın 31%, Fon 18%, Döviz 16%, Nakit 15%, Kripto 11%, Hisse 9%.
- Grouped white cards like the home screen:
  "🥇 Altın": "Gram altın · 42 gr" — "128.100,00 ₺" — meta "+%38"
  "💵 Döviz": "Dolar · 1.500 USD" — "64.500,00 ₺" — meta "+%9"
  "📈 Fon & Hisse": "AFT · 2.000 adet" — "74.200,00 ₺" — "+%21"; "THYAO · 50 lot" — "37.800,00 ₺" — "−%4"
  "₿ Kripto": "Bitcoin · 0,015 BTC" — "45.300,00 ₺" — "+%52"
- Small gray footnote "Son güncelleme: 6 Kas 18:00". Floating red "+" button bottom-right.
```

### S6 — Premium
```
Same style as the home screen. Simple, honest, no gradients.
SCREEN: Premium.
- Close "×" top-left. Title "Finage Premium". Subtitle "Daha az uğraş, daha çok biriktir."
- Simple checklist in a white card: "Sınırsız yazarak ve fişle kayıt", "Haftalık özetin tamamı", "Tüm öneriler", "Alsam mı? ve Finage'a Sor", "Gelişmiş raporlar".
- Two plan rows (radio style): "Yıllık — 799,99 ₺ · ayda 66,67 ₺ · 7 gün ücretsiz" (selected, red radio) and "Aylık — 99,99 ₺".
- Full-width dark button "7 gün ücretsiz dene". Small gray text: "Deneme bitince yıllık 799,99 ₺ yenilenir. İstediğin zaman iptal et."
- Links: "Geri yükle · Koşullar · Gizlilik".
```

---

## 3. Düzeltme mesajları

| Sorun | Mesaj |
|---|---|
| Kalabalık / süslü | "Simplify: remove decorative elements, fewer icons, more whitespace. Keep only what's listed." |
| AI havası (ışıltı, gradyan, parlama) | "Remove all AI-style visuals: no sparkles, no gradients, no glow. Plain white cards only." |
| Kırmızı fazla | "Use #EF233C only for the + button, checked toggles and due-soon dates. Nothing else red." |
| Tutar kırmızı | "Amounts must be dark (#111217) with lighter decimals, never red." |
| İngilizce metin / biçim | "All text in Turkish exactly as given. Money like 23.750,00 ₺." |
| Alt sekme çıktı | "Remove the bottom tab bar. Navigation is only the 3-item top bar and the floating + button." |

---

## 4. Sonuç (2026-11-07)

**Onaylanan ekranlar:** Ana Sayfa (Gider) · Gelir Ekranı → Figma'ya aktarılır, kalan ekranlar Figma'da üretilir ([13 D-67](13-karar-kayitlari.md)).

Stitch sonucundan gelen ve onaylanan detaylar:
- 3 öğe üstte değil, **altta yüzen kapsül barda** (⋯ · ↗ · ⚙) + yanında yuvarlak [+]
- Grup başlıkları büyük harf, gri, sağda "4 İşlem" sayacı
- Satır sağ altında durum metni + durum dairesi (dolu = tamamlandı, boş gri = bekliyor)
- Gider ekranında [+] ve işaretler kırmızı; Gelir ekranında gelir tutarları, işaretler ve [+] **yeşil**
- Gelir ekranı özeti: "Toplam Gelir" + "Beklenen 9.750 ₺ · Tahsil edilen 60.700 ₺"
