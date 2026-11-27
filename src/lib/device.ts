/*
  Budget Android phones are the real target device. "Lite" mode thins the fur and lowers the
  render resolution so the experience stays smooth; it's chosen automatically and can be
  forced with ?lite=1 (or turned off with ?lite=0).
*/
type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }

export function prefersLite(): boolean {
  const q = new URLSearchParams(location.hash.split("?")[1] ?? location.search)
  if (q.get("lite") === "1") return true
  if (q.get("lite") === "0") return false
  const n = navigator as Nav
  const lowMem = typeof n.deviceMemory === "number" && n.deviceMemory <= 3
  const fewCores = typeof n.hardwareConcurrency === "number" && n.hardwareConcurrency <= 4
  return Boolean(lowMem || (fewCores && isAndroid()) || n.connection?.saveData)
}

export const isAndroid = () => /Android/i.test(navigator.userAgent)
export const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent)
export const isTouch = () => matchMedia("(pointer: coarse)").matches

export function webglOK(): boolean {
  try {
    const c = document.createElement("canvas")
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}
