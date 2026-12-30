// Sadhu ⇄ cholito verb forms.
//
// Every finite and non-finite sadhu form is generated from a whitelist of roots, so a word is only
// converted when it is a known verb form. Precision matters more than recall here: "সাদিয়া",
// "রাশিয়া", "পরিবার" or "লিখিত" must never be touched.

export const canon = (s: string) => s.normalize('NFC');

/** Consonant-ending roots, as they appear before ি in sadhu (করিয়া → কর). */
const C_ROOTS = `কর বল চল দেখ শুন লিখ পড় রাখ থাক ডাক ভাব কাট মার জাগ বাঁচ নাচ আস হাস লাগ ছাড় বাড় পার জান মান টান
আন কাঁদ বাঁধ রাঁধ সাজ হার ধর মর ভর গড় চড় লড় নড় সর ফির ঘুর উঠ বস খুল ভুল তুল বুঝ খুঁজ ছুট ফুট জুট লুট মুছ কিন
শিখ মিল গিল চিন জিত ঝুল ডুব দৌড় ফেল মেল খেল বেচ ঠেল পৌঁছ নাম থাম ঢাল জ্বল ভাঙ ছিঁড় ফাট পুড় জুড় মুড় গুন বুন নিভ
পর মিশ ঘষ পিষ ঝর ছুঁড় উড় ভিজ নাড় ঝাড় মাপ কাঁপ চাপ ছাপ হাঁট খাট বাছ জম ঢুক দুল পাল সার`
  .split(/\s+/)
  .filter(Boolean);

/** -আ roots (causative and similar): [sadhu stem, cholito stem]. পাঠাইয়া → পাঠিয়ে. */
const A_ROOTS: [string, string][] = (
  `পাঠা জানা দেখা শুনা:শোনা বুঝা:বোঝা শিখা:শেখা দাঁড়া ঘুমা হারা পালা চালা জ্বালা সাজা নামা থামা বাঁচা করা পড়া বসা উঠা:ওঠা
ঘুরা:ঘোরা ফিরা:ফেরা লুকা গুছা বিলা সাঁতরা উল্টা বদলা জাগা ভাসা হাসা কাঁদা নাচা ভিজা:ভেজা শুকা পুড়া:পোড়া ঝাঁপা তাকা পিছা
হাঁপা ছড়া জড়া মিশা:মেশা কুড়া ফুরা ঘামা চিবা কামড়া আঁকড়া ঝুলা:ঝোলা দুলা:দোলা বানা ঘনা জমা লাগা মিটা কাটা ভাঙা ধরা ছাড়া
বাড়া এড়া কমা বাজা সামলা গড়া ফুটা:ফোটা পাকা ঠেকা মানা চমকা পৌঁছা হাঁটা খেলা খাটা রাঙা ঝরা পাতা
চটা সরা নড়া ডুবা:ডোবা ছাপা চাপা মাপা`
)
  .split(/\s+/)
  .filter(Boolean)
  .map((x) => {
    const [s, c] = x.split(':');
    return [s, c ?? s] as [string, string];
  });

interface VowelSpec {
  /** Sadhu stem the endings attach to (খাই + তেছে). */
  s: string;
  cont?: string;
  perf?: string;
  conj?: string;
  past?: string;
  pastBare?: string;
  fut?: string;
  hab?: string;
  habBare?: string;
  noun?: string;
  imper?: string;
}

