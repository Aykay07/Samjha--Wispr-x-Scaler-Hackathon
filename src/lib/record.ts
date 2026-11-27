/*
  The "Samjha" record: what she was told, what she said back, and when. It is sealed with
  SHA-256 so any later edit shows, and it travels to her phone inside a QR link: no server,
  no account, nothing to break in a village with one bar of signal.
*/
import { FACTS, LOAN, type FactId } from "./kfs"
import type { Lang } from "./numbers"

export type Via = "voice" | "picture" | "typed"

export type Attempt = {
  q: string // question id
  heard: string // what the recogniser wrote, verbatim
  value: number | boolean | null
  ok: boolean
  via: Via
  at: number // ms since session start
  ms: number // how long she took to answer
}

export type FactRecord = { fact: FactId; status: "pending" | "passed" | "help"; tries: number; attempts: Attempt[] }

export type SealedRecord = {
  v: 1
  loan: string
  lender: string
  borrower: string
  lang: Lang
  started: number // epoch ms
  sealed: number
  facts: Array<{ f: FactId; ok: 0 | 1; n: number; heard: string; val: number | boolean | null; via: Via }>
}

function hex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export async function sha256(text: string) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))
}

/** Canonical JSON (fixed key order) so the same record always hashes the same way. */
export function canonical(r: SealedRecord) {
  return JSON.stringify([r.v, r.loan, r.lender, r.borrower, r.lang, r.started, r.sealed, r.facts.map((f) => [f.f, f.ok, f.n, f.heard, f.val, f.via])])
}

export const sealCode = (hash: string) => "SMJ-" + hash.slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, "$1-")

export function buildRecord(lang: Lang, started: number, facts: Record<FactId, FactRecord>): SealedRecord {
  return {
    v: 1,
    loan: LOAN.id,
    lender: LOAN.lender,
    borrower: LOAN.borrower.name,
    lang,
    started,
    sealed: Date.now(),
    facts: FACTS.map((f) => {
      const rec = facts[f]
      const last = [...rec.attempts].reverse().find((a) => a.ok) ?? rec.attempts[rec.attempts.length - 1]
      return { f, ok: rec.status === "passed" ? 1 : 0, n: rec.tries, heard: last?.heard ?? "", val: last?.value ?? null, via: last?.via ?? "voice" }
    }),
  }
}

// ---- the link inside the QR code ----

const b64url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
const unb64url = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))))

export function encodeCopy(r: SealedRecord, hash: string) {
  return b64url(JSON.stringify({ r, h: hash }))
}

export function decodeCopy(data: string): { r: SealedRecord; h: string } | null {
  try {
    const o = JSON.parse(unb64url(data))
    return o && o.r && o.h ? o : null
  } catch {
    return null
  }
}

export async function verify(r: SealedRecord, hash: string) {
  return (await sha256(canonical(r))) === hash
}

export function copyUrl(data: string) {
  const base = location.href.split("#")[0]
  return `${base}#/copy?d=${data}`
}
