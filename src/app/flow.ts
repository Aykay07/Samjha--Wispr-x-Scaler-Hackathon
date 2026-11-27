/*
  The conductor. One borrower session, start to seal:

  officer → handover → intro → explain ×5 → teach-back (ask → confirm → correct | re-explain) ×5
         → sealed            (all five understood, in her own words)
         → handback → officer explains in person → retry only what's left → sealed

  Rules it never breaks:
  - only fixed code decides right or wrong (questions.ts / numbers.ts), never a model
  - a mic that didn't hear her is never counted as her not understanding
  - "I didn't understand" means explain again, not a wrong answer
*/
import { useSyncExternalStore } from "react"
import { FACTS, type FactId } from "@/lib/kfs"
import { PACKS, firstName } from "@/lib/i18n"
import { makeQuestion, isCorrect, type Question } from "@/lib/questions"
import { pickFromAlternatives, type Lang } from "@/lib/numbers"
import { command, saysDontKnow, yesNo } from "@/lib/intent"
import { buildRecord, canonical, sha256, type Attempt, type FactRecord, type SealedRecord, type Via } from "@/lib/record"
import { abortListening, canListen, hush, listen, mic, say, stopListening, voiceIssue, type Heard } from "@/voice/speech"
import { issueFromError, type VoiceIssue } from "@/voice/support"
import { shuffle } from "@/lib/utils"
import { isAndroid } from "@/lib/device"

export type Phase =
  | "officer"
  | "handover"
  | "intro"
  | "explain"
  | "teachIntro"
  | "ask"
  | "confirm"
  | "pictures"
  | "correct"
  | "reexplain"
  | "handback"
  | "sealed"

export type FlowState = {
  phase: Phase
  lang: Lang
  explainIndex: number
  order: FactId[]
  qIndex: number
  q: Question | null
  heardValue: number | null
  heardText: string
  facts: Record<FactId, FactRecord>
  hearFails: number
  retry: boolean
  started: number
  record: SealedRecord | null
  sealHash: string | null
  recordAudio: boolean
  clips: Record<string, string>
  micDenied: boolean
  /** why voice can't work in this browser right now (Brave, http, blocked mic…), or null */
  voiceIssue: VoiceIssue | null
  showKeyboard: boolean
  lastOk: boolean | null
}

const freshFacts = (): Record<FactId, FactRecord> =>
  Object.fromEntries(FACTS.map((f) => [f, { fact: f, status: "pending", tries: 0, attempts: [] }])) as unknown as Record<FactId, FactRecord>

const initial = (lang: Lang = "hi", recordAudio = !isAndroid()): FlowState => ({
  phase: "officer",
  lang,
  explainIndex: 0,
  order: [...FACTS],
  qIndex: 0,
  q: null,
  heardValue: null,
  heardText: "",
  facts: freshFacts(),
  hearFails: 0,
  retry: false,
  started: Date.now(),
  record: null,
  sealHash: null,
  recordAudio,
  clips: {},
  micDenied: false,
  voiceIssue: voiceIssue(),
  showKeyboard: !canListen(),
  lastOk: null,
})

export const clipKey = (fact: FactId, attempt: number) => `${fact}:${attempt}`

class Flow {
  private s: FlowState = initial()
  private subs = new Set<() => void>()
  private scene = 0
  private askedAt = 0
  private downAt = 0
  private listening = false
  private pointerHeld = false
  private micSeq = 0
  private tapTimer = 0
  private pending: { via: Via; clip: string | null } = { via: "voice", clip: null }
  private roundStart: Partial<Record<FactId, number>> = {}

  get = () => this.s
  subscribe = (fn: () => void) => {
    this.subs.add(fn)
    return () => {
      this.subs.delete(fn)
    }
  }
  private patch(p: Partial<FlowState>) {
    this.s = { ...this.s, ...p }
    this.subs.forEach((f) => f())
  }

  private get pack() {
    return PACKS[this.s.lang]
  }
  private get name() {
    return this.pack.name(firstName[this.s.lang])
  }
  private newScene() {
    hush()
    return ++this.scene
  }
  private live(id: number) {
    return id === this.scene
  }
  private async speak(text: string, id: number) {
    const ok = await say(text, this.s.lang)
    return ok && this.live(id)
  }
  private questionText(q: Question) {
    const list = this.pack.facts[q.fact].ask({ n: q.n, month: q.month })
    return list[q.variant % list.length]
  }

  // ---------------- officer ----------------