const VOWEL_ROOTS: VowelSpec[] = [
  { s: 'হই', cont: 'হচ্ছ', perf: 'হয়েছ', conj: 'হয়ে', past: 'হল', pastBare: 'হলো', fut: 'হব', hab: 'হত', habBare: 'হতো', noun: 'হওয়ার', imper: 'হয়ো' },
  { s: 'যাই', cont: 'যাচ্ছ', conj: 'গিয়ে', fut: 'যাব', hab: 'যেত', noun: 'যাওয়ার', imper: 'যেয়ো' },
  { s: 'গি', perf: 'গিয়েছ', conj: 'গিয়ে' },
  { s: 'খাই', cont: 'খাচ্ছ', perf: 'খেয়েছ', conj: 'খেয়ে', past: 'খেল', fut: 'খাব', hab: 'খেত', noun: 'খাওয়ার', imper: 'খেয়ো' },
  { s: 'পাই', cont: 'পাচ্ছ', perf: 'পেয়েছ', conj: 'পেয়ে', past: 'পেল', fut: 'পাব', hab: 'পেত', noun: 'পাওয়ার' },
  { s: 'দি', cont: 'দিচ্ছ', perf: 'দিয়েছ', conj: 'দিয়ে', fut: 'দেব', noun: 'দেওয়ার' },
  { s: 'নি', cont: 'নিচ্ছ', perf: 'নিয়েছ', conj: 'নিয়ে', fut: 'নেব', noun: 'নেওয়ার' },
  { s: 'লই', cont: 'নিচ্ছ', perf: 'নিয়েছ', conj: 'নিয়ে', past: 'নিল', fut: 'নেব', hab: 'নিত', noun: 'নেওয়ার', imper: 'নিয়ো' },
  { s: 'চাহি', cont: 'চাইছ', perf: 'চেয়েছ', conj: 'চেয়ে', past: 'চাইল', fut: 'চাইব', hab: 'চাইত', noun: 'চাওয়ার', imper: 'চেয়ো' },
  { s: 'গাহি', cont: 'গাইছ', perf: 'গেয়েছ', conj: 'গেয়ে', past: 'গাইল', fut: 'গাইব', hab: 'গাইত', noun: 'গাওয়ার' },
  { s: 'কহি', cont: 'বলছ', perf: 'বলেছ', conj: 'বলে', past: 'বলল', fut: 'বলব', hab: 'বলত', noun: 'বলার', imper: 'বলো' },
  { s: 'রহি', perf: 'রয়েছ', conj: 'রয়ে', past: 'রইল', hab: 'রইত' },
  { s: 'সহি', perf: 'সয়েছ', conj: 'সয়ে', past: 'সইল', fut: 'সইব' },
  { s: 'বহি', cont: 'বইছ', conj: 'বয়ে', past: 'বইল', fut: 'বইব', hab: 'বইত' },
  { s: 'শুই', cont: 'শুচ্ছ', perf: 'শুয়েছ', conj: 'শুয়ে', past: 'শুল', fut: 'শোব', hab: 'শুত', noun: 'শোয়ার' },
  { s: 'ধুই', cont: 'ধুচ্ছ', perf: 'ধুয়েছ', conj: 'ধুয়ে', past: 'ধুল', fut: 'ধোব', hab: 'ধুত', noun: 'ধোয়ার' },
  { s: 'ছুঁই', perf: 'ছুঁয়েছ', conj: 'ছুঁয়ে', past: 'ছুঁল', hab: 'ছুঁত' },
  { s: 'আগাই', cont: 'এগোচ্ছ', perf: 'এগিয়েছ', conj: 'এগিয়ে', past: 'এগোল', fut: 'এগোব', hab: 'এগোত', noun: 'এগোনোর' },
  { s: 'খাওয়াই', cont: 'খাওয়াচ্ছ', perf: 'খাইয়েছ', conj: 'খাইয়ে', past: 'খাওয়াল', fut: 'খাওয়াব', hab: 'খাওয়াত', noun: 'খাওয়ানোর' },
];

/** Forms that look like verbs but are (usually) adjectives or nouns. */
const NOT_VERBS = new Set(
  `লিখিত চলিত মিলিত গলিত ফলিত পতিত ঘটিত জড়িত গঠিত রচিত পরিবার পরিবারে পরিবারের ভরিত পালিত
   বাড়িতে জমিতে ছুটিতে সারিতে ঝুলিতে মুড়িতে`.split(/\s+/).map(canon),
);

/** Converted, but worth a second look (other readings exist). */
const UNSURE = new Set('মরিয়া ভাবিত হাসিতে চিনিতে তুলিতে নাড়িতে জুড়িতে পরিতে'.split(' ').map(canon));

/** Explicit one-off forms (checked before the generated ones). */
const EXTRA: Record<string, string> = {
  আসিল: 'এল',
  আসিলাম: 'এলাম',
  আসিলেন: 'এলেন',
  আসিলে: 'এলে',
  আসিলি: 'এলি',
  যাইলে: 'গেলে',
  যাইয়া: 'গিয়ে',
  দিবি: 'দিবি',
  চাহে: 'চায়',
  চাহেন: 'চান',
  চাহি: 'চাই',
  কহে: 'বলে',
  কহেন: 'বলেন',
  কহি: 'বলি',
  রহে: 'রয়',
  রহিবে: 'থাকবে',
  রহিব: 'থাকব',
  রহিবেন: 'থাকবেন',
  লয়: 'নেয়',
  লন: 'নিন',
  বাহির: 'বের',
  বাহিরে: 'বাইরে',
  বাহিরের: 'বাইরের',
  গিয়াছিল: 'গিয়েছিল',
};

