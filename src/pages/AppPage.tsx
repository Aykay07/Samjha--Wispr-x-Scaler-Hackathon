import * as React from "react"
import { Link, useSearchParams } from "react-router-dom"
import { BatteryFull, Chrome, Mic, Signal, Wifi } from "lucide-react"
import { SamjhaApp } from "@/components/app/SamjhaApp"
import { OfficerSummary } from "@/components/app/OfficerSummary"
import { Aurora, Logo } from "@/components/app/parts"
import { prefersLite } from "@/lib/device"
import { cn } from "@/lib/utils"

function useIsPhone() {
  const q = "(max-width: 640px)"
  const [m, setM] = React.useState(() => matchMedia(q).matches)
  React.useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return m
}

const FRAME_W = 410
const FRAME_H = 868

export function PhoneFrame({ children, maxScale = 1, reserve = 40 }: { children: React.ReactNode; maxScale?: number; reserve?: number }) {
  const [scale, setScale] = React.useState(1)
  React.useEffect(() => {
    const fit = () => setScale(Math.min(maxScale, (window.innerHeight - reserve) / FRAME_H, (window.innerWidth - 24) / FRAME_W))
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [maxScale, reserve])
  const [time, setTime] = React.useState(() => new Date())
  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 30000)
    return () => clearInterval(t)
  }, [])
  return (
    <div style={{ width: FRAME_W * scale, height: FRAME_H * scale }} className="relative shrink-0">
      <div
        style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})`, transformOrigin: "top left" }}
        className="absolute left-0 top-0 rounded-[62px] bg-gradient-to-b from-[#26243a] to-[#0d0c16] p-[11px] shadow-[0_0_0_1.5px_rgba(255,255,255,.14),0_0_0_9px_rgba(0,0,0,.35),0_80px_140px_-50px_rgba(0,0,0,.95)]"
      >
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[52px] bg-ink">
          <div className="relative z-30 flex h-[46px] shrink-0 items-center justify-between px-8 pt-1 text-[14px] font-semibold">
            <span className="tabular">{time.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: false })}</span>
            <span className="flex items-center gap-1.5 text-white/90">
              <Signal className="size-4" />
              <Wifi className="size-4" />
              <BatteryFull className="size-5" />
            </span>
          </div>
          <div className="absolute left-1/2 top-[11px] z-40 h-[30px] w-[118px] -translate-x-1/2 rounded-full bg-black" />
          <div className="relative min-h-0 flex-1">{children}</div>
          <div className="pointer-events-none absolute bottom-2 left-1/2 z-40 h-[5px] w-[130px] -translate-x-1/2 rounded-full bg-white/70" />
        </div>
      </div>
    </div>
  )
}

export default function AppPage() {
  const [params] = useSearchParams()
  const embed = params.get("embed") === "1"
  const lite = React.useMemo(prefersLite, [])
  const phone = useIsPhone()

  if (embed || phone) {
    return (
      <div className="fixed inset-0 bg-ink" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
        <SamjhaApp lite={lite} />
      </div>
    )
  }

  return (
    <div className={cn("relative min-h-svh overflow-hidden text-white", lite && "lite")}>
      <Aurora className="fixed inset-0" />
      <header className="relative z-20 mx-auto flex max-w-[1320px] items-center justify-between px-6 pt-5">
        <Link to="/">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2 text-[13px] font-semibold">
          <Link to="/" className="rounded-full px-3 py-2 text-white/70 hover:text-white">
            Website
          </Link>
          <a href="https://github.com/anushka11p/Samjha--Wispr-x-Scaler-Hackathon" target="_blank" rel="noreferrer" className="glass rounded-full px-4 py-2">
            GitHub
          </a>
        </nav>
      </header>
      <main className="relative z-10 mx-auto flex max-w-[1320px] items-center justify-center gap-10 px-6 pb-6 pt-2">
        <aside className="hidden w-[300px] shrink-0 xl:block">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-marigold">Live prototype</div>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-tight">
            The borrower's phone,
            <br />
            <span className="serif text-[38px] italic text-white/90">running for real.</span>
          </h1>
          <ol className="mt-6 space-y-3 text-[14px] text-white/75">
            {[
              "Pick her language and hand the phone over.",
              "Samjha explains five facts from her Key Facts Statement, out loud.",
              "Hold the mic and answer in your own words: “ढाई सौ”, “two fifty”, “दोनशे पन्नास”.",
              "Get one wrong on purpose. Watch it re-explain, gently.",
              "All five right: the record is sealed and her copy is a QR.",
            ].map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[12px] font-bold">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          <div className="glass mt-6 flex items-start gap-3 rounded-2xl p-3 text-[12px] text-white/70">
            <Chrome className="mt-0.5 size-4 shrink-0" />
            <span>
              Best in Chrome. Allow the microphone when asked <Mic className="inline size-3.5" />. No keys, no server: speech runs on the browser's own engines.
            </span>
          </div>
        </aside>

        <PhoneFrame reserve={96}>
          <SamjhaApp lite={lite} />
        </PhoneFrame>

        <aside className="hidden w-[350px] shrink-0 lg:block">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-peacock">What the lender sees · live</div>
          <div className="glass-strong mt-3 rounded-[28px] p-5">
            <OfficerSummary />
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-white/55">
            Right or wrong is decided by fixed rules against the RBI Key Facts Statement, never by an AI. A mic that didn't hear her is never counted as her not understanding. The sealed record is SHA-256 hashed; her copy travels inside the QR, no server needed.
          </p>
        </aside>
      </main>
    </div>
  )
}
