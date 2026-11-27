/*
  The borrower's phone. Every screen has one job, one big action, and a voice that
  explains it; text is there to read along, never required.
*/
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import QRCode from "qrcode"
import { ArrowLeft, ArrowRight, Check, Headphones, Mic, Play, RotateCcw, X } from "lucide-react"
import { flow, useFlow, type FlowState } from "@/app/flow"
import { useVoice, say } from "@/voice/speech"
import { ISSUE_TEXT } from "@/voice/support"
import { FuzzyBuddy, type Mood } from "@/components/buddy/FuzzyBuddy"
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook"
import { FACTS, LOAN, COST, type FactId } from "@/lib/kfs"
import { LANGS, PACKS, type Pack } from "@/lib/i18n"
import { copyUrl, encodeCopy, sealCode } from "@/lib/record"
import type { Question } from "@/lib/questions"
import { cn, rupees } from "@/lib/utils"
import { FACT_TONE, FactSwatch, clayFor, clayStyle, headline } from "./visuals"
import { Caption, KeyboardAnswer, KeyboardToggle, Logo, MicButton, RoundButton, TopBar, Transcript } from "./parts"
import { OfficerSummary } from "./OfficerSummary"

const BUDDY_H: Record<FlowState["phase"], number> = {
  officer: 0,
  handover: 240,
  intro: 250,
  explain: 128,
  teachIntro: 240,
  ask: 132,
  confirm: 116,
  pictures: 104,
  correct: 190,
  reexplain: 112,
  handback: 0,
  sealed: 92,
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
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] as const },
}

export function SamjhaApp({ lite = false }: { lite?: boolean }) {
  const s = useFlow()
  const v = useVoice()
  const pack = PACKS[s.lang]
  const mood = moodFor(s, v.speaking, v.listening)
  const teach = ["ask", "confirm", "pictures", "correct", "reexplain"].includes(s.phase)
  const key = s.phase === "explain" ? `explain-${s.explainIndex}` : teach ? `teach-${s.q?.id}` : s.phase
  const showTop = !["officer", "handback", "handover", "sealed"].includes(s.phase)

  return (
    <div className={cn("relative flex h-full w-full flex-col overflow-hidden bg-paper text-forest", lite && "lite")}>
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

const SHEET: Record<FactId, [string, string]> = {
  inHand: ["In hand", `${rupees(LOAN.amount)} − ${rupees(LOAN.processingFee)} fee`],
  monthly: ["Monthly", `${LOAN.months} instalments`],
  total: ["Total repay", `+${rupees(COST)} cost`],
  lateFee: ["Late fee", "per late instalment"],
  earlyPayoff: ["Early payoff", "2% before 6 months"],
}

function OfficerScreen() {
  const s = useFlow()
  const sheets = React.useMemo(
    () =>
      FACTS.map((f) => ({
        title: SHEET[f][0],
        detail: SHEET[f][1],
        content: (
          <div className="grid size-full place-items-center" style={{ background: FACT_TONE[f].bg, color: FACT_TONE[f].fg }}>
            <span className="display tabular text-[13px] font-semibold">{headline(f)}</span>
          </div>
        ),
      })),
    [],
  )
  return (
    <div className="noscroll h-full overflow-y-auto px-5 pb-8 pt-4">
      <div className="flex items-center justify-between">
        <Logo />
        <span className="clay mono rounded-full px-3 py-1.5 text-[10px] text-forest/70">Officer</span>
      </div>
      <h1 className="display mt-6 text-[30px] font-semibold leading-[1.08] tracking-tight">
        Before she signs, make sure <span className="text-teal">she understood.</span>
      </h1>
      <div className="-mx-5 mt-1">
        <FrostedFolderLookbook
          height="280px"
          background="transparent"
          tint="#839958"
          deep="#17472f"
          deeper="#0d2f1f"
          ink="#f7f4d5"
          paper="#fbf9e8"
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

      <div className="card mt-2 flex items-center gap-3 rounded-2xl p-3">
        <div className="clay-tone grid size-10 place-items-center rounded-full bg-rose text-[14px] font-semibold text-forest" style={{ "--clay": "#d3968c" } as React.CSSProperties}>SD</div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">{LOAN.borrower.name}</div>
          <div className="truncate text-[12px] text-forest/60">
            {LOAN.borrower.place} · {LOAN.product}
          </div>
        </div>
      </div>

      <div className="mono mt-6 text-[11px] text-forest/60">Her language</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => flow.setLang(l)}
            className={cn("clay-press rounded-2xl px-4 py-3 text-left", s.lang === l ? "clay-tone bg-forest text-cream" : "clay")}
          >
            <div className="text-[19px] font-semibold leading-tight">{PACKS[l].native}</div>
            <div className={cn("mono text-[10px]", s.lang === l ? "text-cream/60" : "text-forest/45")}>{PACKS[l].bcp}</div>
          </button>
        ))}
      </div>

      <label className="card mt-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div>
          <div className="text-[14px] font-semibold">Keep her voice answers</div>
          <div className="text-[12px] text-forest/55">Playable in the record (desktop browsers)</div>
        </div>
        <input type="checkbox" checked={s.recordAudio} onChange={(e) => flow.setRecordAudio(e.target.checked)} className="size-5 accent-[#0a3323]" />
      </label>

      {s.voiceIssue && s.voiceIssue !== "denied" && s.voiceIssue !== "busy" ? (
        <div className="clay mt-4 flex gap-3 rounded-2xl p-4 text-[13px] leading-snug" role="status">
          <span className="clay-tone mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-rose text-[13px] font-semibold" style={{ "--clay": "#d3968c" } as React.CSSProperties}>
            !
          </span>
          <span>{ISSUE_TEXT[s.voiceIssue]}</span>
        </div>
      ) : null}

      <button type="button" onClick={() => void flow.beginSession()} className="clay-tone clay-press mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-forest text-[16px] font-semibold text-cream">
        Hand the phone to Sunita <ArrowRight className="size-5" />
      </button>
      <p className="mt-3 text-center text-[12px] leading-relaxed text-forest/55">
        Samjha explains the 5 key facts aloud, then she says them back in her own words. Fixed rules check every answer. Nothing is sealed until all 5 are understood.
      </p>

    </div>
  )
}

