/*
  Shared fur-creature geometry and shaders, lifted out of fuzzy-critter-footer so the
  footer's six critters and the app's buddy are the same family of creature.
*/
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js"

export type CritterShape = "cloud" | "flower" | "cube" | "triangle" | "bean" | "puff"
export type CritterEyes = "pills" | "short" | "dashes" | "big"

export type Critter = {
  shape: CritterShape
  /** [root, tip] fur colours */
  colors: [string, string]
  eyes: CritterEyes
  /** Relative size, 0.5–1.8 */
  size?: number
}

export const FUR_VERT =
  "attribute vec3 aRoot;attribute vec3 aNrm;attribute vec4 aHair;" +
  "uniform float uTime,uWind,uJolt,uStroke;uniform vec3 uHand;" +
  "varying float vS;varying float vTint;varying vec3 vN;" +
  "void main(){" +
  "float s=position.y;float s2=s*s;vec3 n=normalize(aNrm);" +
  "vec3 ref=abs(n.y)<0.9?vec3(0.,1.,0.):vec3(1.,0.,0.);" +
  "vec3 u=normalize(cross(n,ref));vec3 v=cross(n,u);" +
  "float cs=cos(aHair.x),sn=sin(aHair.x);vec3 side=u*cs+v*sn;vec3 lean=v*cs-u*sn;" +
  "float len=aHair.y;" +
  "vec3 p=aRoot+side*position.x+n*s*len+lean*aHair.z*s2*len;" +
  "float sway=0.7*sin(uTime*1.1+dot(aRoot,vec3(1.6,1.2,1.4)))+0.3*sin(uTime*1.7+dot(aRoot,vec3(-2.,2.5,.6)));" +
  "vec3 wd=normalize(vec3(1.,0.,.45));wd-=n*dot(wd,n);" +
  "p+=wd*(sway*uWind*s2*len*.55);" +
  "p+=side*(sin(uTime*32.+aHair.w*40.)*uJolt*s2*len*.45);" +
  "vec3 off=aRoot-uHand;float f=uStroke*smoothstep(.42,0.,length(off));" +
  "vec3 tang=off-n*dot(off,n);tang=length(tang)>1e-4?normalize(tang):side;" +
  "p+=tang*(f*s2*len*1.5)-n*(f*s*len*.35);" +
  "vS=s;vTint=aHair.w;vN=normalize(mat3(modelMatrix)*n);" +
  "gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}"

export const FUR_FRAG =
  "uniform vec3 uRoot,uMid,uTip,uSun;varying float vS;varying float vTint;varying vec3 vN;" +
  "void main(){" +
  "vec3 c=mix(uRoot,uMid,smoothstep(0.,.45,vS));c=mix(c,uTip,smoothstep(.5,1.,vS));" +
  "c*=.94+vTint*.12;" +
  "float lit=max(dot(normalize(vN),normalize(uSun)),0.)*.32+.8;" +
  "c*=lit*mix(.86,1.,smoothstep(0.,.5,vS));" +
  "gl_FragColor=vec4(c,1.);}"

/** [radius, length, tilt (rad), half spacing] of the two white eye pills */
export const EYES: Record<CritterEyes, [number, number, number, number]> = {
  pills: [0.055, 0.11, 0, 0.13],
  short: [0.04, 0.06, 0, 0.1],
  dashes: [0.038, 0.13, 1.2, 0.15],
  big: [0.068, 0.11, 0, 0.115],
}
export const EYE_LINE: Record<CritterShape, number> = { cloud: 0.05, flower: 0.05, cube: 0.05, triangle: -0.16, bean: 0.02, puff: -0.03 }

export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Darken toward black by k, in display (sRGB) terms */
export function darker(hex: string, k: number) {
  const s = { r: 0, g: 0, b: 0 }
  new THREE.Color(hex).getRGB(s, THREE.SRGBColorSpace)
  return new THREE.Color().setRGB(s.r * (1 - k), s.g * (1 - k), s.b * (1 - k), THREE.SRGBColorSpace)
}

function smooth(g: THREE.BufferGeometry) {
  g.deleteAttribute("normal")
  g.deleteAttribute("uv")
  const m = mergeVertices(g, 1e-3)
  m.computeVertexNormals()
  g.dispose()
  return m
}