const E_PRES = ['ে', 'ি', '', 'েন', 'িস'];
const E_PAST = ['', 'াম', 'েন', 'ে', 'ি'];
const E_FUT = ['', 'ে', 'েন', 'ি'];
const E_HAB = ['', 'াম', 'েন', 'িস', 'ে'];

type Kind = 'cont' | 'perf' | 'conj' | 'past' | 'fut' | 'hab' | 'noun' | 'imper';

interface Gen {
  sadhu: string;
  cholito: string;
  kind: Kind;
}

function generate(spec: VowelSpec, push: (g: Gen) => void) {
  const { s } = spec;
  if (spec.cont) {
    for (const e of E_PRES) push({ sadhu: s + 'তেছ' + e, cholito: spec.cont + e, kind: 'cont' });
    for (const e of E_PAST) push({ sadhu: s + 'তেছিল' + e, cholito: spec.cont + 'িল' + e, kind: 'cont' });
  }
  if (spec.perf) {
    for (const e of E_PRES) push({ sadhu: s + 'য়াছ' + e, cholito: spec.perf + e, kind: 'perf' });
    for (const e of E_PAST) push({ sadhu: s + 'য়াছিল' + e, cholito: spec.perf + 'িল' + e, kind: 'perf' });
  }
  if (spec.conj) push({ sadhu: s + 'য়া', cholito: spec.conj, kind: 'conj' });
  if (spec.past) {
    for (const e of E_PAST) push({ sadhu: s + 'ল' + e, cholito: e === '' && spec.pastBare ? spec.pastBare : spec.past + e, kind: 'past' });
  }
  if (spec.fut) for (const e of E_FUT) push({ sadhu: s + 'ব' + e, cholito: spec.fut + e, kind: 'fut' });
  if (spec.hab) {
    for (const e of E_HAB) push({ sadhu: s + 'ত' + e, cholito: e === '' && spec.habBare ? spec.habBare : spec.hab + e, kind: 'hab' });
  }
  if (spec.noun) push({ sadhu: s + 'বার', cholito: spec.noun, kind: 'noun' });
  if (spec.imper) push({ sadhu: s + 'ও', cholito: spec.imper, kind: 'imper' });
}

/** আ in a one-syllable root becomes এ in perfect / conjunctive cholito forms: রাখিয়া → রেখে. */
function perfHarmony(root: string): string {
  if (root.startsWith('আ')) return 'এ' + root.slice(1);
  const i = root.indexOf('া');
  return i >= 0 ? root.slice(0, i) + 'ে' + root.slice(i + 1) : root;
}

/** ই/উ become এ/ও in the verbal noun: লিখিবার → লেখার, শুনিবার → শোনার. */
function nounHarmony(root: string): string {
  if (root.startsWith('উ')) return 'ও' + root.slice(1);
  if (root.startsWith('ই')) return 'এ' + root.slice(1);
  const i = root.search(/[িু]/);
  if (i < 0) return root;
  return root.slice(0, i) + (root[i] === 'ি' ? 'ে' : 'ো') + root.slice(i + 1);
}

export interface VerbForm {
  cholito: string;
  sure: boolean;
  kind: Kind;
}

const FORWARD = new Map<string, VerbForm>();
/** Every spelling that is a valid sadhu word form (used to spot ambiguous cholito forms). */
const SADHU_VALID = new Set<string>();

const EXPLICIT = new Set(Object.keys(EXTRA).map(canon));

function add(g: Gen, sure = true) {
  const k = canon(g.sadhu);
  if (NOT_VERBS.has(k) || FORWARD.has(k) || EXPLICIT.has(k)) return;
  const c = canon(g.cholito);
  SADHU_VALID.add(k);
  if (c === k) return;
  FORWARD.set(k, { cholito: c, sure: sure && !UNSURE.has(k), kind: g.kind });
}