// ---------------- handover ----------------

function HandoverScreen({ pack, retry }: { pack: Pack; retry: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-between px-6 pb-8 pt-1 text-center">
      <div className="mono text-[10px] text-forest/55">
        Officer: {retry ? "hand the phone back to" : "hand the phone to"} {LOAN.borrower.name}
      </div>
      <div className="flex flex-col items-center">
        <div className="relative grid place-items-center">
          <motion.span className="absolute size-[150px] rounded-full border-2 border-rose" animate={{ scale: [1, 1.25], opacity: [0.8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }} />
          <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={() => flow.borrowerStart()} className="clay-tone clay-press relative grid size-[150px] place-items-center rounded-full bg-forest text-cream">
            <span className="flex flex-col items-center">
              <Play className="size-10 fill-cream" />
              <span className="display mt-1 text-[22px] font-semibold leading-none">{pack.ui.start}</span>
            </span>
          </motion.button>
        </div>
        <p className="mt-6 max-w-[16rem] text-[17px] leading-snug text-forest/75">{pack.ui.startHint}</p>
        <div className="mt-4 flex gap-1.5">
          {LANGS.map((l) => (
            <button key={l} type="button" onClick={() => flow.setLang(l)} className={cn("clay-press rounded-full px-3 py-1.5 text-[13px] font-medium", l === flow.get().lang ? "clay-tone bg-forest text-cream" : "clay text-forest/70")}>
              {PACKS[l].native}
            </button>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => flow.restart()} className="flex items-center gap-1 text-[12px] text-forest/50">
        <ArrowLeft className="size-3.5" /> Officer setup
      </button>
    </div>
  )
}

// ---------------- explanation ----------------

function ExplainScreen({ s, pack }: { s: FlowState; pack: Pack }) {
  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <Caption className="mb-2" />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        {s.phase === "explain" ? <FactSwatch fact={FACTS[s.explainIndex]} pack={pack} index={s.explainIndex} /> : null}
        {s.phase === "intro" ? (
          <div className="flex flex-col items-center gap-4">
            <div className="display text-[24px] font-semibold">{pack.ui.explainTitle}</div>
            <div className="flex w-full max-w-[17rem] flex-col gap-1.5">
              {FACTS.map((f, i) => (
                <motion.div
                  key={f}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 * i }}
                  className={cn("flex h-10 items-center justify-between rounded-2xl px-3.5 text-[13px] font-semibold", clayFor(f))}
                  style={clayStyle(f)}
                >
                  <span>{pack.facts[f].title}</span>
                  <span className="mono text-[10px] opacity-70">0{i + 1}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ) : null}
        {s.phase === "teachIntro" ? (
          <div className="flex flex-col items-center text-center">
            <div className="display text-[32px] font-semibold leading-tight">{s.retry ? pack.say.retryIntro : pack.ui.yourTurn}</div>
            <div className="clay-tone mt-5 grid size-20 place-items-center rounded-full bg-teal text-cream" style={{ "--clay": "#105666" } as React.CSSProperties}>
              <Mic className="size-8" />
            </div>
            <div className="mt-3 text-[16px] text-forest/70">{pack.ui.hold}</div>
          </div>
        ) : null}
      </div>
      {s.phase !== "teachIntro" ? (
        <div className="mt-3 flex items-end justify-between">
          <RoundButton onClick={() => (s.phase === "explain" ? flow.repeatCard() : flow.nextCard())} icon={<RotateCcw className="size-5" />} label={pack.ui.again} />
          <MicButton size={62} label=" " />
          <RoundButton primary onClick={() => flow.nextCard()} icon={<ArrowRight className="size-6" />} label={pack.ui.next} />
        </div>
      ) : null}
    </div>
  )
}

// ---------------- teach-back ----------------

function ConfirmCard({ value, pack }: { value: number; pack: Pack }) {
  return (
    <div className="card w-full rounded-[24px] p-5 text-center">
      <div className="text-[15px] text-forest/65">{pack.ui.youSaid}</div>
      <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 280, damping: 18 }} className="display tabular mt-1 text-[52px] font-semibold leading-none">
        {rupees(value)}
      </motion.div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => flow.confirmTap(true)} className="clay-tone clay-press flex h-16 items-center justify-center gap-2 rounded-2xl bg-moss text-[21px] font-semibold text-forest" style={{ "--clay": "#839958" } as React.CSSProperties}>
          <Check className="size-6" strokeWidth={2.6} /> {pack.ui.yes}
        </button>
        <button type="button" onClick={() => flow.confirmTap(false)} className="clay clay-press flex h-16 items-center justify-center gap-2 rounded-2xl text-[21px] font-semibold">
          <X className="size-6" strokeWidth={2.6} /> {pack.ui.no}
        </button>
      </div>
    </div>
  )
}

