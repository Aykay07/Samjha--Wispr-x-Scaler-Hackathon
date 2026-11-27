import * as React from "react"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { Check, Globe, Keyboard, Mic, SendHorizontal, Volume2 } from "lucide-react"
import { flow, useFlow, type FlowState } from "@/app/flow"
import { useVoice } from "@/voice/speech"
import { LANGS, PACKS } from "@/lib/i18n"
import { FACTS, type FactId } from "@/lib/kfs"
import { FACT_TONE } from "./visuals"
import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative grid size-8 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe2a6,#f0961a_60%,#a85a00)] shadow-[0_0_24px_-4px_rgba(255,170,60,.8)]">
        <span className="absolute left-[34%] top-[38%] h-[22%] w-[10%] rounded-full bg-white" />
        <span className="absolute right-[34%] top-[38%] h-[22%] w-[10%] rounded-full bg-white" />
      </div>
      <div className="leading-none">
        <div className="indic text-[19px] font-bold tracking-tight">समझा</div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/55">Samjha</div>
      </div>
    </div>
  )
}

export function Aurora({ className }: { className?: string }) {
  return (
    <div className={cn("aurora grain pointer-events-none", className)} aria-hidden="true">
      <i style={{ width: "70%", height: "40%", left: "-20%", top: "8%", background: "#5b4bff" }} />
      <i style={{ width: "60%", height: "45%", right: "-25%", top: "35%", background: "#ff5aa5", animationDelay: "-7s", opacity: 0.35 }} />
      <i style={{ width: "80%", height: "40%", left: "10%", bottom: "-18%", background: "#ff9d2e", animationDelay: "-13s", opacity: 0.4 }} />
    </div>
  )
}

/** Push-to-talk, the way WhatsApp voice notes work: hold, speak, let go. A quick tap listens until she pauses. */
export function MicButton({ label, size = 92, className }: { label?: string; size?: number; className?: string }) {
  const v = useVoice()
  const s = useFlow()
  const pack = PACKS[s.lang]
  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    void flow.micDown()
  }
  const up = () => flow.micUp()
  const ring = 1 + v.level * 0.55
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative grid place-items-center" style={{ width: size * 1.7, height: size * 1.45 }}>
        <AnimatePresence>
          {v.listening ? (
            <>
              <motion.span
                key="r1"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 0.55, scale: ring }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className="absolute rounded-full bg-peacock/30 blur-[2px]"
                style={{ width: size, height: size }}
              />
              <motion.span
                key="r2"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 0.25, scale: ring * 1.25 }}
                exit={{ opacity: 0 }}
                className="absolute rounded-full border-2 border-peacock/50"
                style={{ width: size, height: size }}
              />
            </>
          ) : null}
        </AnimatePresence>
        <motion.button
          type="button"
          aria-label={pack.ui.hold}
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault()
              void flow.micDown()
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") flow.micUp()
          }}
          whileTap={{ scale: 0.94 }}
          className={cn(
            "glass-strong liquid relative grid touch-none select-none place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/60",
            v.listening ? "bg-peacock/40" : "",
          )}
          style={{ width: size, height: size }}
        >
          <span
            className={cn("absolute inset-[6px] rounded-full transition-colors duration-300", v.listening ? "bg-gradient-to-b from-peacock to-[#14a99d]" : "bg-gradient-to-b from-marigold to-saffron")}
          />
          <Mic className="relative size-[38%] text-ink" strokeWidth={2.4} />
        </motion.button>
      </div>
      <div className="-mt-3 min-h-5 text-center text-[14px] font-semibold text-white/85">{v.listening ? pack.ui.listening : label ?? pack.ui.hold}</div>
    </div>
  )
}

