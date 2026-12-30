import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applySure, canon, check, findSadhu, groupBd, numberBn, numberEn, parseAmount, takaBn, takaEn, toCholito, verbToCholito } from '../src/engine/index.ts';
import { CHECK_SAMPLES, SADHU_SAMPLE } from '../src/data/samples.ts';

const c = (s: string) => canon(s);
const conv = (w: string) => verbToCholito(w)?.cholito ?? null;

test('sadhu verb forms convert to cholito', () => {
  const cases: [string, string][] = [
    ['করিয়াছিলাম', 'করেছিলাম'],
    ['রাখিয়া', 'রেখে'],
    ['আসিয়াছে', 'এসেছে'],
    ['আসিল', 'এল'],
    ['যাইতেছিল', 'যাচ্ছিল'],
    ['হইল', 'হলো'],
    ['হইয়াছে', 'হয়েছে'],
    ['কহিলেন', 'বললেন'],
    ['লইয়া', 'নিয়ে'],
    ['পাঠাইয়াছি', 'পাঠিয়েছি'],
    ['দাঁড়াইয়া', 'দাঁড়িয়ে'],
    ['পৌঁছাইবার', 'পৌঁছানোর'],
    ['লিখিবার', 'লেখার'],
    ['শুনিবার', 'শোনার'],
    ['করিয়াই', 'করেই'],
    ['খাইয়া', 'খেয়ে'],
    ['দিব', 'দেব'],
    ['আসিও', 'এসো'],
    ['ভিজিতে', 'ভিজতে'],
    ['রহিল', 'রইল'],
    ['হইত', 'হতো'],
    ['জানাইতেছি', 'জানাচ্ছি'],
    ['বুঝাইয়া', 'বুঝিয়ে'],
    ['শিখাইতেছেন', 'শেখাচ্ছেন'],
    ['থাকিবে', 'থাকবে'],
    ['পারিয়াছি', 'পেরেছি'],
  ];
  for (const [s, ch] of cases) assert.equal(conv(s), c(ch), s);
});

test('names, nouns and adjectives are never treated as verbs', () => {
  for (const w of ['সাদিয়া', 'রাশিয়া', 'এশিয়া', 'পরিবার', 'লিখিত', 'চলিত', 'মিলিত', 'মোবাইল', 'ভাইয়া', 'দাখিল', 'উকিল', 'দলিল', 'মিছিল', 'বিল', 'ফাইল', 'মানব', 'কুষ্টিয়া', 'মিডিয়া']) {
    assert.equal(verbToCholito(w), null, w);
  }
});

test('full sadhu passage becomes cholito', () => {
  const out = toCholito(SADHU_SAMPLE);
  for (const w of ['তার', 'নিয়ে', 'যাচ্ছিল', 'সঙ্গে', 'তাদের', 'হলো', 'বললেন', 'যাচ্ছ', 'হবে', 'ফিরে', 'এসো', 'হেসে', 'বলল', 'করেই', 'ফিরব', 'তারা', 'পৌঁছানোর', 'নামল', 'দাঁড়িয়ে', 'রইল', 'ভিজতে', 'ভাবতে', 'লাগল', 'শুনলে', 'হতো', 'দেখল', 'রেঁধে', 'রেখেছেন', 'কেউ', 'বাইরে', 'যায়নি']) {
    assert.ok(out.normalize('NFC').includes(c(w)), `missing ${w}\n${out}`);
  }
  for (const w of ['তাহার', 'লইয়া', 'যাইতেছিল', 'সহিত', 'কহিলেন', 'হইবে', 'করিয়াই', 'তাহারা', 'হইত', 'নাই']) {
    assert.ok(!out.normalize('NFC').includes(c(w)), `still has ${w}`);
  }
  assert.ok(out.includes('থেকেই'), 'সকাল হইতেই → সকাল থেকেই');
});

test('হইতে: "from" vs "to be"', () => {
  const [from] = findSadhu('ঢাকা হইতে এসেছি');
  assert.equal(from.options[0], 'থেকে');
  assert.equal(from.sure, false);
  const [be] = findSadhu('এমন হইতে পারে');
  assert.equal(be.options[0], 'হতে');
  assert.equal(findSadhu('আমি অপেক্ষা করিতেছি').filter((x) => x.from === 'অপেক্ষা').length, 0, 'অপেক্ষা করা = wait');
});

test('নাই after a verb joins as -নি', () => {
  assert.equal(toCholito('সে আসে নাই।'), 'সে আসেনি।');
  assert.equal(toCholito('ঘরে কেহ নাই।'), 'ঘরে কেউ নেই।');
});

test('guruchandali: sadhu words inside cholito text are flagged', () => {
  const r = check(CHECK_SAMPLES[0].text);
  assert.equal(r.register.style, 'mixed');
  const mix = r.issues.filter((i) => i.cat === 'mixing').map((i) => `${i.text}→${i.fixes[0]}`);
  assert.ok(mix.includes('হইতে→থেকে'), mix.join(' '));
  assert.ok(mix.includes('আসিতে→আসতে'), mix.join(' '));
  assert.ok(mix.includes('থাকিব→থাকব'), mix.join(' '));
});

test('cholito words inside sadhu text are flagged with the sadhu form', () => {
  const r = check('সে বাড়ি ফিরিয়া দেখিল, মা রান্না করিতেছেন। তাহার পর সে বই পড়িতে বসিল। কিছুক্ষণ পরে সে ঘুমিয়ে পড়েছে।');
  assert.equal(r.register.style, 'mixed');
  const mix = r.issues.filter((i) => i.cat === 'mixing');
  assert.ok(mix.some((i) => i.text === 'পড়েছে' && c(i.fixes[0]) === c('পড়িয়াছে')), JSON.stringify(mix));
});

