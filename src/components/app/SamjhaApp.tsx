/*
  The borrower's phone. Every screen has one job, one big action, and a voice that
  explains it; text is there to read along, never required.
*/
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import QRCode from "qrcode"
import { ArrowLeft, ArrowRight, Check, Headphones, LifeBuoy, Mic, Play, RotateCcw, ShieldCheck, Sparkles, UserRound, X } from "lucide-react"
import { flow, useFlow, type FlowState } from "@/app/flow"
import { useVoice, say } from "@/voice/speech"
import { FuzzyBuddy, type Mood } from "@/components/buddy/FuzzyBuddy"
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook"
import { FACTS, LOAN, COST, type FactId } from "@/lib/kfs"
import { LANGS, PACKS, type Pack } from "@/lib/i18n"
import { copyUrl, encodeCopy, sealCode } from "@/lib/record"
import type { Question } from "@/lib/questions"
import { cn, rupees } from "@/lib/utils"
import { canListen } from "@/voice/speech"
import { FACT_TONE, FactVisual } from "./visuals"
import { Aurora, Caption, KeyboardAnswer, KeyboardToggle, Logo, MicButton, RoundButton, Tilt, TopBar, Transcript } from "./parts"
import { OfficerSummary } from "./OfficerSummary"

const BUDDY_H: Record<FlowState["phase"], number> = {
  officer: 0,
  handover: 250,
  intro: 260,
  explain: 132,
  teachIntro: 250,
  ask: 138,
  confirm: 118,
  pictures: 104,
  correct: 200,
  reexplain: 118,
  handback: 0,
  sealed: 128,
}

function moodFor(s: FlowState, speaking: boolean, listening: boolean): Mood {
  if (s.phase === "sealed") return "celebrate"
  if (s.phase === "correct") return "happy"
  if (listening) return "listen"
  if (s.phase === "reexplain" && !speaking) return "gentle"
  if (speaking) return "talk"
  return "idle"
}

const fade = {
  initial: { opacity: 0, y: 18, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -12, filter: "blur(6px)" },
  transition: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] as const },
}

