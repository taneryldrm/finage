import { SERVICES } from '@/domain/subscriptions';

/** One-tap presets for the onboarding setup steps (ONB-SETUP). Users only type amounts. */

export const BANKS = ['Ziraat', 'İş Bankası', 'Garanti BBVA', 'Akbank', 'Yapı Kredi', 'Halkbank', 'VakıfBank', 'QNB', 'Enpara', 'DenizBank', 'TEB', 'Papara'];

export const CARDS = ['Bonus', 'World', 'Maximum', 'Axess', 'CardFinans', 'Paraf', 'Bankkart', 'Enpara Kart'];

export type RecurringPreset = {
  key: string;
  name: string;
  kind: 'expense' | 'income';
  categoryKey: string;
  /** Set for streaming/app services: saved as a tracked subscription instead of a recurring rule. */
  serviceKey?: string;
  /** Default day of month; `payday` = the payday answer, otherwise today. */
  day?: number | 'payday';
  /** Bill whose amount changes monthly (electricity…): the amount is optional, entered when paid. */
  variable?: boolean;
};

const service = (key: string): RecurringPreset => {
  const s = SERVICES.find((x) => x.key === key)!;
  return { key: `sub:${key}`, name: s.name, kind: 'expense', categoryKey: 'subscriptions', serviceKey: key };
};

export const RECURRING_GROUPS: { title: string; items: RecurringPreset[] }[] = [
  {
    title: 'Gelir',
    items: [
      { key: 'salary', name: 'Maaş', kind: 'income', categoryKey: 'salary', day: 'payday' },
      { key: 'side_income', name: 'Ek gelir', kind: 'income', categoryKey: 'side_income' },
      { key: 'rental_income', name: 'Kira geliri', kind: 'income', categoryKey: 'rental_income' },
    ],
  },
  {
    title: 'Ev ve faturalar',
    items: [
      { key: 'rent', name: 'Kira', kind: 'expense', categoryKey: 'rent', day: 1 },
      { key: 'dues', name: 'Aidat', kind: 'expense', categoryKey: 'rent', day: 1 },
      { key: 'electricity', name: 'Elektrik', kind: 'expense', categoryKey: 'bills', variable: true },
      { key: 'water', name: 'Su', kind: 'expense', categoryKey: 'bills', variable: true },
      { key: 'gas', name: 'Doğalgaz', kind: 'expense', categoryKey: 'bills', variable: true },
      { key: 'internet', name: 'İnternet', kind: 'expense', categoryKey: 'bills' },
      { key: 'phone', name: 'Cep telefonu', kind: 'expense', categoryKey: 'bills' },
    ],
  },
  {
    title: 'Abonelikler',
    items: ['netflix', 'spotify', 'youtube', 'disney', 'prime', 'icloud', 'google_one', 'chatgpt', 'exxen', 'blutv', 'max', 'apple_music', 'gym'].map(service),
  },
  {
    title: 'Diğer',
    items: [
      { key: 'loan', name: 'Kredi taksiti', kind: 'expense', categoryKey: 'other_expense' },
      { key: 'insurance', name: 'Sigorta', kind: 'expense', categoryKey: 'other_expense' },
      { key: 'education', name: 'Okul / kurs', kind: 'expense', categoryKey: 'education' },
    ],
  },
];

const ONES = ['', "'i", "'si", "'ü", "'ü", "'i", "'sı", "'si", "'i", "'u"];
const TENS = ['', "'u", "'si", "'u"];
/** "ayın 5'i", "ayın 20'si", "ayın 30'u". */
export const dayOfMonthLabel = (d: number) => `ayın ${d}${d % 10 ? ONES[d % 10] : TENS[d / 10]}`;

export const CUSTOM_RECURRING: Omit<RecurringPreset, 'key'> = { name: '', kind: 'expense', categoryKey: 'other_expense' };
