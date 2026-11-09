import { DEFAULT_CATEGORIES, type CategoryKind } from './categories';
import { parseAmount, type Kurus } from './money';

/**
 * Local (no-AI) parser for quick entries like "dün market 450", "kahve 85", "maaş 45.000".
 * Free and unlimited — AI is only used when this parser can't resolve the text (docs/11 §3).
 */
export type ParsedEntry = {
  kind: CategoryKind;
  amount: Kurus;
  categoryKey: string;
  merchant: string | null;
  date: Date;
  dateLabel: string;
  /** true when every field was resolved without guessing */
  confident: boolean;
};

const WEEKDAYS = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
const INCOME_HINTS = ['maaş', 'maas', 'gelir', 'aldım', 'yattı', 'prim', 'ikramiye', 'iade', 'kira geliri'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function resolveDate(words: string[], now: Date): { date: Date; label: string; used: Set<number> } {
  const used = new Set<number>();
  const today = startOfDay(now);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w === 'bugün') return { date: today, label: 'Bugün', used: used.add(i) };
    if (w === 'dün') return { date: addDays(today, -1), label: 'Dün', used: used.add(i) };
    if ((w === 'evvelsi' || w === 'önceki') && words[i + 1] === 'gün') {
      used.add(i).add(i + 1);
      return { date: addDays(today, -2), label: '2 gün önce', used };
    }
    if (/^\d+$/.test(w) && words[i + 1] === 'gün' && words[i + 2] === 'önce') {
      const n = Number(w);
      used.add(i).add(i + 1).add(i + 2);
      return { date: addDays(today, -n), label: `${n} gün önce`, used };
    }
    const wd = WEEKDAYS.indexOf(w);
    if (wd >= 0) {
      let diff = today.getDay() - wd;
      if (diff <= 0) diff += 7;
      return { date: addDays(today, -diff), label: w[0].toLocaleUpperCase('tr-TR') + w.slice(1), used: used.add(i) };
    }
  }
  return { date: today, label: 'Bugün', used };
}

const FILLER = new Set(['yattı', 'geldi', 'ödedim', 'ödendi', 'aldım', 'harcadım', 'verdim', 'için', 'tl', 'lira', '₺', 've', 'ile', 'bir', 'şey', 'bugün', 'dün']);
/** Generic nouns that name a category, not a store: never shown as "Mağaza". */
const GENERIC = new Set([
  'market', 'bakkal', 'manav', 'kasap', 'fırın', 'kahve', 'kafe', 'çay', 'yemek', 'restoran', 'lokanta', 'öğle', 'akşam', 'kahvaltı',
  'taksi', 'otobüs', 'metro', 'dolmuş', 'minibüs', 'vapur', 'ulaşım', 'benzin', 'mazot', 'motorin', 'akaryakıt', 'yakıt', 'otopark',
  'kira', 'aidat', 'fatura', 'elektrik', 'su', 'doğalgaz', 'internet', 'telefon', 'maaş', 'maaşım', 'prim', 'ikramiye', 'harçlık', 'geliri',
  'ilaç', 'eczane', 'doktor', 'hastane', 'kitap', 'okul', 'kurs', 'giyim', 'kıyafet', 'ayakkabı', 'sinema', 'konser', 'hediye', 'mama',
  'veteriner', 'otel', 'uçak', 'bilet', 'vergi', 'harç', 'kuaför', 'berber', 'tamir', 'temizlik',
]);

export function parseEntry(text: string, now = new Date()): ParsedEntry | null {
  const lower = text.toLocaleLowerCase('tr-TR').trim();
  if (!lower) return null;
  const words = lower.split(/\s+/);

  // Amount: last token that parses as a number (allows "3 bin", "2,5k").
  let amount: Kurus | null = null;
  const amountIdx = new Set<number>();
  for (let i = words.length - 1; i >= 0 && amount === null; i--) {
    const joined = words[i + 1] === 'bin' || words[i + 1] === 'tl' || words[i + 1] === '₺' ? `${words[i]} ${words[i + 1]}` : words[i];
    const v = parseAmount(joined);
    if (v !== null) {
      amount = v;
      amountIdx.add(i);
      if (joined !== words[i]) amountIdx.add(i + 1);
    }
  }
  if (amount === null) return null;

  const { date, label, used } = resolveDate(words, now);
  const rest = words.filter((_, i) => !amountIdx.has(i) && !used.has(i)).join(' ');

  const isIncome = INCOME_HINTS.some((h) => rest.includes(h));
  const kind: CategoryKind = isIncome ? 'income' : 'expense';

  let best: { key: string; kw: string } | null = null;
  for (const c of DEFAULT_CATEGORIES) {
    if (c.kind !== kind) continue;
    for (const kw of c.keywords) {
      const re = new RegExp(`(^|\\s)${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`);
      if (re.test(rest) && (!best || kw.length > best.kw.length)) best = { key: c.key, kw };
    }
  }

  // Verbs/fillers are not part of a store name ("maaş yattı" → no merchant, "benzin" → no merchant).
  const merchantWord = rest
    .split(/\s+/)
    .filter((w) => w && !FILLER.has(w) && !GENERIC.has(w))
    .join(' ')
    .trim();
  const merchant = !merchantWord
    ? null
    : merchantWord && best && merchantWord !== best.kw
      ? merchantWord.replace(/(^|\s)\S/g, (m) => m.toLocaleUpperCase('tr-TR'))
      : best && !['market', 'kahve', 'taksi', 'yemek', 'kira', 'fatura', 'maaş'].includes(best.kw)
        ? best.kw.replace(/(^|\s)\S/g, (m) => m.toLocaleUpperCase('tr-TR'))
        : null;

  return {
    kind,
    amount,
    categoryKey: best?.key ?? (kind === 'income' ? 'other_income' : 'other_expense'),
    merchant,
    date,
    dateLabel: label,
    confident: best !== null,
  };
}