export function SamjhaApp({ lite = false }: { lite?: boolean }) {
  const s = useFlow()
  const v = useVoice()
  const pack = PACKS[s.lang]
  const mood = moodFor(s, v.speaking, v.listening)
  const teach = ["ask", "confirm", "pictures", "correct", "reexplain"].includes(s.phase)
  const key = s.phase === "explain" ? `explain-${s.explainIndex}` : teach ? `teach-${s.q?.id}` : s.phase
  const showTop = s.phase !== "officer" && s.phase !== "handback" && s.phase !== "handover"

  return (
    <div className={cn("relative flex h-full w-full flex-col overflow-hidden text-white", pack.font !== "latin" && "indic", lite && "lite")}>
      <Aurora />
      {showTop ? <TopBar /> : null}
      <motion.div className="relative z-10 shrink-0" initial={false} animate={{ height: BUDDY_H[s.phase] }} transition={{ type: "spring", stiffness: 140, damping: 22 }}>
        <FuzzyBuddy mood={mood} level={v.level} lite={lite} className="absolute inset-0" />
      </motion.div>
      <div className="relative z-10 min-h-0 flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={key} {...fade} className="absolute inset-0">
            {s.phase === "officer" ? <OfficerScreen /> : null}
            {s.phase === "handover" ? <HandoverScreen pack={pack} retry={s.retry} /> : null}
            {s.phase === "intro" || s.phase === "explain" || s.phase === "teachIntro" ? <ExplainScreen s={s} pack={pack} /> : null}
            {teach ? <TeachScreen s={s} pack={pack} /> : null}
            {s.phase === "handback" ? <HandbackScreen /> : null}
            {s.phase === "sealed" ? <SealedScreen s={s} pack={pack} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

// ---------------- officer ----------------

const SHEET_TITLE: Record<FactId, [string, string]> = {
  inHand: ["In hand", `${rupees(LOAN.amount)} − ${rupees(LOAN.processingFee)} fee`],
  monthly: ["Monthly", `${LOAN.months} instalments`],
  total: ["Total repay", `+${rupees(COST)} cost`],
  lateFee: ["Late fee", "per late instalment"],
  earlyPayoff: ["Early payoff", "2% before 6 months"],
}
const SHEET_VALUE: Record<FactId, string> = {
  inHand: rupees(LOAN.inHand),
  monthly: rupees(LOAN.emi),
  total: rupees(LOAN.total),
  lateFee: rupees(LOAN.lateFee),
  earlyPayoff: "2% → 0",
}

function OfficerScreen() {
  const s = useFlow()
  const sheets = React.useMemo(
    () =>
      FACTS.map((f) => {
        const Icon = FACT_TONE[f].icon
        return {
          title: SHEET_TITLE[f][0],
          detail: SHEET_TITLE[f][1],
          content: (
            <div className="flex flex-col items-center gap-1 text-center" style={{ color: FACT_TONE[f].hex }}>
              <Icon className="size-5" />
              <div className="tabular text-[13px] font-extrabold text-white">{SHEET_VALUE[f]}</div>
            </div>
          ),
        }
      }),
    [],
  )
  return (
    <div className="noscroll h-full overflow-y-auto px-5 pb-8 pt-4 font-sans">
      <div className="flex items-center justify-between">
        <Logo />
        <span className="glass rounded-full px-3 py-1 text-[11px] font-semibold text-white/80">Officer mode</span>
      </div>
      <h1 className="mt-5 text-[27px] font-semibold leading-[1.1] tracking-tight">
        Before she signs, <span className="serif text-[31px] italic text-marigold">make sure she understood.</span>
      </h1>
      <div className="-mx-5 mt-1">
        <FrostedFolderLookbook
          height="290px"
          background="transparent"
          tint="#62c8d4"
          title="Key Facts Statement"
          subtitle={LOAN.id}
          line={`${LOAN.borrower.name} · ${rupees(LOAN.amount)}`}
          footer="RBI format"
          wordmark="KFS"
          sheets={sheets}
          openLabel="Open her loan file"
          closeLabel="Close file"
        />
      </div>

      <div className="glass mt-1 flex items-center gap-3 rounded-3xl p-3">
        <div className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-rani to-saffron text-[15px] font-bold">SD</div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">{LOAN.borrower.name}</div>
          <div className="truncate text-[12px] text-white/60">
            {LOAN.borrower.place} · {LOAN.product}
          </div>
        </div>
        <UserRound className="size-5 text-white/40" />
      </div>

      <div className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Her language</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => flow.setLang(l)}
            className={cn(
              "rounded-2xl px-4 py-3 text-left transition",
              s.lang === l ? "glass-strong ring-2 ring-marigold/80" : "bg-white/[0.05] ring-1 ring-white/10 hover:bg-white/10",
            )}
          >
            <div className={cn("text-[20px] font-bold leading-tight", PACKS[l].font !== "latin" && "indic")}>{PACKS[l].native}</div>
            <div className="text-[11px] text-white/50">{PACKS[l].bcp}</div>
          </button>
        ))}
      </div>

      <label className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/10">
        <div>
          <div className="text-[14px] font-semibold">Keep her voice answers</div>
          <div className="text-[12px] text-white/55">Playable in the record (desktop browsers)</div>
        </div>
        <input type="checkbox" checked={s.recordAudio} onChange={(e) => flow.setRecordAudio(e.target.checked)} className="size-5 accent-[#ffb547]" />
      </label>

      <button
        type="button"
        onClick={() => void flow.beginSession()}
        className="sheen relative mt-5 flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-white text-[16px] font-bold text-ink shadow-[0_18px_40px_-16px_rgba(255,255,255,.55)] active:scale-[0.99]"
      >
        Hand the phone to Sunita <ArrowRight className="size-5" />
      </button>
      <p className="mt-3 text-center text-[12px] leading-relaxed text-white/50">
        Samjha explains the 5 key facts aloud, then she says them back in her own words. Fixed rules check every answer. Nothing is sealed until all 5 are understood.
      </p>
      {!canListen() ? <p className="mt-2 text-center text-[12px] text-amber/90">This browser can't hear speech. Use Chrome on Android or desktop; typing and pictures still work.</p> : null}
    </div>
  )
}

