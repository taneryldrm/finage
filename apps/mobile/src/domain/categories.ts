import type { IconName } from '@/components/icon';

/** Default Turkish set — docs/03 FR-CAT-01. `key` is stable (stored in DB); `name` is user-facing. */
export type CategoryKind = 'expense' | 'income';
export type DefaultCategory = { key: string; name: string; kind: CategoryKind; keywords: string[]; icon?: IconName };

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { key: 'market', name: 'Market', kind: 'expense', keywords: ['market', 'migros', 'bim', 'a101', 'şok', 'carrefour', 'carrefoursa', 'file', 'macro', 'manav', 'kasap', 'fırın', 'bakkal'], icon: 'cat-shopping-cart' },
  { key: 'food', name: 'Yeme-İçme', kind: 'expense', keywords: ['yemek', 'yemeksepeti', 'getir', 'trendyol yemek', 'restoran', 'lokanta', 'döner', 'pizza', 'burger', 'akşam yemeği', 'öğle yemeği', 'kahvaltı'], icon: 'cat-fork-knife' },
  { key: 'cafe', name: 'Kafe', kind: 'expense', keywords: ['kahve', 'starbucks', 'kafe', 'cafe', 'espresso', 'latte', 'çay'], icon: 'cat-coffee' },
  { key: 'transport', name: 'Ulaşım', kind: 'expense', keywords: ['taksi', 'uber', 'bitaksi', 'metro', 'otobüs', 'dolmuş', 'istanbulkart', 'marmaray', 'vapur', 'otopark', 'köprü', 'hgs', 'ogs'], icon: 'cat-bus' },
  { key: 'fuel', name: 'Yakıt', kind: 'expense', keywords: ['benzin', 'yakıt', 'mazot', 'dizel', 'lpg', 'shell', 'opet', 'bp', 'petrol ofisi', 'akaryakıt'], icon: 'cat-gas-pump' },
  { key: 'rent', name: 'Kira', kind: 'expense', keywords: ['kira', 'aidat'], icon: 'cat-house-line' },
  { key: 'bills', name: 'Faturalar', kind: 'expense', keywords: ['fatura', 'elektrik', 'su', 'doğalgaz', 'internet', 'turkcell', 'vodafone', 'türk telekom', 'telefon'], icon: 'cat-lightning' },
  { key: 'subscriptions', name: 'Abonelikler', kind: 'expense', keywords: ['netflix', 'spotify', 'youtube', 'disney', 'exxen', 'blutv', 'icloud', 'amazon prime', 'abonelik', 'apple music', 'chatgpt'], icon: 'abonelik' },
  { key: 'health', name: 'Sağlık', kind: 'expense', keywords: ['eczane', 'ilaç', 'doktor', 'hastane', 'diş', 'muayene', 'tahlil'], icon: 'cat-heartbeat' },
  { key: 'education', name: 'Eğitim', kind: 'expense', keywords: ['kurs', 'okul', 'kitap', 'eğitim', 'udemy', 'dershane'], icon: 'cat-graduation-cap' },
  { key: 'clothing', name: 'Giyim', kind: 'expense', keywords: ['giyim', 'zara', 'lcw', 'lc waikiki', 'mavi', 'koton', 'defacto', 'h&m', 'ayakkabı', 'tişört', 'pantolon', 'mont'], icon: 'cat-t-shirt' },
  { key: 'electronics', name: 'Elektronik', kind: 'expense', keywords: ['elektronik', 'teknosa', 'mediamarkt', 'vatan', 'kulaklık', 'şarj', 'telefon kılıfı'], icon: 'cat-device-mobile' },
  { key: 'entertainment', name: 'Eğlence', kind: 'expense', keywords: ['sinema', 'konser', 'tiyatro', 'oyun', 'steam', 'playstation', 'bilet', 'maç'], icon: 'cat-film-slate' },
  { key: 'personal_care', name: 'Kişisel Bakım', kind: 'expense', keywords: ['kuaför', 'berber', 'kozmetik', 'gratis', 'watsons', 'rossmann', 'parfüm'], icon: 'cat-scissors' },
  { key: 'home', name: 'Ev', kind: 'expense', keywords: ['ev', 'ikea', 'koçtaş', 'bauhaus', 'temizlik', 'mobilya', 'tamir'], icon: 'cat-armchair' },
  { key: 'gift', name: 'Hediye', kind: 'expense', keywords: ['hediye', 'doğum günü', 'çiçek'], icon: 'cat-gift' },
  { key: 'pets', name: 'Evcil Hayvan', kind: 'expense', keywords: ['mama', 'veteriner', 'kedi', 'köpek', 'pet'], icon: 'cat-paw-print' },
  { key: 'travel', name: 'Seyahat', kind: 'expense', keywords: ['otel', 'uçak', 'uçak bileti', 'thy', 'pegasus', 'ajet', 'tatil', 'airbnb', 'obilet'], icon: 'cat-airplane-tilt' },
  { key: 'tax', name: 'Vergi/Harç', kind: 'expense', keywords: ['vergi', 'harç', 'mtv', 'ceza', 'noter'], icon: 'cat-receipt' },
  { key: 'other_expense', name: 'Diğer', kind: 'expense', keywords: [], icon: 'cat-tag' },
  { key: 'salary', name: 'Maaş', kind: 'income', keywords: ['maaş', 'maas'], icon: 'cat-money' },
  { key: 'side_income', name: 'Ek Gelir', kind: 'income', keywords: ['ek gelir', 'freelance', 'serbest', 'proje'], icon: 'cat-briefcase' },
  { key: 'bonus', name: 'Prim/İkramiye', kind: 'income', keywords: ['prim', 'ikramiye', 'bonus'], icon: 'cat-trophy' },
  { key: 'rental_income', name: 'Kira Geliri', kind: 'income', keywords: ['kira geliri'], icon: 'cat-key' },
  { key: 'refund', name: 'İade', kind: 'income', keywords: ['iade', 'geri ödeme'], icon: 'cat-arrow-u-up-left' },
  { key: 'other_income', name: 'Diğer', kind: 'income', keywords: [], icon: 'cat-coins' },
];

export const categoryByKey = (key: string) => DEFAULT_CATEGORIES.find((c) => c.key === key);

/** Icon for a category row: the default category's own icon, or the generic one for user-made categories. */
export const categoryIcon = (key: string | null | undefined): IconName => (key && categoryByKey(key)?.icon) || 'kategori';
