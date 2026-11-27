import * as React from "react"
import { Link } from "react-router-dom"
import { motion } from "motion/react"
import QRCode from "qrcode"
import { ArrowRight, Mic } from "lucide-react"
import FuzzyCritterFooter, { type Critter } from "@/components/ui/fuzzy-critter-footer"
import { Logo } from "@/components/app/parts"
import { FACT_TONE, headline } from "@/components/app/visuals"
import { PhoneFrame } from "./AppPage"
import { pickAnswer, type Lang } from "@/lib/numbers"
import { FACTS, LOAN, COST, type FactId } from "@/lib/kfs"
import { canonical, copyUrl, encodeCopy, sha256, type SealedRecord } from "@/lib/record"
import { cn, rupees } from "@/lib/utils"

const GITHUB = "https://github.com/anushka11p/Samjha--Wispr-x-Scaler-Hackathon"

const up = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] as const },
}

/** Real outputs of the real parser. */
const SAID: Array<[string, Lang]> = [
  ["ढाई सौ", "hi"],
  ["two fifty", "en"],
  ["दोनशे पन्नास", "mr"],
  ["இருநூற்று ஐம்பது", "ta"],
  ["अट्ठाईस सौ साठ", "hi"],
  ["साढ़े सात सौ", "hi"],
]

const FACT_EN: Record<FactId, [string, string]> = {
  inHand: ["In her hand", `${rupees(LOAN.amount)} loan, minus a ${rupees(LOAN.processingFee)} fee taken at the start.`],
  monthly: ["Every month", `${LOAN.months} instalments of the same amount.`],
  total: ["Total she pays back", `${rupees(COST)} more than she receives: the real cost of the loan.`],
  lateFee: ["If she pays late", "Charged on every late instalment."],
  earlyPayoff: ["Paying off early", "A 2% charge in the first 6 months, nothing after."],
}

const CRITTERS: Critter[] = [
  { shape: "cloud", colors: ["#c98478", "#f6d3ca"], eyes: "pills", size: 1.1 },
  { shape: "flower", colors: ["#839958", "#d8e2b8"], eyes: "short", size: 0.9 },
  { shape: "cube", colors: ["#105666", "#8cc3cc"], eyes: "pills", size: 1.12 },
  { shape: "bean", colors: ["#0a3323", "#6f8f6a"], eyes: "big", size: 0.98 },
  { shape: "puff", colors: ["#d3968c", "#fbe3dc"], eyes: "dashes", size: 0.95 },
  { shape: "triangle", colors: ["#a9b98a", "#eef2d9"], eyes: "short", size: 1.0 },
]

function Star({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d="M12 0c.7 6.4 4.9 10.8 12 12-7.1 1.2-11.3 5.6-12 12-.7-6.4-4.9-10.8-12-12C7.1 10.8 11.3 6.4 12 0z" fill="currentColor" />
    </svg>
  )
}

async function sampleCopyUrl() {
  const now = Date.now()
  const r: SealedRecord = {
    v: 1,
    loan: LOAN.id,
    lender: LOAN.lender,
    borrower: LOAN.borrower.name,
    lang: "hi",
    started: now - 6 * 60 * 1000,
    sealed: now,
    facts: [
      { f: "inHand", ok: 1, n: 1, heard: "उनतीस हज़ार चार सौ", val: 29400, via: "voice" },
      { f: "monthly", ok: 1, n: 1, heard: "अट्ठाईस सौ साठ", val: 2860, via: "voice" },
      { f: "total", ok: 1, n: 2, heard: "चौंतीस हज़ार तीन सौ बीस", val: 34320, via: "voice" },
      { f: "lateFee", ok: 1, n: 1, heard: "पांच सौ रुपये", val: 500, via: "voice" },
      { f: "earlyPayoff", ok: 1, n: 1, heard: "हाँ, लगेगा", val: true, via: "voice" },
    ],
  }
  return copyUrl(encodeCopy(r, await sha256(canonical(r))))
}

type InstallEvent = Event & { prompt: () => Promise<void> }