for (const [k, v] of Object.entries(EXTRA)) {
  const kk = canon(k);
  SADHU_VALID.add(kk);
  if (canon(v) !== kk) FORWARD.set(kk, { cholito: canon(v), sure: true, kind: 'past' });
}
for (const spec of VOWEL_ROOTS) generate(spec, (g) => add(g));
for (const root of C_ROOTS) {
  const ph = perfHarmony(root);
  generate(
    {
      s: root + 'ি',
      cont: root + 'ছ',
      perf: ph + 'েছ',
      conj: ph + 'ে',
      past: root + 'ল',
      fut: root + 'ব',
      hab: root + 'ত',
      noun: nounHarmony(root) + 'ার',
      imper: ph + 'ো',
    },
    (g) => add(g),
  );
  for (const e of ['ে', 'ি', 'েন', 'িস', 'ো', '', 'ুন', 'া']) SADHU_VALID.add(canon(root + e));
}
for (const [sa, ch] of A_ROOTS) {
  const base = sa.slice(0, -1);
  generate(
    {
      s: sa + 'ই',
      cont: ch + 'চ্ছ',
      perf: base + 'িয়েছ',
      conj: base + 'িয়ে',
      past: ch + 'ল',
      fut: ch + 'ব',
      hab: ch + 'ত',
      noun: ch + 'নোর',
    },
    (g) => add(g),
  );
  for (const e of ['য়', 'ই', 'ন', 'ও', 'স']) SADHU_VALID.add(canon(sa + e));
}
for (const w of 'খায় খাই খান খাও যায় যাই যান যাও পায় পাই পান পাও হয় হই হন হও দেয় দিই দেন দাও দিস নেয় নিই নেন নাও গায় গাই চাই চায় চান করে বলে দেখে'.split(' ')) {
  SADHU_VALID.add(canon(w));
}

// Distinctive endings: a word ending like this is a sadhu verb even if its root is not listed.
// Built from canonical (NFC) strings so য়/ড়/ঢ় match however they were typed.
const CONS = '[\\u0995-\\u09B9\\u09CE]\\u09BC?\\u0981?';
const ENDS = '(\\u09BF\\u09B2)?(\\u09C7|\\u09BF|\\u09C7\\u09A8|\\u09BF\\u09B8|\\u09BE\\u09AE|)$';
const re = (stem: string, mid: string) => new RegExp(`^(${stem})${canon(mid)}${ENDS}`, 'u');
const GENERIC: [RegExp, (m: RegExpMatchArray) => string][] = [
  [re(`.+${CONS}`, 'িয়াছ'), (m) => `${m[1]}েছ${m[2] ?? ''}${m[3]}`],
  [re(`.+${CONS}`, 'িতেছ'), (m) => `${m[1]}ছ${m[2] ?? ''}${m[3]}`],
  [re('.+', 'াইয়াছ'), (m) => `${m[1]}িয়েছ${m[2] ?? ''}${m[3]}`],
  [re('.+', 'াইতেছ'), (m) => `${m[1]}াচ্ছ${m[2] ?? ''}${m[3]}`],
];

const PARTICLES = ['ই', 'ও'];

/** Sadhu verb form → cholito, or null if the word isn't a (known) sadhu verb form. */
export function verbToCholito(word: string): VerbForm | null {
  const w = canon(word);
  const hit = FORWARD.get(w);
  if (hit) return hit;
  for (const p of PARTICLES) {
    if (w.length > 3 && w.endsWith(p)) {
      const inner = FORWARD.get(w.slice(0, -p.length));
      if (inner) return { ...inner, cholito: inner.cholito + p };
    }
  }
  if (NOT_VERBS.has(w)) return null;
  for (const [re, fn] of GENERIC) {
    const m = w.match(re);
    if (m && m[1].length >= 2) return { cholito: canon(fn(m)), sure: false, kind: 'perf' };
  }
  return null;
}

// Reverse direction (cholito → sadhu), only for forms that cannot also be read as sadhu.
const REVERSE = new Map<string, string>();
const REVERSE_SKIP = new Set('মানব মানত বসত ভরত সরব পরত পরব পারল কাটল খেল বলে করে দেখে লিখে চলে'.split(' ').map(canon));
const ARCHAIC = canon('কহ');
for (const [sadhu, f] of FORWARD) {
  if (SADHU_VALID.has(f.cholito) || REVERSE_SKIP.has(f.cholito) || sadhu.startsWith(ARCHAIC)) continue;
  if (!REVERSE.has(f.cholito)) REVERSE.set(f.cholito, sadhu);
}

/** Cholito verb form → its sadhu equivalent, or null if not a clear cholito-only verb form. */
export function verbToSadhu(word: string): string | null {
  const w = canon(word);
  const hit = REVERSE.get(w);
  if (hit) return hit;
  for (const p of PARTICLES) {
    if (w.length > 3 && w.endsWith(p)) {
      const inner = REVERSE.get(w.slice(0, -p.length));
      if (inner) return inner + p;
    }
  }
  return null;
}

/** Present-tense forms that take the negative নি: করে + নাই → করেনি. */
export function isPresentVerb(word: string): boolean {
  const w = canon(word);
  if (!SADHU_VALID.has(w)) return false;
  return /(ে|ি|ন|স|়|ই|ও)$/u.test(w) && !FORWARD.has(w);
}

export const stats = () => ({ forward: FORWARD.size, reverse: REVERSE.size });