test('pure styles are not flagged as mixed', () => {
  assert.equal(check(SADHU_SAMPLE).register.style, 'sadhu');
  assert.equal(check('আমি কাল বাজারে গিয়েছিলাম। সেখানে তার সঙ্গে দেখা হলো।').register.style, 'cholito');
});

test('standard spelling, with suffixes', () => {
  const r = check(CHECK_SAMPLES[1].text);
  const sp = r.issues.filter((i) => i.cat === 'spelling').map((i) => `${i.text}→${i.fixes[0]}`);
  for (const x of ['প্রতিযোগীতা→প্রতিযোগিতা', 'প্রতিযোগীতায়→প্রতিযোগিতায়', 'জানুয়ারী→জানুয়ারি', 'জানুয়ারীর→জানুয়ারির', 'শ্রেণী→শ্রেণি']) {
    assert.ok(sp.map(c).includes(c(x)), `${x} not in ${sp.join(' ')}`);
  }
  const p = check('কার্য্য সম্পন্ন হলো। অর্দ্ধেক কাজ বাকি। এ্যাপটি ভালো। মূলতঃ এটাই কথা।').issues.filter((i) => i.cat === 'spelling').map((i) => i.fixes[0]);
  assert.deepEqual(p.map(c), ['কার্য', 'অর্ধেক', 'অ্যাপটি', 'মূলত'].map(c));
});

test('punctuation: dari, visarga-colon, spaces', () => {
  const r = check(CHECK_SAMPLES[0].text);
  const pu = r.issues.filter((i) => i.cat === 'punct');
  assert.ok(pu.some((i) => i.text.endsWith('ঃ') && i.fixes[0].endsWith(':')), 'বিষয়ঃ');
  assert.ok(pu.some((i) => i.text === ' ।' && i.fixes[0] === '।'), 'space before dari');
  assert.ok(pu.some((i) => i.text === '।' && i.fixes[0] === '। '), 'missing space after dari');
  const n = check(CHECK_SAMPLES[1].text).issues.filter((i) => i.cat === 'punct');
  assert.ok(n.some((i) => i.text === '.' && i.fixes[0] === '।'), 'full stop → dari');
  assert.ok(n.some((i) => i.text === '  ' && i.fixes[0] === ' '), 'double space');
  // Legitimate doubling and abbreviations are left alone.
  assert.equal(check('সে ধীরে ধীরে হাঁটে। মো. করিম এবং ড. রহিম এলেন।').issues.filter((i) => i.cat === 'punct').length, 0);
});

test('unicode: split o-kar is caught', () => {
  const r = check('আমি বাড়ি যাব না, তুমি কেোথায়?');
  assert.ok(r.issues.some((i) => i.cat === 'unicode' && i.fixes[0].includes('ো')));
});

test('Fix all applies only safe fixes and leaves a cleaner text', () => {
  const text = CHECK_SAMPLES[0].text;
  const first = check(text);
  const { text: fixed, count } = applySure(text, first.issues);
  assert.ok(count >= 8, `fixed ${count}`);
  const again = check(fixed);
  assert.ok(again.issues.filter((i) => i.sure && i.cat !== 'simple').length < first.issues.filter((i) => i.sure).length);
  assert.ok(fixed.includes('বিষয়:'));
  assert.ok(fixed.includes('শ্রেণির'));
});

test('য় typed either way gives suggestions in the same form', () => {
  const composed = 'যাহা হইয়াছে';
  const decomposed = 'যাহা হইয়াছে';
  assert.ok(toCholito(composed).includes('য়'));
  assert.ok(!toCholito(decomposed).includes('য়'));
});

test('readability favours short sentences', () => {
  const easy = check('আমি স্কুলে যাই। আমার বন্ধু আসে। আমরা খেলি।').readability;
  const hard = check(CHECK_SAMPLES[1].text).readability;
  assert.ok(easy.score > hard.score, `${easy.score} vs ${hard.score}`);
  assert.ok(hard.longSentences.length >= 1);
});

test('numbers in Bangla and English words', () => {
  assert.equal(numberBn(0n), 'শূন্য');
  assert.equal(numberBn(29n), 'ঊনত্রিশ');
  assert.equal(numberBn(99n), 'নিরানব্বই');
  assert.equal(numberBn(105n), 'একশত পাঁচ');
  assert.equal(numberBn(12345678n), 'এক কোটি তেইশ লক্ষ পঁয়তাল্লিশ হাজার ছয়শত আটাত্তর');
  assert.equal(numberBn(250000n, 'everyday'), 'দুই লাখ পঞ্চাশ হাজার');
  assert.equal(numberBn(350n, 'everyday'), 'তিনশো পঞ্চাশ');
  assert.equal(numberEn(12345678n), 'One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight');
  const a = parseAmount('১২,৫০০.৫০')!;
  assert.equal(takaBn(a.whole, a.fraction), 'বারো হাজার পাঁচশত টাকা পঞ্চাশ পয়সা মাত্র');
  assert.equal(takaEn(a.whole, a.fraction), 'Twelve Thousand Five Hundred Taka and Fifty Paisa Only');
  assert.equal(groupBd(1234567n, '5', true), '12,34,567.50');
  assert.equal(parseAmount('abc'), null);
});

test('common nouns that look like infinitives are left alone', () => {
  for (const w of ['বাড়িতে', 'জমিতে', 'ছুটিতে', 'সারিতে', 'পালিত', 'বাড়িতেই']) assert.equal(verbToCholito(w), null, w);
  assert.equal(verbToCholito('হাসিতে')?.sure, false);
  assert.equal(check(CHECK_SAMPLES[2].text).register.style, 'mixed');
});
