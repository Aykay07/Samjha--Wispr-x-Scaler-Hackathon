/*
  Budget Android phones are the real target device. "Lite" mode is chosen automatically on
  low-memory phones (or forced with ?lite=1, turned off with ?lite=0) for anything heavy we
  add later.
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