// ---------------- handover ----------------

function HandoverScreen({ pack, retry }: { pack: Pack; retry: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-1 text-center">
      <div className="glass flex items-center gap-2 rounded-full px-4 py-2 font-sans text-[12px] text-white/80">
        <UserRound className="size-4" /> {retry ? "Officer: hand the phone back to" : "Officer: hand the phone to"} {LOAN.borrower.name}
      </div>
      <div className="flex flex-col items-center">
        <div className="relative grid place-items-center">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute size-40 rounded-full border border-marigold/40"
              animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
            />
          ))}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => flow.borrowerStart()}
            className="glass-strong liquid sheen relative grid size-40 place-items-center overflow-hidden rounded-full"
          >
            <span className="absolute inset-2 rounded-full bg-gradient-to-b from-marigold to-saffron opacity-95" />
            <span className="relative flex flex-col items-center text-ink">
              <Play className="size-12 fill-ink" />
              <span className="mt-1 text-[22px] font-extrabold leading-none">{pack.ui.start}</span>
            </span>
          </motion.button>
        </div>
        <p className="mt-6 max-w-[16rem] text-[18px] leading-snug text-white/85">{pack.ui.startHint}</p>
        <div className="mt-4 flex gap-1.5">
          {LANGS.map((l) => (
            <button key={l} type="button" onClick={() => flow.setLang(l)} className={cn("rounded-full px-3 py-1.5 text-[13px] font-semibold", l === flow.get().lang ? "bg-white text-ink" : "bg-white/10 text-white/70")}>
              <span className={PACKS[l].font !== "latin" ? "indic" : ""}>{PACKS[l].native}</span>
            </button>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => flow.restart()} className="flex items-center gap-1 font-sans text-[12px] text-white/45">
        <ArrowLeft className="size-3.5" /> Officer setup
      </button>
    </div>
  )
}

// ---------------- explanation ----------------

function FactCard({ fact, pack, index }: { fact: FactId; pack: Pack; index: number }) {
  const t = pack.facts[fact]
  const tone = FACT_TONE[fact]
  const Icon = tone.icon
  return (
    <Tilt className="w-full">
      <div className="glass-strong liquid rounded-[30px] p-5">
        <div className="flex items-center gap-3">
          <div className={cn("grid size-11 place-items-center rounded-2xl", tone.bg)}>
            <Icon className={cn("size-6", tone.text)} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[21px] font-bold leading-tight">{t.title}</div>
            <div className="text-[13px] text-white/60">{t.sub}</div>
          </div>
          <div className="tabular text-[13px] font-semibold text-white/45">{index + 1}/5</div>
        </div>
        <div className="mt-4">
          <FactVisual fact={fact} pack={pack} />
        </div>
      </div>
    </Tilt>
  )
}

