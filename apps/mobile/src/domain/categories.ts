import type { IconName } from '@/components/icon-data';

/** Default Turkish set — docs/03 FR-CAT-01. `key` is stable (stored in DB); `name` is user-facing. */
export type CategoryKind = 'expense' | 'income';
export type DefaultCategory = { key: string; name: string; kind: CategoryKind; keywords: string[]; icon?: IconName };

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { key: 'market', name: 'Market', kind: 'expense', keywords: ['market', 'migros', 'bim', 'a101', 'şok', 'carrefour', 'carrefoursa', 'file', 'macro', 'manav', 'kasap', 'fırın', 'bakkal'] },
  { key: 'food', name: 'Yeme-İçme', kind: 'expense', keywords: ['yemek', 'yemeksepeti', 'getir', 'trendyol yemek', 'restoran', 'lokanta', 'döner', 'pizza', 'burger', 'akşam yemeği', 'öğle yemeği', 'kahvaltı'] },
  { key: 'cafe', name: 'Kafe', kind: 'expense', keywords: ['kahve', 'starbucks', 'kafe', 'cafe', 'espresso', 'latte', 'çay'] },
  { key: 'transport', name: 'Ulaşım', kind: 'expense', keywords: ['taksi', 'uber', 'bitaksi', 'metro', 'otobüs', 'dolmuş', 'istanbulkart', 'marmaray', 'vapur', 'otopark', 'köprü', 'hgs', 'ogs'] },
  { key: 'fuel', name: 'Yakıt', kind: 'expense', keywords: ['benzin', 'yakıt', 'mazot', 'dizel', 'lpg', 'shell', 'opet', 'bp', 'petrol ofisi', 'akaryakıt'] },
  { key: 'rent', name: 'Kira', kind: 'expense', keywords: ['kira', 'aidat'] },
  { key: 'bills', name: 'Faturalar', kind: 'expense', keywords: ['fatura', 'elektrik', 'su', 'doğalgaz', 'internet', 'turkcell', 'vodafone', 'türk telekom', 'telefon'] },
  { key: 'subscriptions', name: 'Abonelikler', kind: 'expense', keywords: ['netflix', 'spotify', 'youtube', 'disney', 'exxen', 'blutv', 'icloud', 'amazon prime', 'abonelik', 'apple music', 'chatgpt'] },
  { key: 'health', name: 'Sağlık', kind: 'expense', keywords: ['eczane', 'ilaç', 'doktor', 'hastane', 'diş', 'muayene', 'tahlil'] },
  { key: 'education', name: 'Eğitim', kind: 'expense', keywords: ['kurs', 'okul', 'kitap', 'eğitim', 'udemy', 'dershane'] },
  { key: 'clothing', name: 'Giyim', kind: 'expense', keywords: ['giyim', 'zara', 'lcw', 'lc waikiki', 'mavi', 'koton', 'defacto', 'h&m', 'ayakkabı', 'tişört', 'pantolon', 'mont'] },
  { key: 'electronics', name: 'Elektronik', kind: 'expense', keywords: ['elektronik', 'teknosa', 'mediamarkt', 'vatan', 'kulaklık', 'şarj', 'telefon kılıfı'] },
  { key: 'entertainment', name: 'Eğlence', kind: 'expense', keywords: ['sinema', 'konser', 'tiyatro', 'oyun', 'steam', 'playstation', 'bilet', 'maç'] },
  { key: 'personal_care', name: 'Kişisel Bakım', kind: 'expense', keywords: ['kuaför', 'berber', 'kozmetik', 'gratis', 'watsons', 'rossmann', 'parfüm'] },
  { key: 'home', name: 'Ev', kind: 'expense', keywords: ['ev', 'ikea', 'koçtaş', 'bauhaus', 'temizlik', 'mobilya', 'tamir'] },
  { key: 'gift', name: 'Hediye', kind: 'expense', keywords: ['hediye', 'doğum günü', 'çiçek'] },
  { key: 'pets', name: 'Evcil Hayvan', kind: 'expense', keywords: ['mama', 'veteriner', 'kedi', 'köpek', 'pet'] },
  { key: 'travel', name: 'Seyahat', kind: 'expense', keywords: ['otel', 'uçak', 'uçak bileti', 'thy', 'pegasus', 'ajet', 'tatil', 'airbnb', 'obilet'] },
  { key: 'tax', name: 'Vergi/Harç', kind: 'expense', keywords: ['vergi', 'harç', 'mtv', 'ceza', 'noter'] },
  { key: 'other_expense', name: 'Diğer', kind: 'expense', keywords: [] },
  { key: 'salary', name: 'Maaş', kind: 'income', keywords: ['maaş', 'maas'] },
  { key: 'side_income', name: 'Ek Gelir', kind: 'income', keywords: ['ek gelir', 'freelance', 'serbest', 'proje'] },
  { key: 'bonus', name: 'Prim/İkramiye', kind: 'income', keywords: ['prim', 'ikramiye', 'bonus'] },
  { key: 'rental_income', name: 'Kira Geliri', kind: 'income', keywords: ['kira geliri'] },
  { key: 'refund', name: 'İade', kind: 'income', keywords: ['iade', 'geri ödeme'] },
  { key: 'other_income', name: 'Diğer', kind: 'income', keywords: [] },
];

export const categoryByKey = (key: string) => DEFAULT_CATEGORIES.find((c) => c.key === key);