  setLang(lang: Lang) {
    if (lang === this.s.lang) return
    this.patch({ lang })
    const p = this.s.phase
    if (p === "explain") void this.showCard(this.s.explainIndex)
    else if (p === "ask" || p === "pictures") void this.reAsk()
    else if (p === "confirm" && this.s.heardValue !== null) void this.confirm(this.s.heardValue, this.s.heardText, this.pending.via, this.pending.clip)
  }

  setRecordAudio(recordAudio: boolean) {
    this.patch({ recordAudio })
  }

  toggleKeyboard() {
    this.patch({ showKeyboard: !this.s.showKeyboard })
  }

  async beginSession() {
    this.newScene()
    this.roundStart = {}
    this.patch({
      ...initial(this.s.lang, this.s.recordAudio),
      started: Date.now(),
      order: shuffle(FACTS),
      phase: "handover",
      showKeyboard: this.s.showKeyboard,
    })
    if (this.s.recordAudio && !isAndroid()) {
      const ok = await mic.open()
      if (!ok) this.patch({ recordAudio: false })
    }
  }

  restart() {
    this.newScene()
    abortListening()
    Object.values(this.s.clips).forEach((u) => URL.revokeObjectURL(u))
    this.patch({ ...initial(this.s.lang, this.s.recordAudio), showKeyboard: this.s.showKeyboard })
  }

  // ---------------- borrower: explanation ----------------

  borrowerStart() {
    if (this.s.retry) void this.runRetry()
    else void this.runIntro()
  }

  private async runIntro() {
    const id = this.newScene()
    this.patch({ phase: "intro" })
    if (await this.speak(this.pack.say.intro(this.name), id)) void this.showCard(0)
  }

  async showCard(i: number) {
    const id = this.newScene()
    this.patch({ phase: "explain", explainIndex: i })
    const f = FACTS[i]
    await this.speak(this.pack.facts[f].explain + (i === 0 ? " " + this.pack.say.hint : ""), id)
  }

  nextCard() {
    if (this.s.phase === "intro") return void this.showCard(0)
    if (this.s.phase !== "explain") return
    if (this.s.explainIndex < FACTS.length - 1) void this.showCard(this.s.explainIndex + 1)
    else void this.teachIntro()
  }
  prevCard() {
    if (this.s.phase === "explain" && this.s.explainIndex > 0) void this.showCard(this.s.explainIndex - 1)
  }
  repeatCard() {
    if (this.s.phase === "explain") void this.showCard(this.s.explainIndex)
  }

  private async teachIntro() {
    const id = this.newScene()
    this.patch({ phase: "teachIntro" })
    if (await this.speak(this.pack.say.teachIntro, id)) void this.ask(0)
  }

  // ---------------- borrower: teach-back ----------------

  private async ask(qIndex: number, prev?: Question, preface?: string) {
    const id = this.newScene()
    const q = makeQuestion(this.s.order[qIndex], Math.random, prev)
    this.patch({ phase: "ask", qIndex, q, hearFails: 0, heardValue: null, heardText: "", lastOk: null })
    this.askedAt = performance.now()
    const ok = await this.speak((preface ? preface + " " : "") + this.questionText(q), id)
    if (ok) this.askedAt = performance.now()
  }

  private async reAsk() {
    const q = this.s.q
    if (!q) return
    const id = this.newScene()
    this.patch({ phase: "ask" })
    await this.speak(this.questionText(q), id)
  }

  private async explainAgain() {
    const q = this.s.q
    if (!q) return
    const id = this.newScene()
    this.patch({ phase: "ask" })
    await this.speak(this.pack.facts[q.fact].explain + " " + this.questionText(q), id)
  }

  private async notHeard(line: string) {
    const fails = this.s.hearFails + 1
    this.patch({ hearFails: fails })
    if (fails >= 2) return this.pictures()
    const id = this.newScene()
    await this.speak(line, id)
  }

  private async pictures() {
    const id = this.newScene()
    this.patch({ phase: "pictures" })
    await this.speak(this.pack.say.pictures, id)
  }

  private async confirm(value: number, text: string, via: Via, clip: string | null) {
    const id = this.newScene()
    this.pending = { via, clip }
    this.patch({ phase: "confirm", heardValue: value, heardText: text })
    await this.speak(this.pack.say.confirm(value), id)
  }

  confirmTap(yes: boolean) {
    if (this.s.phase !== "confirm" || this.s.heardValue === null) return
    if (yes) void this.evaluate(this.s.heardValue, this.s.heardText, this.pending.via, this.pending.clip)
    else void this.sayAgain()
  }