function ExplainScreen({ s, pack }: { s: FlowState; pack: Pack }) {
  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <Caption className="mb-3" />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        {s.phase === "explain" ? <FactCard fact={FACTS[s.explainIndex]} pack={pack} index={s.explainIndex} /> : null}
        {s.phase === "intro" ? (
          <div className="flex flex-col items-center gap-3">
            <div className="text-[22px] font-bold">{pack.ui.explainTitle}</div>
            <div className="flex gap-2">
              {FACTS.map((f, i) => {
                const Icon = FACT_TONE[f].icon
                return (
                  <motion.div key={f} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 * i }} className={cn("grid size-12 place-items-center rounded-2xl", FACT_TONE[f].bg)}>
                    <Icon className={cn("size-6", FACT_TONE[f].text)} />
                  </motion.div>
                )
              })}
            </div>
          </div>
        ) : null}
        {s.phase === "teachIntro" ? (
          <div className="flex flex-col items-center text-center">
            <div className="text-[30px] font-extrabold leading-tight">{s.retry ? pack.say.retryIntro : pack.ui.yourTurn}</div>
            <div className="mt-4 grid size-20 place-items-center rounded-full bg-gradient-to-b from-marigold to-saffron">
              <Mic className="size-9 text-ink" />
            </div>
            <div className="mt-3 text-[16px] text-white/75">{pack.ui.hold}</div>
          </div>
        ) : null}
      </div>
      {s.phase !== "teachIntro" ? (
        <div className="mt-3 flex items-end justify-between">
          <RoundButton onClick={() => (s.phase === "explain" ? flow.repeatCard() : flow.nextCard())} icon={<RotateCcw className="size-6" />} label={pack.ui.again} />
          <MicButton size={66} label=" " />
          <RoundButton primary onClick={() => flow.nextCard()} icon={<ArrowRight className="size-7" />} label={pack.ui.next} />
        </div>
      ) : null}
    </div>
  )
}

// ---------------- teach-back ----------------

function QuestionCard({ q, pack }: { q: Question; pack: Pack }) {
  const tone = FACT_TONE[q.fact]
  const Icon = tone.icon
  return (
    <Tilt className="w-full">
      <div className="glass-strong liquid rounded-[30px] p-5">
        <div className="flex items-center gap-3">
          <div className={cn("grid size-11 place-items-center rounded-2xl", tone.bg)}>
            <Icon className={cn("size-6", tone.text)} />
          </div>
          <div className="text-[21px] font-bold leading-tight">{pack.facts[q.fact].title}</div>
        </div>
        <div className="mt-4">
          {q.fact === "lateFee" ? <FactVisual fact="lateFee" pack={pack} n={q.n} reveal={false} /> : null}
          {q.fact === "earlyPayoff" ? <FactVisual fact="earlyPayoff" pack={pack} month={q.month} reveal={false} /> : null}
        </div>
        <div className="mt-3 flex items-center justify-center">
          {q.kind === "number" ? (
            <motion.div animate={{ opacity: [0.55, 1, 0.55] }} transition={{ duration: 2, repeat: Infinity }} className="tabular text-[46px] font-extrabold tracking-tight text-white/90">
              ₹ ?
            </motion.div>
          ) : (
            <div className="flex gap-3 text-[22px] font-bold">
              <span className="rounded-2xl bg-leaf/15 px-5 py-2 text-leaf ring-1 ring-leaf/30">{pack.ui.yes}</span>
              <span className="rounded-2xl bg-white/10 px-5 py-2 text-white/80 ring-1 ring-white/15">{pack.ui.no}</span>
            </div>
          )}
        </div>
      </div>
    </Tilt>
  )
}

function ConfirmCard({ value, pack }: { value: number; pack: Pack }) {
  return (
    <div className="glass-strong liquid w-full rounded-[30px] p-5 text-center">
      <div className="text-[15px] text-white/70">{pack.ui.youSaid}</div>
      <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="tabular mt-1 text-[52px] font-extrabold leading-none">
        {rupees(value)}
      </motion.div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => flow.confirmTap(true)} className="flex h-16 items-center justify-center gap-2 rounded-2xl bg-leaf text-[22px] font-extrabold text-ink active:scale-95">
          <Check className="size-7" strokeWidth={3} /> {pack.ui.yes}
        </button>
        <button type="button" onClick={() => flow.confirmTap(false)} className="flex h-16 items-center justify-center gap-2 rounded-2xl bg-white/12 text-[22px] font-extrabold ring-1 ring-white/20 active:scale-95">
          <X className="size-7" strokeWidth={3} /> {pack.ui.no}
        </button>
      </div>
    </div>
  )
}

