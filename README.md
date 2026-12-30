# শুদ্ধ · Shuddho

**A free Bangla writing checker that runs entirely in your browser.**

Live: **https://shuddho-bd.vercel.app** · Android app: **[Shuddho.apk](https://github.com/1804091Sadia/shuddho/releases/latest/download/Shuddho.apk)** · Works offline · Bangla / English interface

Most Bangla spell checkers only look at single words. Shuddho also checks the things that teachers, editors and office readers actually mark in red:

| | What it does |
|---|---|
| **গুরুচণ্ডালী (style mixing)** | Detects when *sadhu* (formal) and *cholito* (standard colloquial) forms are mixed in one text, works out which style the text mostly uses, and flags the odd ones out, e.g. `করিয়াছি` in a cholito letter. |
| **সাধু → চলিত conversion** | Converts a whole sadhu passage to cholito and shows every changed word. Tap a word to see why it changed or to pick another form (`হইতে` → `থেকে` / `হতে`). |
| **Standard spelling** | Bangla Academy standard spellings (`শ্রেণী` → `শ্রেণি`, `সরকারী` → `সরকারি`, `জানুয়ারী` → `জানুয়ারি`) with suffix handling (`শ্রেণীর`, `সরকারীভাবে`), plus pattern rules such as reph doubling (`কার্য্য` → `কার্য`). |
| **Punctuation and Unicode** | `.` instead of `।`, spaces before `।`, visarga `ঃ` typed as a colon (`বিষয়ঃ` → `বিষয়:`), double spaces, repeated words, broken ো/ৌ sequences, and legacy (Bijoy) text detection. |
| **Plain words** | Optional suggestions for simpler everyday words (`প্রদান` → `দেওয়া`, `অবগত` → `জানা`). |
| **Readability** | A transparent score from sentence length, long words and passive phrases. It lists the long sentences so you can split them. |
| **Amounts in words** | `১২,৫০,০০০` → *বারো লক্ষ পঞ্চাশ হাজার টাকা মাত্র* / *Twelve Lakh Fifty Thousand Taka Only*, in the lakh/crore system, formal or everyday style, ready for cheques, invoices and applications. |

## Android app

Download **[Shuddho.apk](https://github.com/1804091Sadia/shuddho/releases/latest/download/Shuddho.apk)** from the [latest release](https://github.com/1804091Sadia/shuddho/releases/latest), open it, and allow "install unknown apps" for your browser when asked. It needs Android 8 or newer and asks for no permissions.

In any app (Messenger, Gmail, a notes app, a file manager), select some text or a `.txt`/`.docx` file, tap **Share**, then choose **শুদ্ধ-এ যাচাই করুন / Check in Shuddho**. The text opens straight in the checker.

The website can also be installed from the browser menu ("Add to Home screen") on any phone, including iPhone.

## Privacy

Nothing you type leaves your device. There is no server, account, analytics or AI API. All checks are plain TypeScript rules that run in the page. Your draft is saved only in your browser's local storage.

## How it works

The engine (`src/engine/`) is rule-based and deterministic, so every suggestion can be explained:

- **Verb generation.** Sadhu and cholito verb forms are *generated* from lists of verb roots and tense endings, not typed by hand. That gives about 7,400 sadhu → cholito mappings, including vowel harmony (`রাখিয়া` → `রেখে`, `লিখিবার` → `লেখার`). Forms that are ambiguous (`মরিয়া`, `চিনিতে`) or that are really nouns (`পরিবার`, `বাড়িতে`, `লিখিত`) are excluded or marked "check this".
- **Style detection.** Every sadhu marker and cholito marker is counted. The minority style is flagged, so a mostly-sadhu text gets the opposite advice to a mostly-cholito one.
- **Context rules.** For example, `নাই` after a present-tense verb becomes the `-নি` ending (`যাই নাই` → `যাইনি`), and `হইতে` becomes `হতে` before a verb and `থেকে` otherwise.
- **Unicode care.** `য়`, `ড়` and `ঢ়` can be typed as one character or as two. Shuddho matches both and writes each fix in the same form your text already uses.
- Each issue is marked as a **sure** fix (safe to apply with *Fix all*) or a **check** suggestion that needs a human decision.

## Limits

- The spelling list covers about 220 common words where people often go wrong. It is not a full dictionary, so a word with no mark is not guaranteed to be correct.
- The readability score is a heuristic, not a validated grade level.
- Sadhu → cholito conversion handles verbs, pronouns and common function words (`অদ্য` → `আজ`). Other formal vocabulary is left as it is.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # engine tests (Node 22+)
npm run build    # type-check + production build in dist/
```

Stack: Vite, React 19, TypeScript, a service worker for offline use, the Hind Siliguri font, and fflate for reading `.docx` files.

## Project layout

```
src/engine/     rule engine: verbs, lexicon, spelling, punctuation, register, readability, numbers
src/components/ check, convert, numbers and settings screens
src/data/       samples and the in-app style guide
tests/          engine tests (node --test)
```

## License

MIT © 2026 Sadia Islam Nova
