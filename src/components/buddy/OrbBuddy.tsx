/*
  Samjha's face: the orb avatar in the palette's rosy brown, alive enough to trust.
  It bobs while it talks, leans in and swells with her voice while it listens (eyes wide),
  hops with happy squinting eyes for a right answer, sways gently for a wrong one, and
  celebrates at the seal. Its eyes follow the finger. No WebGL, no 3D library: it's a
  gradient, two eyes and spring animations, so it runs on any phone.
*/
import * as React from "react"
import { motion, type TargetAndTransition } from "motion/react"
import Avatar, { type AvatarColor } from "@/components/ui/components-primitives-avatar"
import { cn } from "@/lib/utils"

export type Mood = "idle" | "talk" | "listen" | "happy" | "gentle" | "celebrate"

const EYES: Record<Mood, number> = { idle: 1, talk: 1, listen: 1.28, happy: 0.42, gentle: 0.62, celebrate: 0.42 }

function motionFor(mood: Mood, px: number, level: number): TargetAndTransition {
  switch (mood) {
    case "talk":
      return { y: [0, -px * 0.06, 0], scaleX: [1, 0.98, 1.02, 1], scaleY: [1, 1.04, 0.97, 1], rotate: 0, transition: { duration: 0.42, repeat: Infinity, ease: "easeInOut" } }
    case "listen":
      return { y: 0, rotate: -3, scaleX: 1.03 + level * 0.12, scaleY: 1.03 + level * 0.14, transition: { type: "spring", stiffness: 320, damping: 18 } }
    case "happy":
      return {
        y: [0, -px * 0.34, 0, -px * 0.08, 0],
        scaleX: [1, 0.9, 1.15, 0.97, 1],
        scaleY: [1, 1.14, 0.84, 1.05, 1],
        rotate: 0,
        transition: { duration: 0.95, ease: "easeOut" },
      }
    case "gentle":
      return { y: px * 0.02, rotate: [-6, 6, -6], scaleX: 1, scaleY: 1, transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" } }
    case "celebrate":
      return {
        y: [0, -px * 0.3, 0, 0],
        scaleX: [1, 0.92, 1.12, 1],
        scaleY: [1, 1.12, 0.86, 1],
        rotate: [0, -7, 7, 0],
        transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.35, ease: "easeOut" },
      }
    default:
      return { y: [0, -px * 0.035, 0], rotate: 0, scaleX: 1, scaleY: 1, transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } }
  }
}

export function OrbBuddy({ mood, level = 0, color = "rose", className }: { mood: Mood; level?: number; color?: AvatarColor; className?: string }) {
  const host = React.useRef<HTMLDivElement>(null)
  const [px, setPx] = React.useState(0)
  const [look, setLook] = React.useState({ x: 0, y: 0 })

  // the orb fills about 60% of whatever height the app gives it
  React.useEffect(() => {
    const el = host.current
    if (!el) return
    const fit = () => setPx(Math.round(Math.max(0, Math.min(el.clientHeight * 0.6, el.clientWidth * 0.45, 168))))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // eyes follow the finger or the pointer, a little
  React.useEffect(() => {
    let raf = 0
    let next: { x: number; y: number } | null = null
    const onMove = (e: PointerEvent) => {
      const el = host.current
      if (!el || px === 0) return
      const r = el.getBoundingClientRect()
      const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / Math.max(220, r.width)))
      const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / Math.max(220, r.height)))
      next = { x: dx * px * 0.06, y: dy * px * 0.045 }
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0
          if (next) setLook(next)
        })
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(raf)
    }
  }, [px])

  const listening = mood === "listen"
  const gaze = mood === "gentle" ? { x: 0, y: px * 0.05 } : look

  return (
    <div ref={host} className={cn("relative grid place-items-center", className)} aria-hidden="true">
      {px > 0 ? (
        <div className="relative" style={{ width: px, height: px }}>
          {/* a soft halo that breathes with her voice */}
          <motion.span
            className="absolute rounded-full bg-rose/30"
            style={{ inset: -px * 0.14 }}
            animate={{ opacity: listening ? 0.55 + level * 0.45 : 0, scale: listening ? 1 + level * 0.35 : 0.85 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          />
          {/* contact shadow */}
          <span
            className="absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-forest/15 blur-[3px]"
            style={{ bottom: -px * 0.12, width: px * 0.62, height: px * 0.1 }}
          />
          <motion.div className="relative" style={{ originY: 1 }} animate={motionFor(mood, px, level)}>
            <Avatar color={color} px={px} eyeScale={EYES[mood]} look={gaze} />
          </motion.div>
        </div>
      ) : null}
    </div>
  )
}