function PicturesCard({ q, pack }: { q: Question; pack: Pack }) {
  return (
    <div className="w-full">
      <div className="mb-3 text-center text-[18px] font-bold">{pack.ui.pictures}</div>
      <div className={cn("grid gap-3", q.kind === "yesno" ? "grid-cols-2" : "grid-cols-3")}>
        {q.choices.map((c, i) => (
          <motion.button
            key={String(c)}
            type="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => flow.pickPicture(c)}
            className="glass-strong liquid flex h-36 flex-col items-center justify-center gap-2 rounded-3xl"
          >
            {typeof c === "number" ? (
              <>
                <div className="grid size-12 place-items-center rounded-full bg-gradient-to-b from-amber to-saffron text-[20px] font-extrabold text-ink">₹</div>
                <div className="tabular text-[19px] font-extrabold">{rupees(c)}</div>
              </>
            ) : (
              <>
                <div className={cn("grid size-14 place-items-center rounded-full", c ? "bg-leaf text-ink" : "bg-white/15")}>{c ? <Check className="size-8" strokeWidth={3} /> : <X className="size-8" strokeWidth={3} />}</div>
                <div className="text-[22px] font-extrabold">{c ? pack.ui.yes : pack.ui.no}</div>
              </>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function CorrectCard({ s, pack }: { s: FlowState; pack: Pack }) {
  const q = s.q
  if (!q) return null
  const last = s.facts[q.fact].attempts[s.facts[q.fact].attempts.length - 1]
  return (
    <div className="flex w-full flex-col items-center text-center">
      <div className="relative grid place-items-center">
        {Array.from({ length: 10 }, (_, i) => (
          <motion.span
            key={i}
            className="absolute size-2 rounded-full"
            style={{ background: ["#46e5a2", "#ffb547", "#ff5aa5", "#2ad3c6", "#7b7bff"][i % 5] }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos((i / 10) * Math.PI * 2) * 90, y: Math.sin((i / 10) * Math.PI * 2) * 90, opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        ))}
        <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 280, damping: 14 }} className="grid size-24 place-items-center rounded-full bg-leaf shadow-[0_0_60px_-6px_rgba(70,229,162,.9)]">
          <Check className="size-14 text-ink" strokeWidth={3.2} />
        </motion.div>
      </div>
      <div className="mt-4 text-[20px] font-bold">{pack.facts[q.fact].title}</div>
      {last && typeof last.value === "number" ? <div className="tabular text-[34px] font-extrabold text-leaf">{rupees(last.value)}</div> : null}
      {last && typeof last.value === "boolean" ? <div className="text-[30px] font-extrabold text-leaf">{last.value ? pack.ui.yes : pack.ui.no}</div> : null}
    </div>
  )
}

function ReexplainCard({ q, pack }: { q: Question; pack: Pack }) {
  const tone = FACT_TONE[q.fact]
  const Icon = tone.icon
  return (
    <div className="glass-strong w-full rounded-[30px] p-5 ring-1 ring-amber/40">
      <div className="flex items-center gap-3">
        <div className={cn("grid size-11 place-items-center rounded-2xl", tone.bg)}>
          <Icon className={cn("size-6", tone.text)} />
        </div>
        <div className="text-[21px] font-bold leading-tight">{pack.facts[q.fact].title}</div>
        <Sparkles className="ml-auto size-5 text-amber" />
      </div>
      <div className="mt-4">
        <FactVisual fact={q.fact} pack={pack} n={q.n} month={q.month} reveal />
      </div>
    </div>
  )
}

function TeachScreen({ s, pack }: { s: FlowState; pack: Pack }) {
  const q = s.q
  if (!q) return null
  const micOn = s.phase === "ask" || s.phase === "confirm" || s.phase === "pictures"
  return (
    <div className="flex h-full flex-col px-4 pb-3">
      <Caption className="mb-3" />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div key={s.phase} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }}>
            {s.phase === "ask" ? <QuestionCard q={q} pack={pack} /> : null}
            {s.phase === "confirm" && s.heardValue !== null ? <ConfirmCard value={s.heardValue} pack={pack} /> : null}
            {s.phase === "pictures" ? <PicturesCard q={q} pack={pack} /> : null}
            {s.phase === "correct" ? <CorrectCard s={s} pack={pack} /> : null}
            {s.phase === "reexplain" ? <ReexplainCard q={q} pack={pack} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <Transcript />
      {micOn ? (
        <div className="flex items-end justify-center gap-4">
          <div className="w-11" />
          <MicButton size={84} />
          <div className="mb-8">
            <KeyboardToggle />
          </div>
        </div>
      ) : (
        <div className="h-[122px]" />
      )}
      <KeyboardAnswer />
    </div>
  )
}

// ---------------- officer: hand-back ----------------

function HandbackScreen() {
  const s = useFlow()
  const left = FACTS.filter((f) => s.facts[f].status !== "passed").length
  return (
    <div className="noscroll h-full overflow-y-auto px-5 pb-8 pt-5 font-sans">
      <div className="flex items-center justify-between">
        <Logo />
        <span className="rounded-full bg-amber/15 px-3 py-1 text-[11px] font-semibold text-amber ring-1 ring-amber/30">Needs you</span>
      </div>
      <div className="mt-5 flex items-start gap-3">
        <LifeBuoy className="mt-1 size-7 shrink-0 text-amber" />
        <div>
          <h2 className="text-[23px] font-semibold leading-tight">
            {left} {left === 1 ? "fact needs" : "facts need"} your explanation
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-white/60">Explain in person, in her language. Then hand the phone back: she'll be asked only these again. Nothing is sealed until she says all five back.</p>
        </div>
      </div>
      <div className="glass mt-4 rounded-3xl p-4">
        <OfficerSummary />
      </div>
      <button type="button" onClick={() => flow.officerRetry()} className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-white text-[16px] font-bold text-ink">
        I've explained. Hand back to Sunita <ArrowRight className="size-5" />
      </button>
      <button type="button" onClick={() => flow.restart()} className="mt-3 w-full text-center text-[13px] text-white/50">
        End without sealing
      </button>
    </div>
  )
}

// ---------------- sealed ----------------

function SealMedallion({ s }: { s: FlowState }) {
  return (
    <div className="relative mx-auto mt-4 grid size-[188px] place-items-center">
      {FACTS.map((f, i) => {
        const Icon = FACT_TONE[f].icon
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2
        return (
          <motion.div
            key={f}
            className={cn("absolute grid size-11 place-items-center rounded-2xl ring-1 ring-white/20", FACT_TONE[f].bg)}
            initial={{ x: Math.cos(a) * 160, y: Math.sin(a) * 160 - 40, rotate: (i - 2) * 25, opacity: 0 }}
            animate={{ x: Math.cos(a) * 84, y: Math.sin(a) * 84, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 90, damping: 13, delay: 0.15 + i * 0.12 }}
          >
            <Icon className={cn("size-5", FACT_TONE[f].text)} />
          </motion.div>
        )
      })}
      <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.9 }}
        className="relative grid size-[116px] place-items-center rounded-full p-[3px]"
        style={{ background: "conic-gradient(from 0deg, #ffb547, #ff5aa5, #7b7bff, #2ad3c6, #46e5a2, #ffb547)" }}
      >
        <div className="glass-strong grid size-full place-items-center rounded-full bg-ink/60 text-center">
          <div>
            <div className="indic text-[26px] font-extrabold leading-none">समझा</div>
            <Check className="mx-auto mt-1 size-7 text-leaf" strokeWidth={3} />
          </div>
        </div>
        <motion.span className="absolute inset-0 rounded-full" animate={{ boxShadow: ["0 0 0px rgba(255,181,71,0)", "0 0 60px rgba(255,181,71,.55)", "0 0 0px rgba(255,181,71,0)"] }} transition={{ duration: 2.6, repeat: Infinity }} />
      </motion.div>
      {s.sealHash ? <div className="sr-only">{sealCode(s.sealHash)}</div> : null}
    </div>
  )
}

function SealedScreen({ s, pack }: { s: FlowState; pack: Pack }) {
  const [qr, setQr] = React.useState<string>("")
  const [url, setUrl] = React.useState("")
  const [showOfficer, setShowOfficer] = React.useState(false)
  React.useEffect(() => {
    if (!s.record || !s.sealHash) return
    const u = copyUrl(encodeCopy(s.record, s.sealHash))
    setUrl(u)
    void QRCode.toDataURL(u, { margin: 1, width: 360, errorCorrectionLevel: "L", color: { dark: "#0b0a1a", light: "#ffffff" } }).then(setQr)
  }, [s.record, s.sealHash])

  const hearAnswers = async () => {
    const clips = FACTS.map((f) => {
      const r = s.facts[f]
      return s.clips[`${f}:${r.attempts.length - 1}`]
    }).filter(Boolean) as string[]
    if (clips.length) {
      for (const c of clips) {
        await new Promise<void>((res) => {
          const a = new Audio(c)
          a.onended = () => res()
          a.onerror = () => res()
          void a.play().catch(() => res())
        })
      }
      return
    }
    const lines = FACTS.map((f) => {
      const last = [...s.facts[f].attempts].reverse().find((a) => a.ok)
      if (!last) return ""
      return `${pack.facts[f].title}: ${typeof last.value === "number" ? rupees(last.value) : last.value ? pack.ui.yes : pack.ui.no}.`
    })
    void say(lines.join(" "), s.lang)
  }

  return (
    <div className="noscroll h-full overflow-y-auto px-5 pb-8">
      <SealMedallion s={s} />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }} className="mt-2 text-center">
        <h2 className="text-[25px] font-extrabold leading-tight">{pack.ui.understood}</h2>
        <p className="mt-1 text-[15px] text-white/70">{pack.ui.understoodSub}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }} className="glass-strong mt-5 flex items-center gap-4 rounded-3xl p-4">
        <div className="shrink-0 rounded-2xl bg-white p-1.5">{qr ? <img src={qr} alt="QR code for her copy" className="size-[104px]" /> : <div className="size-[104px]" />}</div>
        <div className="min-w-0">
          <div className="text-[17px] font-bold leading-tight">{pack.ui.copy}</div>
          {s.sealHash ? (
            <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-leaf">
              <ShieldCheck className="size-3.5" /> {sealCode(s.sealHash)}
            </div>
          ) : null}
          {url ? (
            <a href={url} target="_blank" rel="noreferrer" className="mt-2 inline-block font-sans text-[12px] text-white/55 underline decoration-white/25 underline-offset-2">
              Open copy
            </a>
          ) : null}
        </div>
      </motion.div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => void hearAnswers()} className="glass flex h-14 items-center justify-center gap-2 rounded-2xl text-[15px] font-bold">
          <Headphones className="size-5" /> {pack.ui.hearAnswers}
        </button>
        <button type="button" onClick={() => flow.replayDone()} className="glass flex h-14 items-center justify-center gap-2 rounded-2xl text-[15px] font-bold">
          <RotateCcw className="size-5" /> {pack.ui.again}
        </button>
      </div>

      <button type="button" onClick={() => setShowOfficer((o) => !o)} className="mt-4 w-full text-center font-sans text-[13px] font-semibold text-white/60">
        {showOfficer ? "Hide officer record" : "Officer record ▾"}
      </button>
      <AnimatePresence>
        {showOfficer ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="glass mt-2 rounded-3xl p-4">
              <OfficerSummary />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <button type="button" onClick={() => flow.restart()} className="mt-5 w-full font-sans text-[13px] text-white/45">
        New session
      </button>
    </div>
  )
}
