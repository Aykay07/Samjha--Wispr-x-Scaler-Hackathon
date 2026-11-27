# समझा · Samjha

### A thumbprint proves you were there. Samjha proves you understood.

**Built for _India Runs on Voice_ (Scaler × Wispr Flow), Round 2.** Team **Larping24×7**.

RBI mandates that the KFS be provided in a language understood by the borrower. Your system adds a verifiable understanding check before loan acceptance, rather than treating document delivery as proof of comprehension. Before a loan is signed, the borrower hears her RBI **Key Facts Statement** read aloud in her own language, then **explains it back in her own words**. Fixed rules check every answer. Only when all five facts are understood is a sealed proof of understanding created, and she keeps her own copy.

> **Try it:** run it locally (below) and open `/#/app` in **Chrome**, then allow the microphone. Hold the mic and answer the way people actually talk: *“ढाई सौ”*, *“two fifty”*, *“दोनशे पन्नास”*, *“இருநூற்று ஐம்பது”* all become ₹250.

---

## The problem

Since **1 October 2024** the RBI requires a Key Facts Statement (KFS) for every retail and MSME loan: the real annual cost, every fee, the instalment, the late-payment rules. **A fee that isn't in the KFS can't be charged.** It exists to protect the borrower.

In practice, for a first-time borrower (India has roughly 6 crore microfinance borrowers, almost all women), it's one more paper in a language she may not read, explained in one rushed sentence, then thumbprinted. The thumbprint proves she was there. Nothing proves she understood.

## What Samjha does

On the loan officer's phone, at the moment of signing:

1. **Explains, out loud**: five facts from *her* KFS, one at a time, in Hindi, Marathi, Tamil or English, each with a picture (the fee taken out of the loan, a 12-month ring for the instalment, the real cost highlighted, late-fee coins, a six-month line for early payoff).
2. **She says it back**: hold to talk, like a WhatsApp voice note. Samjha repeats the number it heard (*“आपने कहा ₹500, सही है?”*) and she confirms with her voice or one big button.
3. **Checked by rules, not AI**: her words go through a deterministic grammar of Indian number words and are compared with the KFS. Wrong: a gentle re-explanation and a *fresh* question (2 late instalments become 3), up to three tries.
4. **Sealed, and hers**: when all five are right, the record (her exact words, tries, timing, how she answered) is hashed with SHA-256. She scans a QR code and keeps a copy that replays in her language, with the seal re-verified on her phone.
5. **Officer hand-back**: if a fact still isn't understood after three tries, the officer is told exactly which one, explains it in person, and she's asked only those again. Nothing is sealed until all five are said back.

### Rules it never breaks
- A microphone that didn't hear her is **never** counted as her not understanding. Two failed hearings and she can answer by tapping a picture instead.
- *“समझ नहीं आया”* / *“I didn't understand”* means **explain again**, not a wrong answer.
- Questions are re-drawn every session and after every miss, so nobody can coach her to recite answers.
- No model decides whether she understood. The same words always give the same verdict.

## Why lenders adopt it

The strong party pays because it protects them; the borrower is protected as a side effect.
- **Compliance you can show**: KFS explained in a language she understands, acceptance on record in her own voice.
- **Fewer “I was never told” disputes.**
- **Coaching shows up**: every answer is timed; suspiciously perfect, instant answers across a branch stand out.
- **About five minutes**, on a phone the officer already carries.

---

## How it's built- The main architecture

```mermaid
flowchart LR
  A[Her voice] -->|Web Speech API, hi/mr/ta/en-IN| B[Transcript + alternatives]
  B --> C[Number grammar\nnumbers.ts, deterministic]
  B --> D[Intents\nyes/no, again, next, didn't understand]
  C --> E{Check against KFS\nquestions.ts}
  D --> E
  E -->|right| F[Next fact]
  E -->|wrong| G[Re-explain + fresh variant]
  E -->|3 misses| H[Officer explains in person]
  F -->|all 5| I[SHA-256 seal\nQR copy for her]
```

| Piece | What it does |
|---|---|
| `src/lib/numbers.ts` | Spoken numbers in Hindi, Marathi, Tamil, English and Hinglish: `ढाई सौ`, `साढ़े सात सौ`, `अट्ठाईस सौ साठ`, `दोनशे पन्नास`, `இரண்டாயிரத்து எண்ணூற்று அறுபது`, `two fifty`, `₹29,400`, Devanagari digits. It also skips numbers that belong to the question (the “2” in “2 किश्त देर से”). |
| `src/lib/intent.ts` | Yes/no in four languages (with “I don't know” treated as unsure, not no), plus again / next / didn't understand / “Marathi में बोलिए”. |
| `src/lib/questions.ts` | Teach-back questions from the KFS, randomised per session, with picture fallbacks. |
| `src/app/flow.ts` | The session state machine: explain → ask → confirm → correct or re-explain → seal or hand back. |
| `src/voice/speech.ts` | Browser speech synthesis and recognition, with sentence chunking, push-to-talk, a mic meter and answer recording. Amounts are spoken as words (`उनतीस हज़ार चार सौ रुपये`). |
| `src/lib/record.ts` | The sealed record, SHA-256, and the QR copy link (the whole record travels inside the link: no server). |
| `src/components/buddy/OrbBuddy.tsx` | Samjha's face: an orb in the palette's rosy brown that bobs while it talks, leans in and swells with her voice while it listens, hops for a right answer and sways gently for a wrong one. |
| `src/components/ui/frosted-folder-lookbook.tsx` | The KFS as a frosted plastic folder that opens into the five fact cards. |
| `src/components/ui/confused-crowd-footer.tsx` | The website footer: borrowers walk past looking at their phones, and each “?” turns into a “✓” as they cross the middle. |
| `src/voice/support.ts` | Knows when a browser can't hear her (Brave blocks the speech service; plain http; blocked or busy mic) so it's never counted as her being quiet. |

**Design.** A flat, light palette with one colour per fact (dark green, moss, beige, rosy brown, midnight green): the five facts are literally the five swatches. Rounded display type (Fredoka, Baloo for Indic scripts) for the big words; plain Inter, Mukta and Hind Madurai for everything people read for meaning; IBM Plex Mono for small labels.

**No API keys, no backend.** Speech runs on the browser's own engines; the app is a static site and an installable PWA that works offline once loaded. No 3D library and no WebGL: everything is CSS, SVG and spring animation, so it stays smooth on budget Android phones.

The language packs were reviewed for natural, spoken phrasing: Tamil is rewritten in everyday spoken Tamil, Marathi is native-reviewed.

## Run it

Requires Node 20+.

```bash
npm install
```

```bash
npm run dev
```

Open the printed URL: `/` is the website, `/#/app` is the borrower app, `/#/copy?d=…` is her copy.

```bash
npm test
```

67 tests cover the number grammar (round-tripping 0–99 and the loan's amounts in Hindi and Marathi, colloquial forms, Tamil fused numbers, English) and the intents.

```bash
npm run build
```

## Honest limits
- Speech recognition needs **Chrome** (Android or desktop). Brave has the feature but blocks the speech service behind it; there, and in other browsers without it, the app says so and falls back to pictures and typing.
- Voice quality depends on the device's installed voices. With no Marathi voice installed, Samjha reads Marathi with a Hindi voice (same script).
- Demo data only: a sample lender and borrower, not a real loan.
- The seal proves the record wasn't changed. It doesn't prove understanding on its own; the teach-back does that.

## Built by voice
Built with Wispr Flow and Claude Code. Grok and ChatGPT reviewed the UX and the Tamil and Marathi copy.
