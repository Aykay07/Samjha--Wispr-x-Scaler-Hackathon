import * as React from "react"
import { Link } from "react-router-dom"
import { motion, useScroll, useTransform } from "motion/react"
import QRCode from "qrcode"
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Download,
  FileCheck2,
  Fingerprint,
  Gauge,
  Github,
  Hand,
  Languages,
  Mic,
  Scale,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Timer,
  Volume2,
  WifiOff,
} from "lucide-react"
import FuzzyCritterFooter, { type Critter } from "@/components/ui/fuzzy-critter-footer"
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook"
import { Aurora, Logo } from "@/components/app/parts"
import { FACT_TONE, FactVisual } from "@/components/app/visuals"
import { PhoneFrame } from "./AppPage"
import { pickAnswer, type Lang } from "@/lib/numbers"
import { FACTS, LOAN, COST, type FactId } from "@/lib/kfs"
import { PACKS } from "@/lib/i18n"
import { canonical, copyUrl, encodeCopy, sha256, type SealedRecord } from "@/lib/record"
import { cn, rupees } from "@/lib/utils"

const GITHUB = "https://github.com/anushka11p/Samjha--Wispr-x-Scaler-Hackathon"

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] as const },
}

/** Real outputs of the real parser, not a mock-up. */
const SAID: Array<[string, Lang]> = [
  ["ढाई सौ", "hi"],
  ["two fifty", "en"],
  ["दोनशे पन्नास", "mr"],
  ["இருநூற்று ஐம்பது", "ta"],
  ["अट्ठाईस सौ साठ", "hi"],
  ["साढ़े सात सौ", "hi"],
  ["उनतीस हज़ार चार सौ", "hi"],
  ["twenty eight sixty", "en"],
  ["पाचशे रुपये", "mr"],
  ["do sau pachaas", "hi"],
  ["இரண்டாயிரத்து எண்ணூற்று அறுபது", "ta"],
  ["चौंतीस हज़ार तीन सौ बीस", "hi"],
]