  private async sayAgain() {
    const id = this.newScene()
    this.patch({ phase: "ask", heardValue: null })
    await this.speak(this.pack.say.sayAgain, id)
  }

  pickPicture(choice: number | boolean) {
    if (this.s.phase !== "pictures") return
    void this.evaluate(choice, typeof choice === "number" ? String(choice) : choice ? this.pack.ui.yes : this.pack.ui.no, "picture", null)
  }

  typed(text: string) {
    if (!text.trim()) return
    this.onHeard({ alts: [text.trim()], confidence: 1 }, "typed", null)
  }

  private async evaluate(value: number | boolean, heard: string, via: Via, clip: string | null) {
    const s = this.s
    const q = s.q
    if (!q) return
    const ok = isCorrect(q, value)
    const prev = s.facts[q.fact]
    const attempt: Attempt = { q: q.id, heard, value, ok, via, at: Date.now() - s.started, ms: Math.round(performance.now() - this.askedAt) }
    const rec: FactRecord = { ...prev, tries: prev.tries + 1, attempts: [...prev.attempts, attempt] }
    const roundTries = rec.tries - (this.roundStart[q.fact] ?? 0)
    rec.status = ok ? "passed" : roundTries >= 3 ? "help" : "pending"
    const clips = clip ? { ...s.clips, [clipKey(q.fact, rec.attempts.length - 1)]: clip } : s.clips
    const id = this.newScene()
    this.patch({ facts: { ...s.facts, [q.fact]: rec }, clips, lastOk: ok, phase: ok ? "correct" : "reexplain" })
    const p = this.pack
    if (ok) {
      const line = p.say.correct[Math.floor(Math.random() * p.say.correct.length)]
      if (await this.speak(line, id)) this.nextQuestion()
    } else if (rec.status === "help") {
      if (await this.speak(p.say.wrong + " " + p.facts[q.fact].re({ n: q.n, month: q.month }) + " " + p.say.needsOfficer, id)) this.nextQuestion()
    } else {
      if (await this.speak(p.say.wrong + " " + p.facts[q.fact].re({ n: q.n, month: q.month }), id)) void this.ask(s.qIndex, q)
    }
  }

  private nextQuestion() {
    if (this.s.qIndex + 1 < this.s.order.length) void this.ask(this.s.qIndex + 1)
    else void this.finish()
  }

  private async finish() {
    const id = this.newScene()
    const all = FACTS.every((f) => this.s.facts[f].status === "passed")
    if (!all) {
      this.patch({ phase: "handback" })
      await this.speak(this.pack.say.handback, id)
      return
    }
    const record = buildRecord(this.s.lang, this.s.started, this.s.facts)
    const hash = await sha256(canonical(record))
    if (!this.live(id)) return
    this.patch({ phase: "sealed", record, sealHash: hash })
    try {
      const list = JSON.parse(localStorage.getItem("samjha.sessions") ?? "[]")
      list.unshift({ record, hash })
      localStorage.setItem("samjha.sessions", JSON.stringify(list.slice(0, 20)))
    } catch {
      /* private mode: the QR copy still works */
    }
    await this.speak(this.pack.say.allDone(this.name), id)
  }

  /** Officer explained in person; give the phone back for just the facts that are left. */
  officerRetry() {
    const left = FACTS.filter((f) => this.s.facts[f].status !== "passed")
    const facts = { ...this.s.facts }
    for (const f of left) {
      facts[f] = { ...facts[f], status: "pending" }
      this.roundStart[f] = facts[f].tries
    }
    this.newScene()
    this.patch({ facts, order: left, retry: true, phase: "handover" })
  }

  private async runRetry() {
    const id = this.newScene()
    this.patch({ phase: "teachIntro" })
    if (await this.speak(this.pack.say.retryIntro, id)) void this.ask(0, undefined, this.pack.facts[this.s.order[0]].explain)
  }

  replayDone() {
    if (this.s.phase !== "sealed") return
    const id = this.newScene()
    void this.speak(this.pack.say.allDone(this.name), id)
  }

  // ---------------- the microphone ----------------

