import { parseAmount } from './money';

/**
 * Turkish receipt text → structured data (docs/03 M02). OCR runs on the device (ML Kit);
 * this parser handles the common "FİŞ / TOPLAM / KDV" layout. Unknown layouts fall back to AI (quota).
 */
export type ReceiptItem = { name: string; price: number };
export type ParsedReceipt = { merchant: string | null; total: number | null; vat: number | null; date: Date | null; items: ReceiptItem[] };

const PRICE = /[*xX]?\s*(\d{1,3}(?:[.\s]\d{3})*,\d{2}|\d+,\d{2})\s*$/;

const PRICE_ONLY = /^[*xX]?\s*(\d{1,3}(?:[.\s]\d{3})*,\d{2}|\d+,\d{2})$/;

/** OCR engines may put a row's label and its price on separate lines ("TOPLAM" / "*565,35"): glue them back. */
function joinPriceLines(raw: string[]) {
  const out: string[] = [];
  for (const l of raw) {
    const prev = out[out.length - 1];
    if (prev !== undefined && PRICE_ONLY.test(l) && !PRICE.test(prev) && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(prev)) out[out.length - 1] = `${prev} ${l}`;
    else out.push(l);
  }
  return out;
}

export function parseReceipt(text: string): ParsedReceipt {
  const lines = joinPriceLines(text.split(/\n/).map((l) => l.trim()).filter(Boolean));
  const upper = (s: string) => s.toLocaleUpperCase('tr-TR');
  let total: number | null = null;
  let vat: number | null = null;
  let date: Date | null = null;
  const items: ReceiptItem[] = [];

  for (const l of lines) {
    const u = upper(l);
    const m = l.match(PRICE);
    if (/TOPLAM|GENEL TOP/.test(u) && !/ARA TOPLAM/.test(u) && m && !/KDV/.test(u.replace('TOPLAM', ''))) total = parseAmount(m[1].replace(/\s/g, '')) ?? total;
    else if (/KDV/.test(u) && m) vat = parseAmount(m[1].replace(/\s/g, '')) ?? vat;
    else if (m && !/NAKİT|KART|PARA ÜSTÜ|ARA TOPLAM|İNDİRİM|EKÜ|Z NO|FİŞ NO/.test(u)) {
      const name = l.replace(PRICE, '').replace(/^[\d\s.,xX*]+/, '').trim();
      const price = parseAmount(m[1].replace(/\s/g, ''));
      if (name.length >= 2 && price) items.push({ name: name.slice(0, 40), price });
    }
    const dm = l.match(/(\d{2})\s*[./-]\s*(\d{2})\s*[./-]\s*(\d{4})(?:\s+(\d{2})[:.](\d{2}))?/);
    if (dm && !date) date = new Date(Number(dm[3]), Number(dm[2]) - 1, Number(dm[1]), Number(dm[4] ?? 12), Number(dm[5] ?? 0));
  }
  const merchant = lines.find((l) => /[A-ZÇĞİÖŞÜ]{3,}/.test(upper(l)) && !/\d{3,}/.test(l)) ?? null;
  if (total === null && items.length) total = items.reduce((s, i) => s + i.price, 0);
  return { merchant: merchant ? merchant.replace(/\s+(T[İI]C(ARET)?\.?\s*)?(A\.?\s?[ŞS]\.?|LTD\.?.*|ŞT[İI]\.?.*)$/i, '').replace(/\s+T[İI]C(ARET)?\.?$/i, '').slice(0, 40) : null, total, vat, date, items };
}