const CRITTERS: Critter[] = [
  { shape: "cloud", colors: ["#f0961a", "#ffe2a6"], eyes: "pills", size: 1.1 },
  { shape: "flower", colors: ["#e2468d", "#ffc0dc"], eyes: "short", size: 0.88 },
  { shape: "cube", colors: ["#16a89c", "#a6f5ec"], eyes: "pills", size: 1.15 },
  { shape: "bean", colors: ["#5f5be8", "#cfcdff"], eyes: "big", size: 0.98 },
  { shape: "triangle", colors: ["#2fbf7f", "#c4f7dd"], eyes: "short", size: 1.02 },
  { shape: "puff", colors: ["#ff8a3d", "#ffd2a8"], eyes: "dashes", size: 0.95 },
]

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
  const appHref = "#/app"

  React.useEffect(() => {
    const base = location.href.split("#")[0]
    void QRCode.toDataURL(base + "#/app", { margin: 1, width: 300, color: { dark: "#0b0a1a", light: "#ffffff" } }).then(setQr)
    void sampleCopyUrl().then(setSample)
    const on = (e: Event) => {
      e.preventDefault()
      setInstall(e as InstallEvent)
    }
    window.addEventListener("beforeinstallprompt", on)
    return () => window.removeEventListener("beforeinstallprompt", on)
  }, [])

  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 600], [0, -60])

  const folderSheets = React.useMemo(
    () =>
      FACTS.map((f) => {
        const Icon = FACT_TONE[f].icon
        const value: Record<FactId, string> = { inHand: rupees(LOAN.inHand), monthly: rupees(LOAN.emi), total: rupees(LOAN.total), lateFee: rupees(LOAN.lateFee), earlyPayoff: "2% → 0" }
        const label: Record<FactId, [string, string]> = {
          inHand: ["In her hand", `${rupees(LOAN.amount)} − ${rupees(LOAN.processingFee)} fee`],
          monthly: ["Every month", `${LOAN.months} instalments`],
          total: ["Total repaid", `${rupees(COST)} is the real cost`],
          lateFee: ["Late fee", "per late instalment"],
          earlyPayoff: ["Early payoff", "2% within 6 months"],
        }
        return {
          code: "Fact 0" + (FACTS.indexOf(f) + 1),
          title: label[f][0],
          detail: label[f][1],
          content: (
            <div className="flex flex-col items-center gap-2 text-center" style={{ color: FACT_TONE[f].hex }}>
              <Icon className="size-9" />
              <div className="tabular text-[20px] font-extrabold text-white">{value[f]}</div>
            </div>
          ),
        }
      }),
    [],
  )

  return (
    <div className="relative overflow-x-clip text-white">
      <Aurora className="fixed inset-0 -z-0" />

      {/* ---------------- nav ---------------- */}
      <header className="sticky top-0 z-40">
        <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-full px-3 py-2 sm:px-4">
          <div className="glass flex w-full items-center justify-between rounded-full py-2 pl-4 pr-2">
            <Logo />
            <nav className="hidden items-center gap-1 text-[13px] font-semibold text-white/70 md:flex">
              <a href="#how" className="rounded-full px-3 py-2 hover:text-white">
                How it works
              </a>
              <a href="#lenders" className="rounded-full px-3 py-2 hover:text-white">
                For lenders
              </a>
              <a href="#impact" className="rounded-full px-3 py-2 hover:text-white">
                Impact
              </a>
              <a href={GITHUB} target="_blank" rel="noreferrer" className="rounded-full px-3 py-2 hover:text-white">
                GitHub
              </a>
            </nav>
            <Link to="/app" className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-ink">
              Open the app <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* ---------------- hero ---------------- */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
        <motion.div style={{ y: heroY }}>
          <motion.div {...reveal} className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-semibold text-white/85">
            <Sparkles className="size-3.5 text-marigold" /> India Runs on Voice · Round 2 prototype
          </motion.div>
          <motion.h1 {...reveal} transition={{ ...reveal.transition, delay: 0.05 }} className="mt-5 text-[42px] font-semibold leading-[0.98] tracking-[-0.035em] sm:text-[58px] lg:text-[62px]">
            <span className="whitespace-nowrap">A thumbprint proves</span>
            <br />
            you were there.
            <br />
            <span className="serif text-[48px] font-normal italic tracking-[-0.01em] text-marigold sm:text-[66px] lg:text-[72px]">Samjha proves you understood.</span>
          </motion.h1>
          <motion.p {...reveal} transition={{ ...reveal.transition, delay: 0.12 }} className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75">
            Before a loan is signed, the borrower hears her RBI Key Facts Statement in her own language, then explains it back in her own words. Fixed rules check every answer. Only then is a sealed proof of understanding created, and she keeps a copy.
          </motion.p>
          <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.18 }} className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/app" className="sheen relative flex h-13 items-center gap-2 overflow-hidden rounded-full bg-white px-6 py-3.5 text-[15px] font-bold text-ink shadow-[0_18px_40px_-16px_rgba(255,255,255,.6)]">
              <Mic className="size-5" /> Try it with your voice
            </Link>
            <a href="#how" className="glass flex h-13 items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold">
              How it works
            </a>
          </motion.div>
          <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.24 }} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/60">
            <span className="indic text-[15px] text-white/85">हिंदी · मराठी · தமிழ் · English</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-leaf" /> Rules decide, never AI
            </span>
            <span className="flex items-center gap-1.5">
              <WifiOff className="size-4 text-peacock" /> No keys, no server
            </span>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} className="relative mx-auto hidden lg:block">
          <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(255,170,60,.25),transparent_65%)] blur-2xl" />
          <PhoneFrame maxScale={0.8}>
            <iframe title="Samjha live app" src={appHref + "?embed=1"} allow="microphone; autoplay" className="size-full border-0" />
          </PhoneFrame>
          <div className="glass absolute -left-24 top-24 rounded-2xl px-4 py-3 text-[13px] shadow-xl">
            <div className="text-white/60">She says</div>
            <div className="indic text-[18px] font-bold">“ढाई सौ”</div>
            <div className="text-leaf">→ ₹250 ✓</div>
          </div>
          <div className="glass absolute -right-16 bottom-28 rounded-2xl px-4 py-3 text-[13px] shadow-xl">
            <div className="flex items-center gap-1.5 font-mono text-[12px] text-leaf">
              <ShieldCheck className="size-4" /> SMJ-7F3A-91C2
            </div>
            <div className="text-white/60">sealed · SHA-256</div>
          </div>
        </motion.div>
      </section>

      {/* ---------------- what she can say ---------------- */}
      <section className="relative border-y border-white/10 bg-white/[0.03] py-5">
        <div className="mx-auto mb-3 max-w-6xl px-5 text-[12px] font-semibold uppercase tracking-[0.22em] text-white/45">She answers the way she talks. These are live outputs of our parser:</div>
        <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <motion.div className="flex shrink-0 gap-3 pr-3" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
            {[...SAID, ...SAID].map(([t, l], i) => (
              <div key={i} className="glass flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2">
                <span className="indic text-[16px] font-semibold">“{t}”</span>
                <ArrowRight className="size-4 text-white/40" />
                <span className="tabular text-[16px] font-bold text-marigold">{rupees(pickAnswer(t, l) ?? 0)}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ---------------- the problem + the folder ---------------- */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div {...reveal}>
          <div className="text-[12px] font-semibold uppercase tracking-[0.22em] text-rani">The problem</div>
          <h2 className="mt-3 text-[38px] font-semibold leading-[1.05] tracking-tight sm:text-[48px]">
            Every loan comes with a Key Facts Statement. <span className="serif italic text-white/85">Almost nobody reads it.</span>
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-white/70">
            Since October 2024 the RBI requires one for every retail and MSME loan: the real yearly cost, every fee, the instalment, what happens if you're late. A fee that isn't in it can't be charged. But for a first-time borrower it's one more paper, explained in one rushed sentence, then thumbprinted.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              ["~6 crore", "microfinance borrowers, almost all women", Banknote],
              ["1", "thumbprint on a paper she can't read", Fingerprint],
              ["0", "proof that she understood it", FileCheck2],
            ].map(([n, l, Icon]) => {
              const I = Icon as typeof Banknote
              return (
                <div key={n as string} className="glass rounded-3xl p-4">
                  <I className="size-5 text-marigold" />
                  <div className="tabular mt-3 text-[28px] font-bold leading-none">{n as string}</div>
                  <div className="mt-1.5 text-[12px] leading-snug text-white/60">{l as string}</div>
                </div>
              )
            })}
          </div>
          <div className="mt-3 text-[11px] text-white/35">Borrower count: MFIN Micrometer, mid-2026 (as reported).</div>
        </motion.div>
        <motion.div {...reveal} className="relative">
          <FrostedFolderLookbook
            height="560px"
            background="transparent"
            title="Key Facts Statement"
            subtitle={`Loan ${LOAN.id}`}
            line={`${LOAN.borrower.name} · ${rupees(LOAN.amount)} · ${LOAN.months} months`}
            footer="RBI format · 2024"
            wordmark="KFS"
            sheets={folderSheets}
            openLabel="Open her loan file"
            closeLabel="Close the file"
          />
        </motion.div>
      </section>

      {/* ---------------- how it works ---------------- */}
      <section id="how" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
        <motion.div {...reveal} className="max-w-2xl">
          <div className="text-[12px] font-semibold uppercase tracking-[0.22em] text-peacock">How it works</div>
          <h2 className="mt-3 text-[38px] font-semibold leading-[1.05] tracking-tight sm:text-[48px]">
            Five minutes, one phone, <span className="serif italic text-marigold">her own words.</span>
          </h2>
        </motion.div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Volume2,
              tone: "text-marigold",
              t: "It explains, out loud",
              d: "The five facts from her KFS, one at a time, in Hindi, Marathi, Tamil or English, each with a picture: the fee taken out, the 12-month ring, the real cost.",
              v: <FactVisual fact="inHand" pack={PACKS.hi} />,
            },
            {
              icon: Mic,
              tone: "text-peacock",
              t: "She says it back",
              d: "Hold to talk, like a WhatsApp voice note. ‘ढाई सौ’, ‘two fifty’, ‘दोनशे पन्नास’ all become ₹250. Wrong? It re-explains gently and asks a fresh question. Up to three tries.",
              v: <FactVisual fact="lateFee" pack={PACKS.hi} n={2} />,
            },
            {
              icon: ShieldCheck,
              tone: "text-leaf",
              t: "Sealed, and hers",
              d: "All five said back: the record is sealed with SHA-256. She scans a QR and keeps her copy, which replays in her language. The officer gets the per-fact record.",
              v: <FactVisual fact="earlyPayoff" pack={PACKS.hi} month={4} />,
            },
          ].map((c, i) => (
            <motion.div key={c.t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }} className="glass-strong liquid flex flex-col rounded-[30px] p-6">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-2xl bg-white/10">
                  <c.icon className={cn("size-5", c.tone)} />
                </div>
                <div className="tabular text-[13px] font-bold text-white/40">0{i + 1}</div>
              </div>
              <h3 className="mt-4 text-[22px] font-semibold">{c.t}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/65">{c.d}</p>
              <div className="indic mt-6 rounded-3xl bg-black/20 p-4 ring-1 ring-white/10">{c.v}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- rules decide ---------------- */}
      <section className="relative mx-auto max-w-6xl px-5 py-20">
        <motion.div {...reveal} className="glass-strong liquid overflow-hidden rounded-[36px] p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.22em] text-leaf">The principle</div>
              <h2 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-tight sm:text-[44px]">
                Voice listens. <span className="serif italic text-leaf">Rules decide.</span>
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-white/70">
                Nothing about someone's money is left to a model's opinion. Speech becomes text, text becomes a number through a fixed grammar of Indian number words, and that number is checked against the regulator's own sheet. The same words always give the same verdict.
              </p>
              <ul className="mt-6 space-y-3 text-[14px] text-white/75">
                {[
                  "A mic that didn't hear her is never counted as her not understanding.",
                  "“I didn't understand” means explain again, not a wrong answer.",
                  "Questions change every session (2 late instalments today, 3 tomorrow), so nobody can coach her to recite.",
                  "If the mic fails twice, she can answer by tapping a picture instead.",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <BadgeCheck className="mt-0.5 size-5 shrink-0 text-leaf" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col justify-center gap-3">
              {[
                ["She says", "“अगर दो किश्त देर से दूँ तो पांच सौ रुपये लगेंगे”", "indic text-[17px]"],
                ["Heard (browser speech engine)", "अगर दो किश्त देर से दूँ तो पांच सौ रुपये लगेंगे", "indic text-[15px] text-white/70"],
                ["Number grammar (deterministic)", "[2 → part of the question] · [500 + ‘रुपये’ → answer]", "font-mono text-[13px] text-peacock"],
                ["Checked against her KFS", "late fee ₹250 × 2 = ₹500  ✓", "font-mono text-[13px] text-leaf"],
              ].map(([k, v, cls], i) => (
                <motion.div key={k} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="rounded-2xl bg-black/25 p-4 ring-1 ring-white/10">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">{k}</div>
                  <div className={cn("mt-1", cls)}>{v}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ---------------- for lenders ---------------- */}
      <section id="lenders" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
        <motion.div {...reveal} className="max-w-2xl">
          <div className="text-[12px] font-semibold uppercase tracking-[0.22em] text-indigo">Why lenders adopt it</div>
          <h2 className="mt-3 text-[38px] font-semibold leading-[1.05] tracking-tight sm:text-[48px]">
            Consent infrastructure <span className="serif italic text-white/85">for Indian lending.</span>
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-white/70">The strong party pays because it protects them; the borrower is protected as a side effect. That's why it gets used.</p>
        </motion.div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Scale, "Compliance you can show", "KFS explained in a language she understands, and her acceptance on record: in her own voice."],
            [Hand, "Fewer “I was never told”", "Disputes over fees and penalties are settled by a record both sides heard."],
            [Gauge, "Coaching shows up", "Every answer is timed. Suspiciously perfect, instant answers across a branch stand out."],
            [Timer, "About five minutes", "Five facts, one phone, at the moment of signing. No new hardware, no app store."],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Scale
            return (
              <motion.div key={t as string} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} className="glass rounded-[28px] p-5">
                <I className="size-6 text-indigo" />
                <h3 className="mt-4 text-[18px] font-semibold">{t as string}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/60">{d as string}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* ---------------- impact ---------------- */}
      <section id="impact" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
        <motion.div {...reveal} className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="text-[12px] font-semibold uppercase tracking-[0.22em] text-amber">How we'll know it works</div>
            <h2 className="mt-3 text-[38px] font-semibold leading-[1.05] tracking-tight">
              A pilot with <span className="serif italic text-amber">500 borrowers.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/65">A few branches of one microfinance lender use Samjha; comparable branches don't. Then we measure the things that actually hurt borrowers.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["80%", "can state their instalment, late fee and total 30 days after signing"],
              ["½", "the complaints about charges “nobody told me about”"],
              ["< 5 min", "per session, so branches keep using it"],
            ].map(([n, d]) => (
              <div key={n} className="glass-strong rounded-[28px] p-5">
                <div className="tabular text-[40px] font-bold leading-none text-amber">{n}</div>
                <p className="mt-3 text-[13px] leading-relaxed text-white/65">{d}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ---------------- get it ---------------- */}
      <section className="relative mx-auto max-w-6xl px-5 pb-24 pt-10">
        <motion.div {...reveal} className="glass-strong liquid grid items-center gap-8 overflow-hidden rounded-[40px] p-8 sm:p-12 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <h2 className="text-[40px] font-semibold leading-[1.02] tracking-tight sm:text-[54px]">
              Hand her the phone. <span className="serif italic text-marigold">Hear her explain it back.</span>
            </h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/app" className="flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-bold text-ink">
                <Smartphone className="size-5" /> Open the app
              </Link>
              {install ? (
                <button type="button" onClick={() => void install.prompt()} className="glass flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold">
                  <Download className="size-5" /> Install
                </button>
              ) : null}
              {sample ? (
                <a href={sample} className="glass flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold">
                  <FileCheck2 className="size-5" /> See a borrower's copy
                </a>
              ) : null}
              <a href={GITHUB} target="_blank" rel="noreferrer" className="glass flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold">
                <Github className="size-5" /> Code
              </a>
            </div>
            <div className="mt-6 flex items-center gap-2 text-[13px] text-white/55">
              <Languages className="size-4" /> Works as an installable app on Android: open it in Chrome and “Add to Home screen”.
            </div>
          </div>
          <div className="mx-auto text-center">
            <div className="rounded-3xl bg-white p-3">{qr ? <img src={qr} alt="QR code to open Samjha on a phone" className="size-44" /> : <div className="size-44" />}</div>
            <div className="mt-3 text-[13px] text-white/60">Scan to open on a phone</div>
          </div>
        </motion.div>
      </section>

      <FuzzyCritterFooter
        className="relative"
        wordmark="samjha"
        name="Samjha · समझा"
        tagline="Proof of understanding, in her own voice. Built for India Runs on Voice (Scaler × Wispr Flow)."
        critters={CRITTERS}
        density={0.8}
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
              { label: "Round 2 · Nov 2026", href: "#impact" },
            ],
          },
          {
            title: "Team",
            links: [
              { label: "Larping24×7", href: GITHUB, external: true },
              { label: "GitHub", href: GITHUB, external: true },
              { label: "Built by voice", href: "#how" },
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
