/*
  Samjha's face: one fur creature from the critter family, alive enough to trust.
  It talks (bounce + squash), listens (leans in, eyes widen, fur ruffles with her voice),
  cheers (a hop and a spin) and stays gentle when an answer is wrong (a slow head tilt,
  never a red cross). No WebGL → a CSS twin with the same moods.
*/
import * as React from "react"
import * as THREE from "three"
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js"
import { bodyGeometry, darker, EYE_LINE, EYES, FUR_FRAG, FUR_VERT, hash, strandCard, type CritterEyes, type CritterShape } from "@/components/ui/fuzzy-critter-core"
import { webglOK } from "@/lib/device"
import { cn } from "@/lib/utils"

export type Mood = "idle" | "talk" | "listen" | "happy" | "gentle" | "celebrate"

type Props = {
  mood: Mood
  level?: number
  shape?: CritterShape
  colors?: [string, string]
  eyes?: CritterEyes
  lite?: boolean
  strands?: number
  className?: string
}

export function FuzzyBuddy({ mood, level = 0, shape = "cloud", colors = ["#f0961a", "#ffe2a6"], eyes = "pills", lite = false, strands, className }: Props) {
  const host = React.useRef<HTMLDivElement>(null)
  const live = React.useRef({ mood, level })
  live.current.mood = mood
  live.current.level = level
  const [fallback, setFallback] = React.useState(false)
  const [c0, c1] = colors

  React.useEffect(() => {
    const el = host.current
    if (!el) return
    if (!webglOK()) {
      setFallback(true)
      return
    }
    let gl: THREE.WebGLRenderer
    try {
      gl = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: "high-performance" })
    } catch {
      setFallback(true)
      return
    }
    gl.setPixelRatio(Math.min(lite ? 1.25 : 2, window.devicePixelRatio || 1))
    gl.setClearColor(0x000000, 0)
    gl.domElement.style.cssText = "width:100%;height:100%;display:block"
    el.appendChild(gl.domElement)

    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50)
    cam.position.set(0, 0.1, 4.4)
    cam.lookAt(0, 0.05, 0)

    // ---- the creature ----
    const geo = bodyGeometry(shape)
    geo.computeBoundingBox()
    const front = geo.boundingBox ? geo.boundingBox.max.z : 0.3
    const core = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c0) }))
    const [er, el2, tilt, gap] = EYES[eyes]
    const eyeY = EYE_LINE[shape]
    const clear = er + el2 / 2 + 0.09
    const N = strands ?? (lite ? 4200 : 9500)

    const sampler = new MeshSurfaceSampler(core).build()
    const roots = new Float32Array(N * 3),
      nrms = new Float32Array(N * 3),
      hair = new Float32Array(N * 4)
    const p = new THREE.Vector3(),
      n = new THREE.Vector3()
    for (let s = 0; s < N; s++) {
      const seed = s * 7.13 + 11
      sampler.sample(p, n)
      n.normalize()
      let len = 0.16 * (0.86 + hash(seed + 3.1) * 0.28)
      if (n.z > 0.4 && p.z > front - 0.2) {
        const d = Math.min(Math.hypot(p.x - gap, p.y - eyeY), Math.hypot(p.x + gap, p.y - eyeY))
        if (d < clear) len *= 0.08 + 0.92 * (d / clear) ** 2
      }
      const bend = n.z > 0.55 ? (0.42 + hash(seed + 7.9) * 0.36) * Math.min(1, len / 0.12) : (hash(seed + 7.9) - 0.5) * 0.38
      roots.set([p.x, p.y, p.z], s * 3)
      nrms.set([n.x, n.y, n.z], s * 3)
      hair.set([hash(seed + 5.3) * Math.PI * 2, len, bend, hash(seed + 9.2)], s * 4)
    }
    const card = strandCard()
    const fg = new THREE.InstancedBufferGeometry()
    fg.setAttribute("position", new THREE.Float32BufferAttribute(card.pos, 3))
    fg.setIndex(card.idx)
    fg.setAttribute("aRoot", new THREE.InstancedBufferAttribute(roots, 3))
    fg.setAttribute("aNrm", new THREE.InstancedBufferAttribute(nrms, 3))
    fg.setAttribute("aHair", new THREE.InstancedBufferAttribute(hair, 4))
    fg.instanceCount = N
    const clock = { value: 0 }
    const u = { uJolt: { value: 0 }, uStroke: { value: 0 }, uHand: { value: new THREE.Vector3(9, 9, 9) } }
    const disp = (c: THREE.Color) => c.clone().convertLinearToSRGB()
    const fur = new THREE.Mesh(
      fg,
      new THREE.ShaderMaterial({
        vertexShader: FUR_VERT,
        fragmentShader: FUR_FRAG,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: clock,
          uWind: { value: 0.7 },
          uSun: { value: new THREE.Vector3(0.4, 1, 0.8) },
          uRoot: { value: disp(darker(c0, 0.22)) },
          uMid: { value: disp(new THREE.Color(c0)) },
          uTip: { value: disp(new THREE.Color(c1)) },
          ...u,
        },
      }),
    )
    fur.frustumCulled = false

    const white = new THREE.MeshBasicMaterial({ color: 0xffffff })
    const face = new THREE.Group()
    face.position.set(0, eyeY, front + 0.13)
    const pill = new THREE.CapsuleGeometry(er, el2, 6, 16)
    const lids: THREE.Group[] = []
    const pupils: THREE.Mesh[] = []
    for (const side of [-1, 1]) {
      const lid = new THREE.Group()
      lid.position.x = side * gap
      const m = new THREE.Mesh(pill, white)
      m.rotation.z = -tilt
      m.scale.z = 0.45
      lid.add(m)
      face.add(lid)
      lids.push(lid)
      pupils.push(m)
    }
    const inner = new THREE.Group()
    inner.add(core, fur, face)
    const yaw = -0.12
    inner.rotation.set(0.16, yaw, 0)
    const outer = new THREE.Group()
    outer.add(inner)
    scene.add(outer)

    // soft contact shadow
    const blob = (() => {
      const c = document.createElement("canvas")
      c.width = c.height = 64
      const x = c.getContext("2d")
      if (x) {
        const g = x.createRadialGradient(32, 32, 2, 32, 32, 32)
        g.addColorStop(0, "rgba(0,0,0,0.55)")
        g.addColorStop(0.55, "rgba(0,0,0,0.18)")
        g.addColorStop(1, "rgba(0,0,0,0)")
        x.fillStyle = g
        x.fillRect(0, 0, 64, 64)
      }
      return new THREE.CanvasTexture(c)
    })()
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }))
    shadow.position.set(0, -0.86, -0.4)
    shadow.rotation.x = -0.25
    scene.add(shadow)

    // ---- sizing ----
    const fit = () => {
      const w = Math.max(1, el.clientWidth),
        h = Math.max(1, el.clientHeight)
      gl.setSize(w, h, false)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)

    // ---- gaze follows the pointer / finger ----
    let gx = 0,
      gy = 0,
      tgx = 0,
      tgy = 0
    const look = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2,
        cy = r.top + r.height / 2
      tgx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(200, r.width * 1.6)))
      tgy = Math.max(-1, Math.min(1, -(e.clientY - cy) / Math.max(200, r.height * 1.6)))
    }
    window.addEventListener("pointermove", look, { passive: true })

    // ---- motion state ----
    let time = 0,
      last = performance.now(),
      raf = 0,
      visible = true
    let hopT = -1,
      hopSpin = 0,
      jolt = 0,
      lastMood: Mood = live.current.mood,
      nextCheer = 0
    let blinkAt = 1.5,
      blink = -1
    let talk = 0,
      lean = 0,
      tiltZ = 0,
      eyeScale = 1
    const hop = (spin: number) => {
      hopT = 0
      hopSpin = spin
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      clock.value = time
      const m = live.current.mood,
        lv = live.current.level
      if (m !== lastMood) {
        if (m === "happy") hop(Math.PI * 2)
        if (m === "celebrate") {
          hop(Math.PI * 2)
          nextCheer = time + 1.4
        }
        lastMood = m
      }
      if (m === "celebrate" && time > nextCheer && hopT < 0) {
        hop(Math.random() < 0.5 ? Math.PI * 2 : 0)
        nextCheer = time + 1.3 + Math.random() * 0.8
      }

      // hop arc with anticipation, stretch and squash
      let y = 0,
        sq = 0,
        spin = 0
      if (hopT >= 0) {
        hopT += dt
        const k = hopT / 0.78
        if (k >= 1) {
          hopT = -1
          jolt = Math.max(jolt, 0.9)
        } else {
          const air = k < 0.12 ? 0 : (k - 0.12) / 0.88
          y = Math.sin(air * Math.PI) * 0.5
          sq = k < 0.12 ? -0.14 * Math.sin((k / 0.12) * Math.PI) : 0.09 * Math.sin(air * Math.PI)
          const e = air < 0.5 ? 2 * air * air : 1 - Math.pow(-2 * air + 2, 2) / 2
          spin = e * hopSpin
        }
      }
      const ease = (a: number, b: number, s: number) => a + (b - a) * Math.min(1, dt * s)
      talk = ease(talk, m === "talk" ? 1 : 0, 6)
      lean = ease(lean, m === "listen" ? 0.18 : 0, 5)
      eyeScale = ease(eyeScale, m === "listen" ? 1.22 : m === "gentle" ? 0.85 : 1, 8)
      tiltZ = ease(tiltZ, m === "gentle" ? Math.sin(time * 1.5) * 0.14 : 0, 3)
      y += Math.abs(Math.sin(time * 8.2)) * 0.05 * talk
      sq += Math.sin(time * 16.4) * 0.03 * talk
      if (m === "listen") jolt = Math.max(jolt, lv * 0.7)
      jolt *= Math.pow(0.04, dt)
      u.uJolt.value = jolt + talk * 0.06
      const breath = 1 + Math.sin(time * 2.1) * 0.016 + (m === "listen" ? lv * 0.05 : 0)

      // blink every few seconds
      if (blink < 0 && time > blinkAt) blink = 0
      let lid = 1
      if (blink >= 0) {
        blink += dt / 0.14
        lid = 1 - Math.sin(Math.min(1, blink) * Math.PI) * 0.92
        if (blink >= 1) {
          blink = -1
          blinkAt = time + 2 + Math.random() * 3.5
        }
      }
      lids.forEach((g) => g.scale.set(eyeScale, lid * eyeScale, 1))

      gx += (tgx - gx) * Math.min(1, dt * 5)
      gy += ((m === "gentle" ? -0.6 : tgy) - gy) * Math.min(1, dt * 5)
      const range = 0.032
      pupils.forEach((pm) => {
        pm.position.x += (gx * range - pm.position.x) * Math.min(1, dt * 12)
        pm.position.y += (gy * range - pm.position.y) * Math.min(1, dt * 12)
      })

      outer.position.set(0, -0.2 + y, 0)
      outer.rotation.z = tiltZ
      outer.scale.set((2 - breath) * (1 - sq * 0.55), breath * (1 + sq), 1)
      inner.rotation.x = 0.16 + lean - gy * 0.14
      inner.rotation.y = yaw + spin + gx * 0.3 + Math.sin(time * 0.6) * 0.06
      const lift = Math.max(0, y)
      shadow.scale.set(1.5 * (1 - lift * 0.6), 0.42 * (1 - lift * 0.5), 1)
      ;(shadow.material as THREE.MeshBasicMaterial).opacity = 0.85 - lift * 0.9

      gl.render(scene, cam)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf && visible) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden
      kick()
    })
    io.observe(el)
    const onVis = () => {
      visible = !document.hidden
      kick()
    }
    document.addEventListener("visibilitychange", onVis)
    kick()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("pointermove", look)
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        mesh.geometry?.dispose()
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
        else mat?.dispose()
      })
      blob.dispose()
      gl.dispose()
      gl.forceContextLoss()
      gl.domElement.remove()
    }
  }, [shape, c0, c1, eyes, lite, strands])

  return (
    <div ref={host} className={cn("relative", className)} aria-hidden="true">
      {fallback ? <CssBuddy mood={mood} colors={colors} /> : null}
    </div>
  )
}

/** The same creature for phones without WebGL: a soft gradient body with two blinking eye pills. */
function CssBuddy({ mood, colors }: { mood: Mood; colors: [string, string] }) {
  const anim =
    mood === "talk" ? "animate-bounce" : mood === "happy" || mood === "celebrate" ? "animate-[bounce_0.7s_ease-in-out_3]" : mood === "gentle" ? "rotate-6" : ""
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div
        className={cn("relative aspect-square w-[58%] rounded-full transition-transform duration-500", anim)}
        style={{
          background: `radial-gradient(circle at 35% 30%, ${colors[1]}, ${colors[0]} 62%, #a85a00)`,
          boxShadow: `0 0 0 10px ${colors[0]}33, 0 24px 40px -18px rgba(0,0,0,.7)`,
          transform: mood === "listen" ? "scale(1.06)" : undefined,
        }}
      >
        <div className="absolute left-[34%] top-[40%] h-[18%] w-[9%] rounded-full bg-white" />
        <div className="absolute right-[34%] top-[40%] h-[18%] w-[9%] rounded-full bg-white" />
      </div>
    </div>
  )
}
