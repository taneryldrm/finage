/**
 * Turkish case suffixes for names we don't control (merchants, people, goals, months): vowel harmony,
 * buffer "y" after vowels and d/t assimilation after voiceless consonants ("Zara'ya", "Mert'ten", "Ekim'e").
 */

const BACK = 'aıou';
const VOWELS = 'aeıioöuü';
const HARD = 'fstkçşhp';
const lower = (s: string) => s.toLocaleLowerCase('tr-TR');

// How a trailing digit / currency is pronounced, so "99,99 ₺" reads "lira" and "14" reads "on dört".
const DIGIT_WORD = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TENS_WORD = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

// Foreign words whose spelling misleads vowel harmony (pronounced form).
const SPOKEN: Record<string, string> = { drive: 'drayv', store: 'stor', play: 'pley', apple: 'epıl', google: 'gugıl' };

function spoken(word: string) {
  const w = word.trim();
  const tail = lower(w.split(/\s+/).pop() ?? '');
  if (SPOKEN[tail]) return SPOKEN[tail];
  if (/₺$|\btl$/i.test(w)) return 'lira';
  const num = w.match(/(\d+)(?:[.,]\d+)?$/);
  if (num) {
    const n = Number(num[1]);
    if (n === 0) return 'sıfır';
    if (n % 10) return DIGIT_WORD[n % 10];
    if (n % 100) return TENS_WORD[(n % 100) / 10];
    if (n % 1000) return 'yüz';
    return 'bin';
  }
  return lower(w.replace(/[^\p{L}]+$/u, ''));
}

function parts(word: string) {
  const s = spoken(word);
  const lastVowel = [...s].reverse().find((c) => VOWELS.includes(c));
  const lastChar = s.slice(-1);
  return {
    back: lastVowel ? BACK.includes(lastVowel) : false,
    round: lastVowel ? 'ouöü'.includes(lastVowel) : false,
    endsVowel: VOWELS.includes(lastChar),
    hard: HARD.includes(lastChar),
  };
}

/** Yönelme: Zara → Zara'ya, Market → Market'e, Ekim → Ekim'e. */
export function dative(name: string) {
  const p = parts(name);
  return `${name}'${p.endsVowel ? 'y' : ''}${p.back ? 'a' : 'e'}`;
}

/** Ayrılma: Mert → Mert'ten, Ayşe → Ayşe'den, 99,99 ₺ → 99,99 ₺'den. */
export function ablative(name: string) {
  const p = parts(name);
  return `${name}'${p.hard ? 't' : 'd'}${p.back ? 'a' : 'e'}n`;
}

/** Bulunma: Kasım → Kasım'da, Ekim → Ekim'de. */
export function locative(name: string) {
  const p = parts(name);
  return `${name}'${p.hard ? 't' : 'd'}${p.back ? 'a' : 'e'}`;
}

/** Possessive of a number ("ayın 14'ü", "ayın 6'sı", "ayın 25'i"). */
export function possessive(name: string) {
  const p = parts(name);
  const v = p.back ? (p.round ? 'u' : 'ı') : p.round ? 'ü' : 'i';
  return `${name}'${p.endsVowel ? 's' : ''}${v}`;
}