export default function Landing() {
  const [qr, setQr] = React.useState("")
  const [sample, setSample] = React.useState("")
  const [install, setInstall] = React.useState<InstallEvent | null>(null)

  React.useEffect(() => {
    const base = location.href.split("#")[0]
    void QRCode.toDataURL(base + "#/app", { margin: 1, width: 300, color: { dark: "#0a3323", light: "#ffffff" } }).then(setQr)
    void sampleCopyUrl().then(setSample)
    const on = (e: Event) => {
      e.preventDefault()
      setInstall(e as InstallEvent)
    }
    window.addEventListener("beforeinstallprompt", on)
    return () => window.removeEventListener("beforeinstallprompt", on)
  }, [])

  return (
    <div className="bg-paper text-forest">
      {/* ---------------- nav ---------------- */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-7 text-[14px] text-forest/70 md:flex">
            <a href="#facts" className="hover:text-forest">
              The five facts
            </a>
            <a href="#how" className="hover:text-forest">
              How it works
            </a>
            <a href="#lenders" className="hover:text-forest">
              For lenders
            </a>
            <a href={GITHUB} target="_blank" rel="noreferrer" className="hover:text-forest">
              GitHub
            </a>
          </nav>
          <Link to="/app" className="flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[14px] font-medium text-cream">
            Open the app <ArrowRight className="size-4" />
          </Link>
        </div>
      </header>

      {/* ---------------- hero ---------------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
        <div>
          <div className="mono text-[11px] text-forest/55">India Runs on Voice · Round 2</div>
          <div className="relative mt-4 inline-block">
            <Star className="absolute -left-6 top-2 size-5 text-rose" />
            <h1 className="display text-[96px] font-semibold leading-[0.9] tracking-[-0.03em] sm:text-[132px]">samjha</h1>
            <Star className="absolute -right-8 top-8 size-6 text-moss" />
            <Star className="absolute bottom-1 right-10 size-3.5 text-teal" />
          </div>
          <div className="mt-3 text-[15px] text-forest/60">[ proof of understanding, in her own voice ]</div>

          <p className="mt-9 max-w-xl text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[36px]">
            A thumbprint proves you were there. <span className="text-teal">Samjha proves you understood.</span>
          </p>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-forest/70">
            Before a loan is signed, the borrower hears her RBI Key Facts Statement in her own language, then explains it back in her own words. Fixed rules check every answer. Only then is the record sealed, and she keeps a copy.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/app" className="flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-[15px] font-medium text-cream">
              <Mic className="size-4" /> Try it with your voice
            </Link>
            <a href="#how" className="rounded-full border border-forest/25 px-6 py-3.5 text-[15px] font-medium">
              How it works
            </a>
          </div>
          <div className="mt-6 text-[14px] text-forest/55">हिंदी · मराठी · தமிழ் · English &nbsp;·&nbsp; no keys, no server</div>
        </div>

        <div className="mx-auto hidden lg:block">
          <PhoneFrame maxScale={0.74}>
            <iframe title="Samjha live app" src="#/app?embed=1" allow="microphone; autoplay" className="size-full border-0" />
          </PhoneFrame>
        </div>
      </section>

      {/* ---------------- what she can say ---------------- */}
      <section className="border-y border-line">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="mono text-[11px] text-forest/55">She answers the way she talks · live output of our parser</div>
          <div className="mt-6 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {SAID.map(([t, l]) => (
              <div key={t} className="flex items-baseline justify-between border-b border-line py-3">
                <span className="text-[20px] font-medium">“{t}”</span>
                <span className="mono text-[13px] text-teal">→ {rupees(pickAnswer(t, l) ?? 0)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- the five facts ---------------- */}
      <section id="facts" className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-5 py-24 lg:grid-cols-[0.85fr_1.15fr]">
        <motion.div {...up}>
          <div className="mono text-[11px] text-forest/55">The problem</div>
          <h2 className="mt-3 text-[34px] font-semibold leading-[1.12] tracking-[-0.02em]">Every loan comes with a Key Facts Statement. Almost nobody reads it.</h2>
          <p className="mt-5 text-[16px] leading-relaxed text-forest/70">
            Since October 2024 the RBI requires one for every retail and MSME loan, and a fee that isn't in it can't be charged. For a first-time borrower it's one more paper, explained in one rushed sentence, then thumbprinted.
          </p>
          <div className="mt-9 grid grid-cols-3 gap-6 border-t border-line pt-6">
            {[
              ["~6 crore", "microfinance borrowers, almost all women"],
              ["1", "thumbprint on a paper she can't read"],
              ["0", "proof that she understood it"],
            ].map(([n, l]) => (
              <div key={n}>
                <div className="display tabular text-[32px] font-semibold leading-none">{n}</div>
                <div className="mt-2 text-[12px] leading-snug text-forest/60">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-[11px] text-forest/40">Borrower count: MFIN Micrometer, mid-2026, as reported.</div>
        </motion.div>

        <div className="flex flex-col gap-2">
          {FACTS.map((f, i) => {
            const tone = FACT_TONE[f]
            return (
              <motion.div
                key={f}
                {...up}
                transition={{ ...up.transition, delay: i * 0.06 }}
                className="rounded-[20px] px-6 py-5"
                style={{ background: tone.bg, color: tone.fg, border: tone.border ? `1px solid ${tone.border}` : undefined }}
              >
                <div className="mono text-[11px]" style={{ color: tone.sub }}>
                  0{i + 1} · {FACT_EN[f][0]}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="display tabular text-[40px] font-semibold leading-none">{headline(f)}</span>
                  <span className="max-w-[17rem] text-[14px] leading-snug opacity-85">{FACT_EN[f][1]}</span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* ---------------- how it works ---------------- */}
      <section id="how" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <motion.h2 {...up} className="display max-w-2xl text-[44px] font-semibold leading-[1.02] tracking-tight">
            Five minutes, one phone, her own words.
          </motion.h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {[
              ["It explains, out loud", "The five facts from her Key Facts Statement, one at a time, in Hindi, Marathi, Tamil or English, each with a simple picture."],
              ["She says it back", "Hold to talk, like a WhatsApp voice note. Wrong? It explains again, gently, and asks a fresh question. Up to three tries."],
              ["Sealed, and hers", "All five said back: the record is sealed with SHA-256. She scans a QR and keeps a copy that replays in her language."],
            ].map(([t, d], i) => (
              <motion.div key={t} {...up} transition={{ ...up.transition, delay: i * 0.08 }} className="border-t-2 border-forest pt-5">
                <div className="mono text-[11px] text-forest/50">Step 0{i + 1}</div>
                <h3 className="mt-2 text-[21px] font-semibold">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-forest/70">{d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- rules decide ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-12 rounded-[28px] bg-cream p-8 ring-1 ring-line sm:p-12 lg:grid-cols-2">
          <motion.div {...up}>
            <h2 className="display text-[40px] font-semibold leading-[1.02] tracking-tight">Voice listens. Rules decide.</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-forest/70">
              Nothing about her money is left to a model's opinion. Speech becomes text, text becomes a number through a fixed grammar of Indian number words, and that number is checked against the regulator's own sheet.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] leading-relaxed">
              {[
                "A mic that didn't hear her never counts as her not understanding.",
                "“I didn't understand” means explain again, not a wrong answer.",
                "Questions change every session, so nobody can coach her to recite.",
                "If the mic fails twice, she can tap a picture instead.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal" />
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>
          <div className="flex flex-col justify-center divide-y divide-line">
            {[
              ["She says", "“अगर दो किश्त देर से दूँ तो पांच सौ रुपये लगेंगे”"],
              ["Heard", "अगर दो किश्त देर से दूँ तो पांच सौ रुपये लगेंगे"],
              ["Number grammar", "2 → part of the question · 500 + रुपये → her answer"],
              ["Checked against her KFS", "₹250 × 2 = ₹500  ✓"],
            ].map(([k, v], i) => (
              <motion.div key={k} {...up} transition={{ ...up.transition, delay: i * 0.08 }} className="py-4">
                <div className="mono text-[10px] text-forest/50">{k}</div>
                <div className={cn("mt-1 text-[16px]", i === 3 && "font-semibold text-teal")}>{v}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- for lenders ---------------- */}
      <section id="lenders" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <motion.div {...up} className="max-w-2xl">
            <div className="mono text-[11px] text-forest/55">Why lenders adopt it</div>
            <h2 className="mt-3 text-[34px] font-semibold leading-[1.12] tracking-[-0.02em]">The lender pays because it protects them. The borrower is protected as a side effect.</h2>
          </motion.div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Compliance you can show", "KFS explained in her language, and her acceptance on record in her own voice."],
              ["Fewer “I was never told”", "Fee disputes are settled by a record both sides heard."],
              ["Coaching shows up", "Every answer is timed. Instant, perfect answers across a branch stand out."],
              ["About five minutes", "Five facts, one phone, at the moment of signing. No new hardware."],
            ].map(([t, d], i) => (
              <motion.div key={t} {...up} transition={{ ...up.transition, delay: i * 0.06 }} className="border-t border-line pt-4">
                <h3 className="text-[17px] font-semibold">{t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-forest/65">{d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- impact ---------------- */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 lg:grid-cols-[1fr_1.4fr]">
          <motion.div {...up}>
            <div className="mono text-[11px] text-forest/55">How we'll know it works</div>
            <h2 className="mt-3 text-[34px] font-semibold leading-[1.12] tracking-[-0.02em]">A pilot with 500 borrowers.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-forest/65">A few branches of one microfinance lender use Samjha; comparable branches don't.</p>
          </motion.div>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              ["80%", "can state their instalment, late fee and total 30 days after signing", "text-teal"],
              ["½", "the complaints about charges nobody explained", "text-rose"],
              ["< 5 min", "per session, so branches keep using it", "text-moss"],
            ].map(([n, d, c]) => (
              <motion.div key={n} {...up}>
                <div className={cn("display tabular text-[56px] font-semibold leading-none", c)}>{n}</div>
                <p className="mt-3 text-[14px] leading-relaxed text-forest/65">{d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- get it ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid items-center gap-10 rounded-[28px] bg-forest p-8 text-cream sm:p-12 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <h2 className="display text-[46px] font-semibold leading-[1] tracking-tight sm:text-[56px]">Hand her the phone.</h2>
            <p className="mt-3 text-[16px] text-cream/70">Installable on Android: open it in Chrome and choose “Add to Home screen”.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/app" className="rounded-full bg-cream px-6 py-3.5 text-[15px] font-medium text-forest">
                Open the app
              </Link>
              {install ? (
                <button type="button" onClick={() => void install.prompt()} className="rounded-full border border-cream/30 px-6 py-3.5 text-[15px] font-medium">
                  Install
                </button>
              ) : null}
              {sample ? (
                <a href={sample} className="rounded-full border border-cream/30 px-6 py-3.5 text-[15px] font-medium">
                  See a borrower's copy
                </a>
              ) : null}
              <a href={GITHUB} target="_blank" rel="noreferrer" className="rounded-full border border-cream/30 px-6 py-3.5 text-[15px] font-medium">
                Code
              </a>
            </div>
          </div>
          <div className="mx-auto text-center">
            <div className="rounded-2xl bg-white p-3">{qr ? <img src={qr} alt="QR code to open Samjha on a phone" className="size-40" /> : <div className="size-40" />}</div>
            <div className="mt-3 text-[13px] text-cream/60">Scan to open on a phone</div>
          </div>
        </div>
      </section>

      <FuzzyCritterFooter
        wordmark="samjha"
        name="samjha · समझा"
        tagline="Proof of understanding, in her own voice. Built for India Runs on Voice (Scaler × Wispr Flow)."
        critters={CRITTERS}
        density={0.8}
        sound={false}
        columns={[
          {
            title: "Product",
            links: [
              { label: "Live app", href: "#/app" },
              { label: "A borrower's copy", href: sample || "#/" },
              { label: "How it works", href: "#how" },
            ],
          },
          {
            title: "Built for",
            links: [
              { label: "India Runs on Voice", href: "https://hackos.scaler.com/wispr/", external: true },
              { label: "Scaler × Wispr Flow", href: "https://wisprflow.ai", external: true },
              { label: "Round 2 · Nov 2026", href: "#how" },
            ],
          },
          {
            title: "Team",
            links: [
              { label: "Larping24×7", href: GITHUB, external: true },
              { label: "GitHub", href: GITHUB, external: true },
            ],
          },
        ]}
        legal={[{ label: "RBI KFS circular (Apr 2024)", href: "https://website.rbi.org.in/web/rbi/-/notifications/key-facts-statement-kfs-for-loans-advances", external: true }]}
        copyright="© 2026 Team Larping24×7 · demo data, no real borrower"
        dropLabel="Drop them again"
      />
    </div>
  )
}
