/*
  What the lender sees: per fact, did she understand, how many tries, her exact words,
  how she answered (voice / picture / typed) and how long she took. Unusually fast,
  perfect answers across a branch are the tell-tale of coaching, and they're visible here.
*/
import { CheckCircle2, CircleDashed, LifeBuoy, Play, ShieldCheck } from "lucide-react"
import { useFlow, clipKey } from "@/app/flow"
import { FACTS, LOAN } from "@/lib/kfs"
import { PACKS } from "@/lib/i18n"
import { sealCode } from "@/lib/record"
import { cn, rupees } from "@/lib/utils"
import { FACT_TONE } from "./visuals"

const EN_TITLE: Record<string, string> = {
  inHand: "Money in hand",
  monthly: "Monthly instalment",
  total: "Total repayment",
  lateFee: "Late fee",
  earlyPayoff: "Early payoff",
}

export function OfficerSummary({ dense = false, className }: { dense?: boolean; className?: string }) {
  const s = useFlow()
  const passed = FACTS.filter((f) => s.facts[f].status === "passed").length
  const elapsed = Math.max(0, Math.round((Date.now() - s.started) / 1000))
  return (
    <div className={cn("font-sans", className)}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Officer record</div>
          <div className="mt-0.5 text-[15px] font-semibold">
            {LOAN.borrower.name} · {LOAN.id}
          </div>
          <div className="text-[12px] text-white/55">
            {PACKS[s.lang].native} · {s.phase === "officer" ? "not started" : `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`}
          </div>
        </div>
        <div className="text-right">
          <div className="tabular text-[28px] font-bold leading-none">
            {passed}
            <span className="text-white/40">/5</span>
          </div>
          <div className="text-[11px] text-white/55">understood</div>
        </div>
      </div>

      <div className={cn("mt-3 space-y-1.5", dense && "space-y-1")}>
        {FACTS.map((f) => {
          const r = s.facts[f]
          const Icon = FACT_TONE[f].icon
          const last = r.attempts[r.attempts.length - 1]
          const clipIdx = r.attempts.length - 1
          const clip = s.clips[clipKey(f, clipIdx)]
          return (
            <div key={f} className="flex items-center gap-2.5 rounded-2xl bg-white/[0.05] px-3 py-2 ring-1 ring-white/[0.07]">
              <div className={cn("grid size-8 shrink-0 place-items-center rounded-full", FACT_TONE[f].bg)}>
                <Icon className={cn("size-4", FACT_TONE[f].text)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                  {EN_TITLE[f]}
                  {r.tries ? <span className="text-[11px] font-normal text-white/45">· {r.tries} {r.tries === 1 ? "try" : "tries"}</span> : null}
                </div>
                <div className="truncate text-[12px] text-white/60">
                  {last ? (
                    <>
                      <span className="indic">“{last.heard}”</span>
                      {typeof last.value === "number" ? <span className="text-white/40"> → {rupees(last.value)}</span> : null}
                      <span className="text-white/35">
                        {" "}
                        · {last.via} · {(last.ms / 1000).toFixed(1)}s
                      </span>
                    </>
                  ) : (
                    <span className="text-white/35">not asked yet</span>
                  )}
                </div>
              </div>
              {clip ? (
                <button type="button" onClick={() => void new Audio(clip).play()} className="grid size-7 place-items-center rounded-full bg-white/10" aria-label="Play her answer">
                  <Play className="size-3.5 fill-white" />
                </button>
              ) : null}
              {r.status === "passed" ? (
                <CheckCircle2 className="size-5 shrink-0 text-leaf" />
              ) : r.status === "help" ? (
                <LifeBuoy className="size-5 shrink-0 text-amber" />
              ) : (
                <CircleDashed className="size-5 shrink-0 text-white/30" />
              )}
            </div>
          )
        })}
      </div>

      {s.sealHash ? (
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-leaf/10 px-3 py-2 text-[12px] text-leaf ring-1 ring-leaf/25">
          <ShieldCheck className="size-4" />
          <span className="font-mono tracking-wide">{sealCode(s.sealHash)}</span>
          <span className="text-leaf/70">· sealed SHA-256</span>
        </div>
      ) : null}
    </div>
  )
}
