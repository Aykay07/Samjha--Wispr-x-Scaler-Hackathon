/*
  Five facts, five colours, flat pictures drawn in the card's own ink:
  the fee taken out of the loan, twelve dots for twelve instalments, two bars for
  what she gets versus what she pays back, a coin per late instalment, and a
  twelve-month strip with the six-month line.
*/
import { motion } from "motion/react"
import { LOAN, COST, type FactId } from "@/lib/kfs"
import type { Pack } from "@/lib/i18n"
import { cn, rupees } from "@/lib/utils"

/** One palette colour per fact: background, ink, and a softer ink for labels. */
export const FACT_TONE: Record<FactId, { bg: string; fg: string; sub: string; border?: string }> = {
  inHand: { bg: "#0a3323", fg: "#f7f4d5", sub: "#a9bd84" },
  monthly: { bg: "#839958", fg: "#0a3323", sub: "#103d2c" },
  total: { bg: "#fbf9e8", fg: "#0a3323", sub: "#5f7343", border: "rgba(10,51,35,.16)" },
  lateFee: { bg: "#d3968c", fg: "#0a3323", sub: "#3d2420" },
  earlyPayoff: { bg: "#105666", fg: "#f7f4d5", sub: "#e8b5ab" },
}

/** Clay for a fact surface: tinted clay for the coloured swatches, cream clay for the beige one. */
export const clayFor = (fact: FactId) => (FACT_TONE[fact].border ? "clay" : "clay-tone")
export const clayStyle = (fact: FactId): React.CSSProperties =>
  ({ background: FACT_TONE[fact].bg, color: FACT_TONE[fact].fg, "--clay": FACT_TONE[fact].bg }) as React.CSSProperties

/** The big number on each card. */
export function headline(fact: FactId): string {
  switch (fact) {
    case "inHand":
      return rupees(LOAN.inHand)
    case "monthly":
      return rupees(LOAN.emi)
    case "total":
      return rupees(LOAN.total)
    case "lateFee":
      return rupees(LOAN.lateFee)
    case "earlyPayoff":
      return "2%"
  }
}

type VProps = { pack: Pack; n?: number; month?: number; reveal?: boolean }

const pop = (i: number) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.08 * i, duration: 0.3 } })

function Token({ children, strong, i }: { children: React.ReactNode; strong?: boolean; i: number }) {
  return (
    <motion.span {...pop(i)} className={cn("tabular rounded-full px-2.5 py-1 text-[14px] font-semibold", strong ? "bg-current/15" : "ring-1 ring-current/30")}>
      {children}
    </motion.span>
  )
}

export function InHandVisual({ pack }: VProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
      <Token i={0}>
        {pack.v.loan} {rupees(LOAN.amount)}
      </Token>
      <span className="opacity-60">−</span>
      <Token i={1}>
        {pack.v.fee} {rupees(LOAN.processingFee)}
      </Token>
      <span className="opacity-60">=</span>
      <Token i={2} strong>
        {pack.v.inHand} {rupees(LOAN.inHand)}
      </Token>
    </div>
  )
}

export function MonthlyVisual({ pack }: VProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid grid-cols-12 gap-1">
        {Array.from({ length: 12 }, (_, i) => (
          <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.05 * i, type: "spring", stiffness: 400, damping: 18 }} className="size-3.5 rounded-full bg-current" />
        ))}
      </div>
      <span className="text-[14px] font-semibold">
        × {LOAN.months} {pack.v.months}
      </span>
    </div>
  )
}