  async micDown() {
    if (this.listening) {
      // already listening (a tap earlier): this press means "I'm done"
      stopListening()
      return
    }
    if (!canListen()) {
      // voice can't work in this browser: say why, and let her answer with pictures instead
      this.patch({ voiceIssue: voiceIssue(), showKeyboard: true })
      if (this.s.phase === "ask" || this.s.phase === "reexplain") void this.pictures()
      return
    }
    hush()
    this.scene++ // anything still waiting on speech is now stale
    clearTimeout(this.tapTimer)
    const my = ++this.micSeq
    this.listening = true
    this.pointerHeld = true
    this.downAt = performance.now()
    const rec = this.s.recordAudio && mic.stream !== null
    if (rec) {
      mic.startMeter()
      mic.startClip()
    }
    // while the finger is down, keep listening through pauses
    const heard = await listen(this.s.lang, () => this.pointerHeld)
    clearTimeout(this.tapTimer)
    if (my === this.micSeq) {
      this.listening = false // free the button straight away, before the clip is finalised
      this.pointerHeld = false
    }
    const clip = rec ? await mic.stopClip() : null
    if (rec) mic.stopMeter()
    // a newer press (or a restart) took over, or this session was cancelled: say nothing
    if (my !== this.micSeq || heard.error === "aborted") return
    this.onHeard(heard, "voice", clip)
  }

  micUp() {
    this.pointerHeld = false
    if (!this.listening) return
    const held = performance.now() - this.downAt
    clearTimeout(this.tapTimer)
    if (held > 380) stopListening()
    else this.tapTimer = window.setTimeout(() => stopListening(), 8000) // a tap: listen until she pauses
  }

  private onHeard(heard: Heard, via: Via, clip: string | null) {
    // a browser problem (Brave's blocked speech service, a blocked or busy mic) is never her being quiet
    const issue = issueFromError(heard.error)
    if (issue) {
      this.patch({ voiceIssue: issue, micDenied: issue === "denied", showKeyboard: true })
      if (this.s.phase === "ask" || this.s.phase === "reexplain") void this.pictures()
      return
    }
    if (heard.alts.length && this.s.voiceIssue) this.patch({ voiceIssue: null, micDenied: false })
    const alts = heard.alts
    switch (this.s.phase) {
      case "intro":
      case "explain": {
        if (!alts.length) return
        const c = command(alts[0])
        if (c?.cmd === "switchLang" && c.lang) return this.setLang(c.lang)
        if (c?.cmd === "next") return this.nextCard()
        if (c) return this.s.phase === "intro" ? void this.showCard(0) : this.repeatCard()
        return
      }
      case "ask":
      case "pictures":
      case "reexplain":
        return void this.answer(alts, via, clip)
      case "confirm":
        return void this.confirmBySpeech(alts, via, clip)
    }
  }

  private async answer(alts: string[], via: Via, clip: string | null) {
    const q = this.s.q
    if (!q) return
    if (this.s.phase === "reexplain") this.patch({ phase: "ask" })
    if (!alts.length) return this.notHeard(this.pack.say.louder)
    const c = command(alts[0])
    if (c?.cmd === "switchLang" && c.lang) return this.setLang(c.lang)
    if (c?.cmd === "repeat") return this.reAsk()
    if (c?.cmd === "notUnderstood") return this.explainAgain()
    if (q.kind === "number") {
      const hit = pickFromAlternatives(alts, this.s.lang, q.exclude)
      if (!hit) return this.notHeard(this.pack.say.louder)
      return this.confirm(hit.value, hit.text, via, clip)
    }
    for (const a of alts) {
      const yn = yesNo(a)
      if (yn !== null) return this.evaluate(yn, a, via, clip)
    }
    if (alts.some(saysDontKnow)) return this.explainAgain()
    return this.notHeard(this.pack.say.yesNoOnly)
  }

  private async confirmBySpeech(alts: string[], via: Via, clip: string | null) {
    const q = this.s.q
    const heardValue = this.s.heardValue
    if (!q || heardValue === null || !alts.length) return
    const yn = alts.map(yesNo).find((v) => v !== null) ?? null
    const other = pickFromAlternatives(alts, this.s.lang, q.exclude)
    if (yn === true || (other && other.value === heardValue)) return this.evaluate(heardValue, this.s.heardText, this.pending.via, this.pending.clip)
    if (other && other.value !== heardValue) return this.confirm(other.value, other.text, via, clip ?? this.pending.clip)
    if (yn === false) return this.sayAgain()
    const id = this.newScene()
    await this.speak(this.pack.say.yesNoOnly, id)
  }
}

export const flow = new Flow()
export const useFlow = () => useSyncExternalStore(flow.subscribe, flow.get, flow.get)

// dev-only handle for scripted testing in the browser console
if (import.meta.env.DEV) (window as unknown as { __samjha: Flow }).__samjha = flow
