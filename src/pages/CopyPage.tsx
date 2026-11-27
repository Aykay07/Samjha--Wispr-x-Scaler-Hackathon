/*
  Her copy. Opened from the QR on her own phone: the five facts in her language, her own
  answers, a play button on everything, and the seal re-checked right here on the device.
*/
import * as React from "react"
import { useSearchParams } from "react-router-dom"
import { motion } from "motion/react"
import { Phone, Play, ShieldAlert, ShieldCheck, Volume2 } from "lucide-react"
import { decodeCopy, sealCode, verify, type SealedRecord } from "@/lib/record"
import { PACKS } from "@/lib/i18n"
import { FACTS, LOAN } from "@/lib/kfs"
import { FACT_TONE, FactVisual } from "@/components/app/visuals"
import { Aurora, Logo } from "@/components/app/parts"
import { say, useVoice } from "@/voice/speech"
import { cn, rupees } from "@/lib/utils"

export default function CopyPage() {
  const [params] = useSearchParams()
  const data = params.get("d") ?? ""
  const parsed = React.useMemo(() => decodeCopy(data), [data])
  const [ok, setOk] = React.useState<boolean | null>(null)
  const v = useVoice()

  React.useEffect(() => {
    if (parsed) void verify(parsed.r, parsed.h).then(setOk)
  }, [parsed])

  if (!parsed) {
    return (
      <div className="relative grid min-h-svh place-items-center p-6 text-center text-white">
        <Aurora className="fixed inset-0" />
        <div className="glass relative rounded-3xl p-6">
          <ShieldAlert className="mx-auto size-10 text-amber" />
          <p className="mt-3 text-[16px]">This copy link is incomplete. Scan the QR code again.</p>
        </div>
      </div>
    )
  }

  const r: SealedRecord = parsed.r
  const pack = PACKS[r.lang]
  const playAll = () => void say([pack.say.copyIntro, ...FACTS.map((f) => pack.facts[f].explain)].join(" "), r.lang)

  return (
    <div className={cn("relative min-h-svh text-white", pack.font !== "latin" && "indic")}>
      <Aurora className="fixed inset-0" />
      <div className="relative mx-auto max-w-md px-5 pb-12 pt-6">
        <div className="flex items-center justify-between">
          <Logo />
          <div className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 font-sans text-[12px] font-semibold ring-1", ok === false ? "bg-rani/15 text-rani ring-rani/30" : "bg-leaf/12 text-leaf ring-leaf/30")}>
            {ok === false ? <ShieldAlert className="size-4" /> : <ShieldCheck className="size-4" />}
            {ok === false ? "Seal mismatch" : pack.ui.verified}
          </div>
        </div>

        <h1 className="mt-6 text-[30px] font-extrabold leading-tight">{pack.ui.yourCopyTitle}</h1>
        <p className="mt-1 font-sans text-[13px] text-white/60">
          {r.borrower} · {r.loan} · {new Date(r.sealed).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </p>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={playAll}
          className="sheen relative mt-5 flex h-16 w-full items-center justify-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-r from-marigold to-saffron text-[20px] font-extrabold text-ink"
        >
          {v.speaking ? <Volume2 className="size-7" /> : <Play className="size-7 fill-ink" />} {pack.ui.listen}
        </motion.button>

        <div className="mt-5 space-y-3">
          {FACTS.map((f, i) => {
            const rec = r.facts.find((x) => x.f === f)
            const tone = FACT_TONE[f]
            const Icon = tone.icon
            return (
              <motion.div key={f} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i }} className="glass rounded-[26px] p-4">
                <div className="flex items-center gap-3">
                  <div className={cn("grid size-10 place-items-center rounded-2xl", tone.bg)}>
                    <Icon className={cn("size-5", tone.text)} />
                  </div>
                  <div className="min-w-0 flex-1 text-[18px] font-bold leading-tight">{pack.facts[f].title}</div>
                  <button type="button" onClick={() => void say(pack.facts[f].explain, r.lang)} className="grid size-10 place-items-center rounded-full bg-white/12" aria-label={pack.ui.listen}>
                    <Play className="size-4 fill-white" />
                  </button>
                </div>
                <div className="mt-3">
                  <FactVisual fact={f} pack={pack} n={f === "lateFee" ? 2 : undefined} compact />
                </div>
                {rec ? (
                  <div className="mt-3 rounded-2xl bg-leaf/10 px-3 py-2 text-[14px] ring-1 ring-leaf/25">
                    <span className="text-white/60">{pack.ui.yourAnswer}: </span>
                    <span className="font-bold text-leaf">“{rec.heard}”</span>
                    {typeof rec.val === "number" ? <span className="text-white/50"> = {rupees(rec.val)}</span> : null}
                  </div>
                ) : null}
              </motion.div>
            )
          })}
        </div>

        <div className="glass mt-5 rounded-3xl p-4 font-sans">
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <Phone className="size-4 text-peacock" /> {pack.ui.help}
          </div>
          <div className="mt-1 text-[13px] text-white/65">
            {LOAN.lender}: {LOAN.grievance}
          </div>
          <div className="mt-1 text-[12px] text-white/45">A fee that isn't in your Key Facts Statement cannot be charged (RBI, Oct 2024).</div>
        </div>
        <div className="mt-4 text-center font-mono text-[11px] tracking-wide text-white/40">{sealCode(parsed.h)}</div>
      </div>
    </div>
  )
}