export function TotalVisual({ pack }: VProps) {
  const got = LOAN.inHand / LOAN.total
  return (
    <div className="space-y-2 text-[13px]">
      <div className="flex items-center gap-2">
        <span className="w-[5.5rem] shrink-0 opacity-75">{pack.v.got}</span>
        <div className="h-2.5 flex-1 rounded-full bg-current/10">
          <motion.div initial={{ width: 0 }} animate={{ width: `${got * 100}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-current/45" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-[5.5rem] shrink-0 opacity-75">{pack.v.payBack}</span>
        <div className="h-2.5 flex-1 rounded-full bg-current/10">
          <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 0.9, delay: 0.2 }} className="h-full rounded-full bg-current" />
        </div>
      </div>
      <div className="text-right text-[14px] font-semibold">
        +{rupees(COST)} {pack.v.extra}
      </div>
    </div>
  )
}

export function LateFeeVisual({ pack, n, reveal = true }: VProps) {
  const count = n ?? 1
  return (
    <div className="flex flex-wrap items-center gap-2 text-[14px] font-semibold">
      {Array.from({ length: count }, (_, i) => (
        <motion.span
          key={i}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 * i, type: "spring", stiffness: 380, damping: 16 }}
          className={cn("tabular grid size-11 place-items-center rounded-full text-[12px]", reveal ? "bg-current/15 ring-1 ring-current/40" : "border border-dashed border-current/50")}
        >
          {reveal ? `+${LOAN.lateFee}` : "₹?"}
        </motion.span>
      ))}
      {reveal ? <span className="ml-1">{n ? `= ${rupees(LOAN.lateFee * count)}` : pack.v.perLate}</span> : null}
    </div>
  )
}

export function EarlyPayoffVisual({ pack, month, reveal = true }: VProps) {
  return (
    <div className="text-[12px]">
      <div className="relative pt-6">
        {month ? (
          <motion.span
            initial={{ left: "0%" }}
            animate={{ left: `${((month - 0.5) / 12) * 100}%` }}
            transition={{ duration: 0.7 }}
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-current/15 px-2 py-0.5 font-semibold"
          >
            {month} {pack.v.months}
          </motion.span>
        ) : null}
        <div className="grid grid-cols-12 gap-1">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={cn("h-6 rounded-[5px]", !reveal ? "bg-current/15" : i < 6 ? "bg-current" : "ring-1 ring-current/40")} />
          ))}
        </div>
      </div>
      {reveal ? (
        <div className="mt-2 flex justify-between gap-2 font-semibold">
          <span>
            {pack.v.before}: {pack.v.charge}
          </span>
          <span className="text-right opacity-80">
            {pack.v.after}: {pack.v.noCharge}
          </span>
        </div>
      ) : null}
    </div>
  )
}

export function FactVisual({ fact, ...p }: VProps & { fact: FactId }) {
  switch (fact) {
    case "inHand":
      return <InHandVisual {...p} />
    case "monthly":
      return <MonthlyVisual {...p} />
    case "total":
      return <TotalVisual {...p} />
    case "lateFee":
      return <LateFeeVisual {...p} />
    case "earlyPayoff":
      return <EarlyPayoffVisual {...p} />
  }
}

/** A fact as a palette swatch: small mono label, big rounded number, one plain line, one flat picture. */
export function FactSwatch({
  fact,
  pack,
  index,
  n,
  month,
  reveal = true,
  question = false,
  className,
}: {
  fact: FactId
  pack: Pack
  index: number
  n?: number
  month?: number
  reveal?: boolean
  question?: boolean
  className?: string
}) {
  const tone = FACT_TONE[fact]
  const t = pack.facts[fact]
  return (
    <div className={cn("rounded-[26px] p-5", clayFor(fact), className)} style={clayStyle(fact)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-semibold" style={{ color: tone.sub }}>
          {t.title}
        </span>
        <span className="mono text-[11px]" style={{ color: tone.sub }}>
          0{index + 1}
        </span>
      </div>
      <div className="display tabular mt-1 text-[46px] font-semibold leading-[1.05]">{question ? (fact === "earlyPayoff" ? `${pack.ui.yes} / ${pack.ui.no}?` : "₹ ?") : headline(fact)}</div>
      {(!question || fact === "lateFee" || fact === "earlyPayoff") && (
        <div className="mt-4">
          <FactVisual fact={fact} pack={pack} n={n} month={month} reveal={reveal} />
        </div>
      )}
    </div>
  )
}
