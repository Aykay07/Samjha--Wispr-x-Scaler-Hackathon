/*
  One picture per fact, so the numbers make sense without reading a word:
  in-hand is an equation, the instalment is a ring of 12 months, the total is two bars
  with the cost highlighted, late fees are coins dropping onto late months, and early
  payoff is a 12-month road with the six-month line drawn on it.
*/
import { motion } from "motion/react"
import { CalendarClock, CalendarX2, Coins, FastForward, HandCoins, Landmark, Receipt } from "lucide-react"
import type { ReactNode } from "react"
import { LOAN, COST, type FactId } from "@/lib/kfs"
import type { Pack } from "@/lib/i18n"
import { cn, rupees } from "@/lib/utils"

type VProps = { pack: Pack; n?: number; month?: number; reveal?: boolean; compact?: boolean }

const spring = { type: "spring", stiffness: 260, damping: 22 } as const

function Chip({ icon, label, value, tone, delay = 0, big }: { icon: ReactNode; label: string; value: string; tone: string; delay?: number; big?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...spring, delay }}
      className={cn("flex min-w-0 flex-col items-center rounded-2xl px-2.5 py-2 text-center", big ? "glass-strong flex-[1.35]" : "flex-1 bg-white/[0.06] ring-1 ring-white/10")}
    >
      <div className={cn("grid size-8 place-items-center rounded-full", tone)}>{icon}</div>
      <div className="mt-1 text-[12px] leading-tight text-white/70">{label}</div>
      <div className={cn("tabular font-bold leading-tight", big ? "text-[22px]" : "text-[16px]")}>{value}</div>
    </motion.div>
  )
}

export function InHandVisual({ pack }: VProps) {
  return (
    <div className="flex w-full items-center gap-1.5">
      <Chip icon={<Landmark className="size-4" />} label={pack.v.loan} value={rupees(LOAN.amount)} tone="bg-indigo/25 text-indigo" />
      <span className="text-xl font-bold text-white/50">−</span>
      <Chip icon={<Receipt className="size-4" />} label={pack.v.fee} value={rupees(LOAN.processingFee)} tone="bg-rani/25 text-rani" delay={0.15} />
      <span className="text-xl font-bold text-white/50">=</span>
      <Chip icon={<HandCoins className="size-4" />} label={pack.v.inHand} value={rupees(LOAN.inHand)} tone="bg-peacock/25 text-peacock" delay={0.3} big />
    </div>
  )
}

export function MonthlyVisual({ pack, compact }: VProps) {
  const R = 62,
    C = 78
  const segs = Array.from({ length: 12 }, (_, i) => {
    const a0 = (i / 12) * Math.PI * 2 - Math.PI / 2 + 0.05
    const a1 = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2 - 0.05
    const p = (a: number) => [C + R * Math.cos(a), C + R * Math.sin(a)]
    const [x0, y0] = p(a0),
      [x1, y1] = p(a1)
    return `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`
  })
  return (
    <div className="flex w-full items-center justify-center gap-4">
      <div className={cn("relative", compact ? "size-[132px]" : "size-[156px]")}>
        <svg viewBox="0 0 156 156" className="absolute inset-0 size-full">
          {segs.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fill="none"
              stroke="url(#ring)"
              strokeWidth={13}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.2 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 0.1 + i * 0.09, duration: 0.35 }}
            />
          ))}
          <defs>
            <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd27a" />
              <stop offset="1" stopColor="#ff8a3d" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="tabular text-[24px] font-bold leading-none">{rupees(LOAN.emi)}</div>
            <div className="mt-1 text-[12px] text-white/70">{pack.v.perMonth}</div>
          </div>
        </div>
      </div>
      <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 }} className="text-center">
        <div className="tabular text-[34px] font-bold leading-none text-marigold">×{LOAN.months}</div>
        <div className="text-[13px] text-white/70">{pack.v.months}</div>
      </motion.div>
    </div>
  )
}

