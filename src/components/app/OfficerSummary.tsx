/*
  What the lender sees: per fact, did she understand, how many tries, her exact words,
  how she answered (voice / picture / typed) and how long she took. Unusually fast,
  perfect answers across a branch are the tell-tale of coaching, and they're visible here.
*/
import { Check, CircleDashed, LifeBuoy, Play } from "lucide-react"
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

export function OfficerSummary({ className }: { className?: string }) {
  const s = useFlow()
  const passed = FACTS.filter((f) => s.facts[f].status === "passed").length
  const elapsed = Math.max(0, Math.round((Date.now() - s.started) / 1000))
  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="mono text-[10px] text-forest/55">Officer record</div>
          <div className="mt-1 text-[15px] font-semibold">{LOAN.borrower.name}</div>
          <div className="text-[12px] text-forest/55">
            {LOAN.id} · {PACKS[s.lang].native} · {s.phase === "officer" ? "not started" : `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`}
          </div>
        </div>
        <div className="text-right">
          <div className="display tabular text-[30px] font-semibold leading-none">
            {passed}
            <span className="text-forest/35">/5</span>
          </div>
          <div className="text-[11px] text-forest/55">understood</div>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        {FACTS.map((f) => {
          const r = s.facts[f]
          const last = r.attempts[r.attempts.length - 1]
          const clip = s.clips[clipKey(f, r.attempts.length - 1)]
          return (
            <div key={f} className="clay-well flex items-center gap-3 rounded-2xl px-3 py-2.5">
              <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: FACT_TONE[f].bg === "#fbf9e8" ? "#c9c7a6" : FACT_TONE[f].bg }} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold">
                  {EN_TITLE[f]}
                  {r.tries ? <span className="font-normal text-forest/45"> · {r.tries} {r.tries === 1 ? "try" : "tries"}</span> : null}
                </div>
                <div className="truncate text-[12px] text-forest/60">
                  {last ? (
                    <>
                      “{last.heard}”{typeof last.value === "number" ? <span className="text-forest/45"> → {rupees(last.value)}</span> : null}
                      <span className="text-forest/40">
                        {" "}
                        · {last.via} · {(last.ms / 1000).toFixed(1)}s
                      </span>
                    </>
                  ) : (
                    <span className="text-forest/35">not asked yet</span>
                  )}
                </div>
              </div>
              {clip ? (
                <button type="button" onClick={() => void new Audio(clip).play()} className="grid size-7 place-items-center rounded-full border border-line" aria-label="Play her answer">
                  <Play className="size-3 fill-forest" />
                </button>
              ) : null}
              {r.status === "passed" ? (
                <span className="clay-tone grid size-6 shrink-0 place-items-center rounded-full bg-moss" style={{ "--clay": "#839958" } as React.CSSProperties}>
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              ) : r.status === "help" ? (
                <LifeBuoy className="size-5 shrink-0 text-rose" />
              ) : (
                <CircleDashed className={cn("size-5 shrink-0 text-forest/25")} />
              )}
            </div>
          )
        })}
      </div>

      {s.sealHash ? (
        <div className="clay-tone mt-3 flex items-center justify-between rounded-2xl bg-forest px-3 py-2.5 text-[11px] text-cream">
          <span className="mono">{sealCode(s.sealHash)}</span>
          <span className="opacity-70">SHA-256 sealed</span>
        </div>
      ) : null}
    </div>
  )
}
