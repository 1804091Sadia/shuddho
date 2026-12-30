// সংখ্যা কথায় — numbers and taka amounts in Bangla and English words (lakh/crore system).

const BN_0_99 = `শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ
একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ
একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট
একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি
একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি অষ্টাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই`.split(/\s+/);

const EN_0_19 = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ');
const EN_TENS = ' Ten Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');

export type Style = 'formal' | 'everyday';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toBnDigits(s: string | number): string {
  return String(s).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function toEnDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Parse "১২,৩৪,৫৬৭.৫০", "12,34,567.50", "1234567" → { whole: 1234567n, paisa: 50 } */
export function parseAmount(input: string): { whole: bigint; fraction: string } | null {
  const s = toEnDigits(input).replace(/[,\s৳]|tk|taka|টাকা/gi, '').trim();
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const [w, f = ''] = s.split('.');
  if (w.length > 20) return null;
  return { whole: BigInt(w), fraction: f };
}

function bnBelow1000(n: number, style: Style): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(`${BN_0_99[h]}${style === 'formal' ? 'শত' : 'শো'}`);
  if (r) parts.push(BN_0_99[r]);
  return parts.join(' ');
}

/** 1,23,45,678 → এক কোটি তেইশ লক্ষ পঁয়তাল্লিশ হাজার ছয়শত আটাত্তর */
export function bnWords(n: bigint, style: Style = 'formal'): string {
  if (n === 0n) return BN_0_99[0];
  const lakh = style === 'formal' ? 'লক্ষ' : 'লাখ';
  const crore = n / 10_000_000n;
  let rest = Number(n % 10_000_000n);
  const parts: string[] = [];
  if (crore > 0n) parts.push(`${bnWords(crore, style)} কোটি`);
  const l = Math.floor(rest / 100_000);
  rest %= 100_000;
  const t = Math.floor(rest / 1000);
  rest %= 1000;
  if (l) parts.push(`${BN_0_99[l]} ${lakh}`);
  if (t) parts.push(`${BN_0_99[t]} হাজার`);
  if (rest) parts.push(bnBelow1000(rest, style));
  return parts.join(' ');
}

function enBelow100(n: number): string {
  if (n < 20) return EN_0_19[n];
  const t = Math.floor(n / 10);
  const r = n % 10;
  return r ? `${EN_TENS[t]}-${EN_0_19[r]}` : EN_TENS[t];
}

function enBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(`${EN_0_19[h]} Hundred`);
  if (r) parts.push(enBelow100(r));
  return parts.join(' ');
}

/** 1,23,45,678 → One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight */
export function enWords(n: bigint): string {
  if (n === 0n) return EN_0_19[0];
  const crore = n / 10_000_000n;
  let rest = Number(n % 10_000_000n);
  const parts: string[] = [];
  if (crore > 0n) parts.push(`${enWords(crore)} Crore`);
  const l = Math.floor(rest / 100_000);
  rest %= 100_000;
  const t = Math.floor(rest / 1000);
  rest %= 1000;
  if (l) parts.push(`${enBelow100(l)} Lakh`);
  if (t) parts.push(`${enBelow100(t)} Thousand`);
  if (rest) parts.push(enBelow1000(rest));
  return parts.join(' ');
}

/** Paisa from the fractional part: ".5" → 50, ".05" → 5, ".999" → 99 (truncated). */
function paisa(fraction: string): number {
  return fraction ? Number((fraction + '00').slice(0, 2)) : 0;
}

export function takaBn(whole: bigint, fraction: string, style: Style = 'formal', only = true): string {
  const p = paisa(fraction);
  let s = `${bnWords(whole, style)} টাকা`;
  if (p) s += ` ${BN_0_99[p]} পয়সা`;
  return only ? `${s} মাত্র` : s;
}

export function takaEn(whole: bigint, fraction: string, only = true): string {
  const p = paisa(fraction);
  let s = `${enWords(whole)} Taka`;
  if (p) s += ` and ${enBelow100(p)} Paisa`;
  return only ? `${s} Only` : s;
}

/** Bangladeshi grouping: 1234567.5 → 12,34,567.50 */
export function groupBd(whole: bigint, fraction: string, money: boolean): string {
  const s = whole.toString();
  const last3 = s.slice(-3);
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const grouped = head ? `${head},${last3}` : last3;
  if (money) return `${grouped}.${(fraction + '00').slice(0, 2)}`;
  return fraction ? `${grouped}.${fraction}` : grouped;
}