export function TotalVisual({ pack }: VProps) {
  const got = LOAN.inHand / LOAN.total
  return (
    <div className="w-full space-y-3">
      <div>
        <div className="mb-1 flex justify-between text-[13px] text-white/75">
          <span>{pack.v.got}</span>
          <span className="tabular font-semibold text-white">{rupees(LOAN.inHand)}</span>
        </div>
        <div className="h-7 rounded-full bg-white/5">
          <motion.div initial={{ width: 0 }} animate={{ width: `${got * 100}%` }} transition={{ duration: 0.9, ease: "easeOut" }} className="h-full rounded-full bg-gradient-to-r from-peacock/90 to-peacock/60" />
        </div>
      </div>
      <div>
        <div className="mb-1 flex justify-between text-[13px] text-white/75">
          <span>{pack.v.payBack}</span>
          <span className="tabular font-semibold text-white">{rupees(LOAN.total)}</span>
        </div>
        <div className="relative h-7 rounded-full bg-white/5">
          <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.1, ease: "easeOut", delay: 0.3 }} className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-marigold/90 to-saffron/80">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="absolute inset-y-0 right-0 bg-[repeating-linear-gradient(135deg,#ff5aa5_0_6px,#ff7cb9_6px_12px)]"
              style={{ width: `${(1 - got) * 100}%` }}
            />
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }} className="mt-1.5 text-right text-[14px] font-bold text-rani">
          +{rupees(COST)} {pack.v.extra}
        </motion.div>
      </div>
    </div>
  )
}

export function LateFeeVisual({ pack, n, reveal = true }: VProps) {
  const count = n ?? 1
  return (
    <div className="flex w-full flex-col items-center">
      <div className="flex items-end justify-center gap-3">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="relative flex flex-col items-center">
            {reveal ? (
              <motion.div
                initial={{ y: -36, opacity: 0, rotate: -20 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.25 + i * 0.35 }}
                className="mb-1 grid size-12 place-items-center rounded-full bg-gradient-to-b from-amber to-saffron text-[12px] font-extrabold text-ink shadow-[0_6px_18px_-6px_rgba(255,170,60,.8)]"
              >
                +{LOAN.lateFee}
              </motion.div>
            ) : (
              <div className="mb-1 grid size-12 place-items-center rounded-full border-2 border-dashed border-white/25 text-lg font-bold text-white/50">₹?</div>
            )}
            <div className="grid size-14 place-items-center rounded-2xl bg-rani/15 ring-1 ring-rani/40">
              <CalendarX2 className="size-7 text-rani" />
            </div>
          </div>
        ))}
      </div>
      {reveal ? <div className="mt-2 text-center text-[13px] text-white/75">{n ? `${count} × ${rupees(LOAN.lateFee)}` : pack.v.perLate}</div> : null}
      {reveal && n ? (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + count * 0.35 }} className="tabular text-[26px] font-bold text-amber">
          = {rupees(LOAN.lateFee * count)}
        </motion.div>
      ) : null}
    </div>
  )
}

export function EarlyPayoffVisual({ pack, month, reveal = true }: VProps) {
  return (
    <div className="w-full">
      <div className="relative pt-8">
        {month ? (
          <motion.div
            initial={{ left: "0%" }}
            animate={{ left: `${((month - 0.5) / 12) * 100}%` }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[12px] font-bold text-ink"
          >
            {month} {pack.v.months}
            <span className="absolute left-1/2 top-full h-2 w-0.5 -translate-x-1/2 bg-white" />
          </motion.div>
        ) : null}
        <div className="grid grid-cols-12 gap-1">
          {Array.from({ length: 12 }, (_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "h-9 rounded-md text-center text-[10px] leading-9 text-white/80",
                !reveal ? "bg-white/10" : i < 6 ? "bg-gradient-to-b from-amber/80 to-saffron/70 text-ink" : "bg-gradient-to-b from-leaf/80 to-peacock/60 text-ink",
              )}
            >
              {i + 1}
            </motion.div>
          ))}
        </div>
      </div>
      {reveal ? (
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-[12px] leading-tight">
          <div className="rounded-xl bg-amber/12 p-2 ring-1 ring-amber/30">
            <div className="text-white/70">{pack.v.before}</div>
            <div className="font-bold text-amber">{pack.v.charge}</div>
          </div>
          <div className="rounded-xl bg-leaf/12 p-2 ring-1 ring-leaf/30">
            <div className="text-white/70">{pack.v.after}</div>
            <div className="font-bold text-leaf">{pack.v.noCharge}</div>
          </div>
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

export const FACT_TONE: Record<FactId, { icon: typeof HandCoins; text: string; bg: string; hex: string }> = {
  inHand: { icon: HandCoins, text: "text-peacock", bg: "bg-peacock/20", hex: "#2ad3c6" },
  monthly: { icon: CalendarClock, text: "text-marigold", bg: "bg-marigold/20", hex: "#ffb547" },
  total: { icon: Coins, text: "text-rani", bg: "bg-rani/20", hex: "#ff5aa5" },
  lateFee: { icon: CalendarX2, text: "text-amber", bg: "bg-amber/20", hex: "#ffc95c" },
  earlyPayoff: { icon: FastForward, text: "text-leaf", bg: "bg-leaf/20", hex: "#46e5a2" },
}
