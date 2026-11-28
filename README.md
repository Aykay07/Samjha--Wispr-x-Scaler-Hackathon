# समझा · Samjha

### A thumbprint proves you were there. Samjha proves you understood.
#### अँगूठा बताता है कि आप वहाँ थीं। समझा बताता है कि आपने समझा।

**Built for _India Runs on Voice_ (Scaler × Wispr Flow), Round 2.** Team **Larping24×7**.

[![docker compose up](https://github.com/anushka11p/Samjha--Wispr-x-Scaler-Hackathon/actions/workflows/docker-compose.yml/badge.svg)](https://github.com/anushka11p/Samjha--Wispr-x-Scaler-Hackathon/actions/workflows/docker-compose.yml)

RBI mandates that the KFS be provided in a language understood by the borrower. Samjha adds a verifiable understanding check before loan acceptance, rather than treating document delivery as proof of comprehension. Before a loan is signed, the borrower hears her RBI **Key Facts Statement** read aloud in her own language, then **explains it back in her own words**. Fixed rules check every answer. Only when all five facts are understood does it go on record, and she keeps her own copy.

> **Try it:** `docker compose up`, then open **http://localhost:8080** in **Chrome** and allow the microphone. The officer screen takes any loan: type its numbers or hold the mic and read it out (*“तीस हज़ार का लोन, छह सौ फीस, बारह महीने…”*). Then answer the way people actually talk: *“ढाई सौ”*, *“two fifty”*, *“दोनशे पन्नास”*, *“இருநூற்று ஐம்பது”* all become ₹250.

---

## The problem

Since **1 October 2024** the RBI requires a Key Facts Statement (KFS) for every retail and MSME loan: the real annual cost, every fee, the instalment, the late-payment rules. **A fee that isn't in the KFS can't be charged.** It exists to protect the borrower.

In practice, for a first-time borrower (India has roughly 6 crore microfinance borrowers, almost all women), it's one more paper in a language she may not read, explained in one rushed sentence, then thumbprinted. The thumbprint proves she was there. Nothing proves she understood.

## What Samjha does

On the loan officer's phone, at the moment of signing:

1. **Any loan, typed or read aloud**: the officer enters her KFS (amount, fee, instalment, months, late fee, early-payoff charge and window) or holds the mic and reads it out in Hindi, Marathi or English; the form fills itself as they speak. In-hand amount, total, cost and APR are worked out from those numbers, and every sentence Samjha says, in all four languages, is built from them.
2. **She's asked first**: before Samjha listens, it asks her consent in her language. If she says no, she answers every question by tapping pictures instead, and nothing of her voice is kept.
3. **Explains, out loud**: five facts from *her* KFS, one at a time, in Hindi, Marathi, Tamil or English, each with a picture (the fee taken out of the loan, a dot per instalment, the real cost highlighted, late-fee coins, the early-payoff window).
4. **She says it back, hands-free**: after each question Samjha listens on its own; pressing the mic turns it into push-to-talk. A right answer goes straight through. A wrong-looking number is read back first (*“आपने कहा ₹500, सही है?”*), so a misheard number is never marked against her.
5. **Checked by rules, not AI**: her words go through a deterministic grammar of Indian number words and are compared with the KFS. Wrong: a gentle re-explanation and a *fresh* question (2 late instalments become 3; a payoff month before the window becomes one after it), up to three tries.
6. **On record, and hers**: when all five are right, the record (the loan's numbers, her consent, her exact words, tries, timing, how she answered) gets a SHA-256 integrity code and a rubber-stamp मुहर. She scans a QR code and keeps a copy that replays in her language, rebuilt from the record alone, with the code re-checked on her phone.
7. **Officer hand-back**: if a fact still isn't understood after three tries, the officer is told exactly which one, explains it in person, and she's asked only those again. Nothing is recorded as understood until all five are said back.

### Rules it never breaks
- No listening without her yes.
- A microphone that didn't hear her is **never** counted as her not understanding. Silence gets one gentle prompt, then pictures; a blocked mic goes straight to pictures.
- *“समझ नहीं आया”* / *“I didn't understand”* means **explain again**, not a wrong answer.
- Questions are re-drawn every session and after every miss, so nobody can coach her to recite answers.
- No model decides whether she understood. The same words always give the same verdict.

## Why lenders adopt it

The strong party pays because it protects them; the borrower is protected as a side effect.
- **Compliance you can show**: KFS explained in a language she understands, with her consent and her answers on record in her own voice.
- **Fewer “I was never told” disputes.**
- **Coaching shows up**: every answer is timed; suspiciously perfect, instant answers across a branch stand out.
- **Any KFS, read aloud**: no data entry beyond reading the statement out.
- **About five minutes**, on a phone the officer already carries.

---

## How it's built: the main architecture

```mermaid
flowchart LR
  O[Officer reads the KFS aloud] -->|dictation.ts| L[Loan terms\nkfs.ts: in hand, total, cost, APR]
  L --> X[Every sentence, 4 languages\ni18n.ts]
  K[Her consent] --> A
  A[Her voice] -->|Web Speech API, hi/mr/ta/en-IN| B[Transcript + alternatives]
  B --> C[Number grammar\nnumbers.ts, deterministic]
  B --> D[Intents\nyes/no, again, next, didn't understand]
  C --> E{Check against her KFS\nquestions.ts}
  D --> E
  E -->|right| F[Next fact]
  E -->|wrong| G[Read back, re-explain, fresh variant]
  E -->|3 misses| H[Officer explains in person]
  F -->|all 5| I[Integrity code + QR copy for her]
```

| Piece | What it does |
|---|---|
| `src/lib/kfs.ts` | The loan as data: any KFS, its derived terms (in hand, total, cost) and the APR worked out as the internal rate of return of what she receives against what she pays, plus plain-language checks on numbers that can't be taught. |
| `src/lib/dictation.ts` | The officer reads the KFS aloud and the form fills itself. Field words (लोन, फीस, महीने, किश्त, लेट फीस, प्रतिशत, loan, fee, EMI…) are paired with the number spoken just before or after them, choosing the reading where the most fields make sense together; it also splits numbers the recogniser runs together (“छह सौ बारह महीने” is ₹600 and 12 months). |
| `src/lib/numbers.ts` | Spoken numbers in Hindi, Marathi, Tamil, English and Hinglish: `ढाई सौ`, `साढ़े सात सौ`, `अट्ठाईस सौ साठ`, `दोनशे पन्नास`, `இரண்டாயிரத்து எண்ணூற்று அறுபது`, `two fifty`, `₹29,400`, Devanagari digits. It also skips numbers that belong to the question (the “2” in “2 किश्त देर से”). |
| `src/lib/intent.ts` | Yes/no in four languages (with “I don't know” treated as unsure, not no), plus again / next / didn't understand / “Marathi में बोलिए”. |
| `src/lib/questions.ts` | Teach-back questions from her KFS, randomised per session, with picture fallbacks. |
| `src/lib/i18n.ts` | Everything Samjha says, with the five facts written as functions of the loan's numbers. |
| `src/app/flow.ts` | The session state machine: consent → explain → ask → correct (or read back) → re-explain → record or hand back; hands-free listening and its quiet-time rules. |
| `src/voice/speech.ts` | Browser speech synthesis and recognition, with sentence chunking, hands-free and push-to-talk listening, a mic meter and answer recording. Amounts are spoken as words (`उनतीस हज़ार चार सौ रुपये`). |
| `src/lib/record.ts` | The record (loan numbers, consent, answers), its SHA-256 integrity code, and the QR copy link (the whole record travels inside the link: no server). |
| `src/components/app/OfficerSetup.tsx` | The officer's KFS form, live dictation and session settings (hands-free, keep her voice, faster voice). |
| `src/components/app/indian.tsx` | The rubber-stamp मुहर, the block-print buti border, the kolam lattice and the bilingual section labels. |
| `src/components/buddy/OrbBuddy.tsx` | Samjha's face: an orb in the palette's rosy brown that bobs while it talks, leans in and swells with her voice while it listens, hops for a right answer and sways gently for a wrong one. |
| `src/components/ui/frosted-folder-lookbook.tsx` | The KFS as a frosted plastic folder that opens into the five fact cards. |
| `src/components/ui/confused-crowd-footer.tsx` | The website footer: borrowers walk past looking at their phones, and each “?” turns into a “✓” as they cross the middle. |
| `src/voice/support.ts` | Knows when a browser can't hear her (Brave blocks the speech service; plain http; blocked or busy mic) so it's never counted as her being quiet. |

**Design.** A light palette with one colour per fact (dark green, moss, beige, rosy brown, midnight green): the five facts are literally the five swatches, plus haldi for "needs attention". One meaning per colour: rose is Samjha's voice and listening, moss is understood, haldi is retry or needs the officer. Paper surfaces are flat; only things you can press are soft clay. Plain Inter, Mukta and Hind Madurai for reading and for the officer's screens; rounded display type (Fredoka, Baloo for Indic scripts) only for the wordmark, the stamp and the big numbers she reads. Indian details are drawn, not decorated on: a rubber-stamp मुहर with the date when she's understood, block-print buti borders, a faint kolam lattice behind the hero, and every section labelled in Hindi as well as English.

**No API keys and no backend of ours.** Speech-to-text is Chrome's built-in recogniser, which sends her audio to Google's speech service; Samjha's voice uses the device's own voices. Everything after the transcript (numbers, right or wrong, the record) happens on the phone. The app is a static site and an installable PWA. No 3D library and no WebGL: everything is CSS, SVG and spring animation, so it stays smooth on budget Android phones.

The language packs were reviewed for natural, spoken phrasing: Tamil is rewritten in everyday spoken Tamil, Marathi is native-reviewed.

## Run it

### One command (Docker)

```bash
docker compose up
```

That's all: no keys, no `.env`, no database. It builds the app and serves it on **http://localhost:8080**; open that in **Chrome** and allow the microphone (`localhost` counts as a secure origin, so the mic and speech work). The terminal prints the address once it's up. Port 8080 taken? Change `"8080:80"` in `docker-compose.yml` to, say, `"9090:80"`.

`/` is the website, `/#/app` is the officer and borrower app, `/#/copy?d=…` is her copy. A GitHub Actions check runs `docker compose up` from a fresh clone on Intel and ARM Linux on every push.

### Without Docker

Requires Node 20+.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

100 tests cover the number grammar (round-tripping 0–99 and loan amounts in Hindi and Marathi, colloquial forms, Tamil fused numbers, English), the intents, browser voice support, officer dictation in Hindi, Marathi and English (words and the digits Chrome writes), the APR and loan checks, questions built from a custom loan, and the record's QR round trip and tamper check.

```bash
npm run build
```

## Honest limits
- Speech recognition needs **Chrome** (Android or desktop), and Chrome sends the audio to Google to turn it into text. Brave has the feature but blocks the speech service behind it; there, and in other browsers without it, the app says so and falls back to pictures and typing.
- The integrity code shows that her copy and the lender's record are the same record, and that nothing in it was changed. It doesn't prove who made it: anyone holding a record can compute a code. In production the lender signs the code on its server and her copy shows that signature.
- Voice quality depends on the device's installed voices. With no Marathi voice installed, Samjha reads Marathi with a Hindi voice (same script).
- Officer dictation is tuned for Hindi, Marathi and English.
- Demo data only: a sample lender and borrower, not a real loan. The demo is a fixed-rate small business loan, because RBI rules bar prepayment penalties on microfinance and floating-rate loans to individuals, and the demo shows an early-payoff charge.
- The record proves what she said back. It doesn't prove understanding on its own; the teach-back does that.
- Pilot numbers on the website (80%, half the complaints, under 5 minutes) are targets, not results.

## Built by voice
Built with Wispr Flow and Claude Code. Grok and ChatGPT reviewed the UX and the Tamil and Marathi copy.
