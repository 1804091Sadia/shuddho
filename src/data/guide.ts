import type { L10n } from '../engine/types.ts';

export interface GuideSection {
  id: string;
  title: L10n;
  body: L10n;
  examples?: [string, string][];
}

export const GUIDE: GuideSection[] = [
  {
    id: 'guru',
    title: { bn: 'গুরুচণ্ডালী দোষ কী?', en: 'What is guruchandali?' },
    body: {
      bn: 'একই লেখায় সাধু ও চলিত রীতি মিশিয়ে ফেলাকে গুরুচণ্ডালী দোষ বলে। যেমন “আমি স্কুলে আসিতে পারিনি” — “আসিতে” সাধু, “পারিনি” চলিত। পুরো লেখা এক রীতিতে লিখুন; এখন সাধারণত চলিত রীতিই ব্যবহার হয়।',
      en: 'Mixing sadhu and cholito forms in one text is called guruchandali. In “আমি স্কুলে আসিতে পারিনি”, “আসিতে” is sadhu but “পারিনি” is cholito. Keep one style throughout — today that is usually cholito.',
    },
    examples: [
      ['আসিতে পারিনি', 'আসতে পারিনি'],
      ['তাহার সঙ্গে দেখা হলো', 'তার সঙ্গে দেখা হলো'],
    ],
  },
  {
    id: 'forms',
    title: { bn: 'সাধু বনাম চলিত — চেনার উপায়', en: 'Sadhu vs cholito — how to tell' },
    body: {
      bn: 'মূল পার্থক্য ক্রিয়াপদ ও সর্বনামে। সাধুতে ক্রিয়া পূর্ণ রূপে থাকে (করিয়াছিলাম), চলিতে সংক্ষিপ্ত (করেছিলাম)। সর্বনামেও তাই: তাহার → তার, যাহা → যা।',
      en: 'The difference is mostly in verbs and pronouns. Sadhu keeps the full verb (করিয়াছিলাম); cholito shortens it (করেছিলাম). Pronouns too: তাহার → তার, যাহা → যা.',
    },
    examples: [
      ['করিয়াছিলাম', 'করেছিলাম'],
      ['যাইতেছে', 'যাচ্ছে'],
      ['লইয়া', 'নিয়ে'],
      ['রাখিয়া', 'রেখে'],
      ['করিবার', 'করার'],
      ['হইতে (ঢাকা হইতে)', 'থেকে'],
      ['তাহাদের', 'তাদের'],
      ['আসে নাই', 'আসেনি'],
    ],
  },
  {
    id: 'ikar',
    title: { bn: 'অতৎসম শব্দে ই-কার', en: 'ই-kar in non-Sanskrit words' },
    body: {
      bn: 'তৎসম (সংস্কৃত) নয় এমন শব্দে — দেশি, বিদেশি, তদ্ভব — দীর্ঘ ঈ-কার নয়, হ্রস্ব ই-কার হয়। ভাষা ও জাতির নামেও তাই।',
      en: 'Words that are not Sanskrit loans (native, foreign or derived words) take the short ই-kar, not ঈ-kar — including names of languages and nationalities.',
    },
    examples: [
      ['সরকারী', 'সরকারি'],
      ['তৈরী', 'তৈরি'],
      ['বাড়ী', 'বাড়ি'],
      ['ইংরেজী', 'ইংরেজি'],
      ['শ্রেণী', 'শ্রেণি'],
      ['জানুয়ারী', 'জানুয়ারি'],
    ],
  },
  {
    id: 'reph',
    title: { bn: 'রেফের পরে দ্বিত্ব নয়', en: 'No doubling after reph (র্)' },
    body: {
      bn: 'রেফ (র্)-এর পরে ব্যঞ্জনবর্ণ দ্বিত্ব হয় না।',
      en: 'A consonant is not doubled after reph (র্).',
    },
    examples: [
      ['কার্য্য', 'কার্য'],
      ['কর্ম্ম', 'কর্ম'],
      ['সূর্য্য', 'সূর্য'],
      ['অর্দ্ধ', 'অর্ধ'],
    ],
  },
  {
    id: 'foreign',
    title: { bn: 'বিদেশি শব্দে স, ন, অ্যা', en: 'Foreign words: স, ন, অ্যা' },
    body: {
      bn: 'ইংরেজি ‘s’ ধ্বনিতে ‘ষ’ নয়, ‘স’; বিদেশি শব্দে ‘ণ’ নয়, ‘ন’; আর ইংরেজি ‘a’ (অ্যা) ধ্বনি লিখুন ‘অ্যা’ দিয়ে।',
      en: 'For an English “s” write স (not ষ); foreign words take ন (not ণ); and the English “a” sound is written অ্যা.',
    },
    examples: [
      ['পোষ্ট', 'পোস্ট'],
      ['ষ্টেশন', 'স্টেশন'],
      ['গভর্ণর', 'গভর্নর'],
      ['ধরণ', 'ধরন'],
      ['এ্যাপ', 'অ্যাপ'],
    ],
  },
  {
    id: 'visarga',
    title: { bn: 'বিসর্গ আর কোলন', en: 'Visarga and colon' },
    body: {
      bn: 'শব্দের শেষে বিসর্গ (ঃ) বাদ যায় — মূলত, প্রধানত। আর “বিষয়:”, “নাম:”-এ কোলন (:) দিন, বিসর্গ নয়। দাঁড়ির (।) আগে ফাঁকা নয়, পরে একটি ফাঁকা দিন।',
      en: 'Drop a final visarga (ঃ) — মূলত, প্রধানত. In “বিষয়:” or “নাম:” use a colon (:), not a visarga. No space before a dari (।), one space after it.',
    },
    examples: [
      ['মূলতঃ', 'মূলত'],
      ['বিষয়ঃ', 'বিষয়:'],
      ['ছাত্রী ।', 'ছাত্রী।'],
    ],
  },
  {
    id: 'ta',
    title: { bn: '-তা, -ত্ব যোগে ভুল', en: 'Mistakes with -তা and -ত্ব' },
    body: {
      bn: '“ঈ”-কারান্ত শব্দে -তা যুক্ত হলে ই-কার হয় (সহযোগী → সহযোগিতা)। আর যে শব্দ নিজেই বিশেষ্য, তাতে আবার -তা লাগে না (দারিদ্র্য, সৌজন্য)।',
      en: 'When -তা is added to a word ending in ী, it becomes ি (সহযোগী → সহযোগিতা). Nouns that are already nouns don’t take another -তা (দারিদ্র্য, সৌজন্য).',
    },
    examples: [
      ['সহযোগীতা', 'সহযোগিতা'],
      ['প্রতিযোগীতা', 'প্রতিযোগিতা'],
      ['দারিদ্রতা', 'দারিদ্র্য'],
      ['সৌজন্যতা', 'সৌজন্য'],
    ],
  },
  {
    id: 'plain',
    title: { bn: 'সহজ করে লেখার তিন কৌশল', en: 'Three ways to write plainly' },
    body: {
      bn: '১) বাক্য ছোট রাখুন — ২০ শব্দের কম। ২) চেনা শব্দ বেছে নিন — “প্রদান করা”র বদলে “দেওয়া”। ৩) কর্তা আগে আনুন — “আবেদন গ্রহণ করা হবে”-র বদলে “আমরা আবেদন নেব”।',
      en: '1) Keep sentences short — under 20 words. 2) Choose everyday words — “দেওয়া” instead of “প্রদান করা”. 3) Put the doer first — “আমরা আবেদন নেব” instead of “আবেদন গ্রহণ করা হবে”.',
    },
  },
];