/** What Samjha is saying right now, for anyone who'd rather read along (and for the demo video). */
export function Caption({ className }: { className?: string }) {
  const v = useVoice()
  if (!v.caption) return null
  return (
    <motion.div layout className={cn("glass flex items-start gap-2.5 rounded-[22px] px-4 py-3", className)}>
      <div className="mt-1 flex h-4 shrink-0 items-end gap-[3px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-marigold"
            animate={v.speaking ? { height: [4, 14, 6, 12, 4] } : { height: 4 }}
            transition={v.speaking ? { duration: 0.9, repeat: Infinity, delay: i * 0.12 } : { duration: 0.2 }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={v.caption}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="text-[17px] leading-snug text-white/95"
        >
          {v.caption}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  )
}

export function Transcript() {
  const v = useVoice()
  const s = useFlow()
  const text = v.listening ? v.interim : ""
  return (
    <div className="flex min-h-[28px] items-center justify-center px-2">
      <AnimatePresence>
        {text ? (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl bg-peacock/15 px-3 py-1.5 text-center text-[15px] text-peacock ring-1 ring-peacock/30"
          >
            “{text}”
          </motion.div>
        ) : s.micDenied ? (
          <div className="text-center text-[12px] text-amber/90">Microphone blocked: allow it in the browser, or tap the pictures</div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export function KeyboardAnswer() {
  const s = useFlow()
  const [text, setText] = React.useState("")
  const pack = PACKS[s.lang]
  if (!s.showKeyboard) return null
  return (
    <form
      className="glass mt-2 flex w-full items-center gap-2 rounded-full py-1 pl-4 pr-1"
      onSubmit={(e) => {
        e.preventDefault()
        flow.typed(text)
        setText("")
      }}
    >
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={pack.ui.typeHere} className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/40" />
      <button type="submit" className="grid size-9 place-items-center rounded-full bg-white/15" aria-label="Send">
        <SendHorizontal className="size-4" />
      </button>
    </form>
  )
}

export function KeyboardToggle() {
  return (
    <button type="button" onClick={() => flow.toggleKeyboard()} className="grid size-11 place-items-center rounded-full bg-white/[0.07] text-white/60 ring-1 ring-white/10" aria-label="Type instead">
      <Keyboard className="size-[18px]" />
    </button>
  )
}

export function LangSwitch({ compact = false }: { compact?: boolean }) {
  const s = useFlow()
  const [open, setOpen] = React.useState(false)
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className="glass flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold">
        <Globe className="size-4 text-white/70" />
        {!compact && PACKS[s.lang].native}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            className="glass-strong absolute right-0 top-11 z-50 w-40 overflow-hidden rounded-2xl p-1"
          >
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => {
                  flow.setLang(l)
                  setOpen(false)
                }}
                className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[15px]", l === s.lang ? "bg-white/15" : "hover:bg-white/10")}
              >
                <span className={PACKS[l].font === "latin" ? "" : "indic"}>{PACKS[l].native}</span>
                {l === s.lang ? <Check className="size-4 text-leaf" /> : null}
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/** Five dots: where she is in the explanation, or which facts she has already said back correctly. */
export function Progress({ s }: { s: FlowState }) {
  const teach = ["ask", "confirm", "pictures", "correct", "reexplain"].includes(s.phase) || (s.phase === "teachIntro" && s.retry)
  const current: FactId | null = teach ? (s.q?.fact ?? null) : s.phase === "explain" ? FACTS[s.explainIndex] : null
  return (
    <div className="flex items-center gap-1.5" aria-label="progress">
      {FACTS.map((f, i) => {
        const st = s.facts[f].status
        const Icon = FACT_TONE[f].icon
        const done = teach ? st === "passed" : s.phase === "explain" ? i < s.explainIndex : s.phase === "teachIntro"
        const here = f === current
        return (
          <motion.div
            key={f}
            animate={{ scale: here ? 1.15 : 1 }}
            className={cn(
              "grid size-7 place-items-center rounded-full ring-1 transition-colors",
              here ? "bg-white text-ink ring-white" : done ? (teach ? "bg-leaf/90 text-ink ring-leaf" : "bg-white/25 text-white ring-white/30") : st === "help" ? "bg-amber/30 text-amber ring-amber/50" : "bg-white/[0.06] text-white/45 ring-white/15",
            )}
          >
            {teach && st === "passed" && !here ? <Check className="size-3.5" strokeWidth={3} /> : <Icon className="size-3.5" />}
          </motion.div>
        )
      })}
    </div>
  )
}

export function TopBar() {
  const s = useFlow()
  return (
    <div className="relative z-20 flex h-14 shrink-0 items-center justify-between px-4">
      <Logo />
      <Progress s={s} />
      <LangSwitch compact />
    </div>
  )
}

/** Cards tilt toward the finger: the "3D" that costs nothing. */
export function Tilt({ children, className, max = 8 }: { children: React.ReactNode; className?: string; max?: number }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-1, 1], [max, -max]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [-1, 1], [-max, max]), { stiffness: 200, damping: 20 })
  return (
    <motion.div
      className={className}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set(((e.clientX - r.left) / r.width) * 2 - 1)
        y.set(((e.clientY - r.top) / r.height) * 2 - 1)
        e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`)
        e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

export function RoundButton({ onClick, icon, label, primary, disabled }: { onClick: () => void; icon: React.ReactNode; label: string; primary?: boolean; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="flex w-[78px] flex-col items-center gap-1.5 disabled:opacity-40">
      <span className={cn("grid size-[60px] place-items-center rounded-full transition active:scale-95", primary ? "bg-white text-ink shadow-[0_10px_30px_-10px_rgba(255,255,255,.6)]" : "glass text-white")}>{icon}</span>
      <span className="text-[13px] font-semibold text-white/80">{label}</span>
    </button>
  )
}

export function SpeakerHint() {
  return <Volume2 className="size-4 text-white/60" />
}