function puffUp(outline: THREE.Shape) {
  const g = new THREE.ExtrudeGeometry(outline, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 6, curveSegments: 24 })
  g.center()
  return smooth(g)
}

function polar(radius: (t: number) => number, sx = 1, sy = 1, steps = 180) {
  const s = new THREE.Shape()
  for (let k = 0; k <= steps; k++) {
    const t = (k / steps) * Math.PI * 2
    const r = radius(t)
    const x = Math.cos(t + Math.PI / 2) * r * sx,
      y = Math.sin(t + Math.PI / 2) * r * sy
    if (k) s.lineTo(x, y)
    else s.moveTo(x, y)
  }
  return s
}

export function bodyGeometry(shape: CritterShape): THREE.BufferGeometry {
  if (shape === "cube") return new RoundedBoxGeometry(1, 1, 1, 8, 0.24)
  if (shape === "cloud") return puffUp(polar((t) => 0.5 + 0.055 * Math.cos(5 * t + 0.6) + 0.03 * Math.cos(3 * t + 1.4)))
  if (shape === "flower") return puffUp(polar((t) => 0.47 + 0.15 * Math.cos(5 * t)))
  if (shape === "puff") {
    const s = new THREE.Shape()
    for (let k = 0; k <= 200; k++) {
      const t = (k / 200) * Math.PI * 2
      const top = Math.min(1, Math.max(0, Math.sin(t) * 1.6))
      const r = 0.46 + 0.08 * Math.cos(6 * t + Math.PI) * top
      const x = Math.cos(t) * r * 1.32,
        y = Math.sin(t) * r * 0.82
      if (k) s.lineTo(x, y)
      else s.moveTo(x, y)
    }
    return puffUp(s)
  }
  if (shape === "bean") {
    const s = new THREE.Shape(),
      half = 0.64,
      rad = 0.36
    s.moveTo(-half + rad, -rad)
    s.lineTo(half - rad, -rad * 0.92)
    s.absarc(half - rad, 0, rad * 0.97, -Math.PI / 2, Math.PI / 2, false)
    s.lineTo(-half + rad, rad)
    s.absarc(-half + rad, 0, rad, Math.PI / 2, (Math.PI * 3) / 2, false)
    return puffUp(s)
  }
  const pts = [
      [0, 0.6],
      [-0.66, -0.46],
      [0.66, -0.46],
    ],
    cut = 0.16,
    s = new THREE.Shape()
  pts.forEach((p, k) => {
    const prev = pts[(k + 2) % 3],
      next = pts[(k + 1) % 3]
    const lp = Math.hypot(prev[0] - p[0], prev[1] - p[1]),
      ln = Math.hypot(next[0] - p[0], next[1] - p[1])
    const a = [p[0] + ((prev[0] - p[0]) * cut) / lp, p[1] + ((prev[1] - p[1]) * cut) / lp]
    const b = [p[0] + ((next[0] - p[0]) * cut) / ln, p[1] + ((next[1] - p[1]) * cut) / ln]
    if (k) s.lineTo(a[0], a[1])
    else s.moveTo(a[0], a[1])
    s.quadraticCurveTo(p[0], p[1], b[0], b[1])
  })
  s.closePath()
  return puffUp(s)
}

/** Half the on-screen width of a body turned by its resting tilt and yaw */
export function halfWidth(geo: THREE.BufferGeometry, tilt: number, yaw: number) {
  const pos = geo.getAttribute("position"),
    v = new THREE.Vector3(),
    turn = new THREE.Euler(tilt, yaw, 0)
  let m = 0
  for (let k = 0; k < pos.count; k++) m = Math.max(m, Math.abs(v.fromBufferAttribute(pos, k).applyEuler(turn).x))
  return m
}

/** One tapered card per strand: 5 segments, root at y=0, tip at y=1 */
export function strandCard() {
  const segs = 5,
    pos: number[] = [],
    idx: number[] = []
  for (let k = 0; k <= segs; k++) {
    const t = k / segs,
      half = 0.019 * Math.pow(1 - t, 0.85) + 0.0008
    pos.push(-half, t, 0, half, t, 0)
  }
  for (let k = 0; k < segs; k++) {
    const a = k * 2
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  return { pos, idx }
}