function PicturesCard({ q, pack }: { q: Question; pack: Pack }) {
  return (
    <div className="w-full">
      <div className="mb-3 text-center text-[17px] font-semibold">{pack.ui.pictures}</div>
      <div className={cn("grid gap-2.5", q.kind === "yesno" ? "grid-cols-2" : "grid-cols-3")}>
        {q.choices.map((c, i) => (
          <motion.button
            key={String(c)}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => flow.pickPicture(c)}
            className="clay clay-press flex h-32 flex-col items-center justify-center gap-2 rounded-3xl"
          >
            {typeof c === "number" ? (
              <>
                <span className="clay-tone grid size-10 place-items-center rounded-full bg-rose text-[17px] font-semibold" style={{ "--clay": "#d3968c" } as React.CSSProperties}>₹</span>
                <span className="display tabular text-[19px] font-semibold">{rupees(c)}</span>
              </>
            ) : (
              <>
                <span className={cn("grid size-12 place-items-center rounded-full", c ? "clay-tone bg-moss" : "clay")} style={{ "--clay": "#839958" } as React.CSSProperties}>{c ? <Check className="size-7" strokeWidth={2.6} /> : <X className="size-7" strokeWidth={2.6} />}</span>
                <span className="display text-[21px] font-semibold">{c ? pack.ui.yes : pack.ui.no}</span>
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
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 15 }} className="clay-tone grid size-20 place-items-center rounded-full bg-moss" style={{ "--clay": "#839958" } as React.CSSProperties}>
        <Check className="size-11 text-forest" strokeWidth={2.8} />
      </motion.div>
      <div className="mt-4 text-[17px] font-semibold text-forest/75">{pack.facts[q.fact].title}</div>
      {last && typeof last.value === "number" ? <div className="display tabular text-[38px] font-semibold">{rupees(last.value)}</div> : null}
      {last && typeof last.value === "boolean" ? <div className="display text-[34px] font-semibold">{last.value ? pack.ui.yes : pack.ui.no}</div> : null}
    </div>
  )
}

function TeachScreen({ s, pack }: { s: FlowState; pack: Pack }) {
  const q = s.q
  if (!q) return null
  const micOn = s.phase === "ask" || s.phase === "confirm" || s.phase === "pictures"
  const index = FACTS.indexOf(q.fact)
  return (
    <div className="flex h-full flex-col px-4 pb-3">
      <Caption className="mb-2" />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div key={s.phase} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }}>
            {s.phase === "ask" ? <FactSwatch fact={q.fact} pack={pack} index={index} n={q.n} month={q.month} reveal={false} question /> : null}
            {s.phase === "confirm" && s.heardValue !== null ? <ConfirmCard value={s.heardValue} pack={pack} /> : null}
            {s.phase === "pictures" ? <PicturesCard q={q} pack={pack} /> : null}
            {s.phase === "correct" ? <CorrectCard s={s} pack={pack} /> : null}
            {s.phase === "reexplain" ? <FactSwatch fact={q.fact} pack={pack} index={index} n={q.n} month={q.month} reveal /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <Transcript />
      {micOn ? (
        <div className="flex items-end justify-center gap-4">
          <div className="w-11" />
          <MicButton size={80} />
          <div className="mb-7">
            <KeyboardToggle />
          </div>
        </div>
      ) : (
        <div className="h-[118px]" />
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
    <div className="noscroll h-full overflow-y-auto px-5 pb-8 pt-5">
      <div className="flex items-center justify-between">
        <Logo />
        <span className="mono rounded-full bg-rose/40 px-2.5 py-1 text-[10px]">Needs you</span>
      </div>
      <h2 className="display mt-6 text-[26px] font-semibold leading-tight">
        {left} {left === 1 ? "fact needs" : "facts need"} your explanation
      </h2>
      <p className="mt-2 text-[13px] leading-relaxed text-forest/65">Explain in person, in her language. Then hand the phone back: she'll be asked only these again. Nothing is sealed until she says all five back.</p>
      <div className="card mt-4 rounded-3xl p-4">
        <OfficerSummary />
      </div>
      <button type="button" onClick={() => flow.officerRetry()} className="clay-tone clay-press mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-forest text-[16px] font-semibold text-cream">
        I've explained. Hand back to Sunita <ArrowRight className="size-5" />
      </button>
      <button type="button" onClick={() => flow.restart()} className="mt-3 w-full text-center text-[13px] text-forest/50">
        End without sealing
      </button>
    </div>
  )
}

// ---------------- sealed ----------------

/** The five facts stack up like the palette swatches, then the stamp lands. */
function SealStack({ s, pack }: { s: FlowState; pack: Pack }) {
  return (
    <div className="relative">
      <div className="flex flex-col gap-1.5">
        {FACTS.map((f, i) => {
          const tone = FACT_TONE[f]
          const last = [...s.facts[f].attempts].reverse().find((a) => a.ok)
          const said = last ? (typeof last.value === "number" ? rupees(last.value) : last.value ? pack.ui.yes : pack.ui.no) : headline(f)
          return (
            <motion.div
              key={f}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 * i, type: "spring", stiffness: 220, damping: 22 }}
              className={cn("flex h-[52px] items-center justify-between rounded-2xl px-4", clayFor(f))}
              style={clayStyle(f)}
            >
              <span className="flex items-baseline gap-2">
                <span className="mono text-[10px]" style={{ color: tone.sub }}>
                  0{i + 1}
                </span>
                <span className="text-[14px] font-semibold">{pack.facts[f].title}</span>
              </span>
              <span className="display tabular text-[19px] font-semibold">{said}</span>
            </motion.div>
          )
        })}
      </div>
      <motion.div
        initial={{ scale: 1.8, opacity: 0, rotate: -20 }}
        animate={{ scale: 1, opacity: 1, rotate: -9 }}
        transition={{ delay: 0.85, type: "spring", stiffness: 260, damping: 14 }}
        className="clay-tone absolute -top-[70px] left-1/2 -ml-[46px] grid size-[92px] place-items-center rounded-full border-[3px] border-rose bg-forest text-center text-cream"
      >
        <div>
          <div className="display text-[22px] font-semibold leading-none">समझा</div>
          <Check className="mx-auto mt-0.5 size-5 text-rose" strokeWidth={3} />
        </div>
      </motion.div>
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
    void QRCode.toDataURL(u, { margin: 1, width: 360, errorCorrectionLevel: "L", color: { dark: "#0a3323", light: "#ffffff" } }).then(setQr)
  }, [s.record, s.sealHash])

  const hearAnswers = async () => {
    const clips = FACTS.map((f) => s.clips[`${f}:${s.facts[f].attempts.length - 1}`]).filter(Boolean) as string[]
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
    <div className="noscroll h-full overflow-y-auto px-5 pb-8 pt-1">
      {s.sealHash ? <div className="mono text-center text-[10px] text-forest/55">{sealCode(s.sealHash)}</div> : null}
      <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="display mt-3 text-center text-[28px] font-semibold leading-tight">
        {pack.ui.understood}
      </motion.h2>
      <p className="mt-1 text-center text-[15px] text-forest/65">{pack.ui.understoodSub}</p>

      <div className="mt-[92px]">
        <SealStack s={s} pack={pack} />
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="card mt-5 flex items-center gap-4 rounded-3xl p-4">
        <div className="clay-well shrink-0 rounded-2xl bg-white p-2">{qr ? <img src={qr} alt="QR code for her copy" className="size-[96px]" /> : <div className="size-[96px]" />}</div>
        <div className="min-w-0">
          <div className="text-[17px] font-semibold leading-tight">{pack.ui.copy}</div>
          {url ? (
            <a href={url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[13px] text-teal underline decoration-teal/30 underline-offset-2">
              Open copy
            </a>
          ) : null}
        </div>
      </motion.div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => void hearAnswers()} className="clay clay-press flex items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold">
          <Headphones className="size-5" /> {pack.ui.hearAnswers}
        </button>
        <button type="button" onClick={() => flow.replayDone()} className="clay clay-press flex items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold">
          <RotateCcw className="size-5" /> {pack.ui.again}
        </button>
      </div>

      <button type="button" onClick={() => setShowOfficer((o) => !o)} className="mono mt-5 w-full text-center text-[11px] text-forest/60">
        {showOfficer ? "Hide officer record" : "Officer record"}
      </button>
      <AnimatePresence>
        {showOfficer ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="card mt-2 rounded-3xl p-4">
              <OfficerSummary />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <button type="button" onClick={() => flow.restart()} className="mt-4 w-full text-[13px] text-forest/45">
        New session
      </button>
    </div>
  )
}
