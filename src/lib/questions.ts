/*
  Teach-back questions built from the Key Facts Statement. Late-fee counts and payoff months
  are drawn fresh every session (and again after a wrong answer), so an agent can't coach
  her to recite answers; the fixed facts are the things she should simply know.
*/
import { KIND, LOAN, type FactId } from "./kfs"
import { shuffle } from "./utils"

export type Question = {
  id: string
  fact: FactId
  kind: "number" | "yesno"
  n?: number
  month?: number
  variant: number
  expected: number | boolean
  /** numbers that belong to the question itself, never taken as her answer */
  exclude: number[]
  /** picture fallback when the microphone can't hear her */
  choices: Array<number | boolean>
}

const MONTHS = [2, 3, 4, 5, 8, 9, 10] // never 6: "within six months" shouldn't be a trick question

let seq = 0
const pickOther = <T,>(pool: T[], avoid: T | undefined, rnd: () => number) => {
  const opts = pool.filter((x) => x !== avoid)
  return opts[Math.floor(rnd() * opts.length)]
}

export function makeQuestion(fact: FactId, rnd: () => number = Math.random, prev?: Question): Question {
  const variant = prev ? (prev.variant + 1) % 2 : Math.floor(rnd() * 2)
  const id = `${fact}-${++seq}`
  switch (fact) {
    case "inHand":
      return { id, fact, kind: KIND[fact], variant, expected: LOAN.inHand, exclude: [], choices: shuffle([LOAN.inHand, LOAN.amount, LOAN.amount + LOAN.processingFee], rnd) }
    case "monthly":
      return { id, fact, kind: KIND[fact], variant, expected: LOAN.emi, exclude: [], choices: shuffle([LOAN.emi, 2500, 3400], rnd) }
    case "total":
      return { id, fact, kind: KIND[fact], variant, expected: LOAN.total, exclude: [LOAN.months], choices: shuffle([LOAN.total, LOAN.amount, LOAN.inHand], rnd) }
    case "lateFee": {
      const n = pickOther([1, 2, 3], prev?.n, rnd)
      const right = LOAN.lateFee * n
      const wrong = n === 1 ? [LOAN.lateFee * 2, 100] : [LOAN.lateFee, right + LOAN.lateFee]
      return { id, fact, kind: KIND[fact], n, variant, expected: right, exclude: [n], choices: shuffle([right, ...wrong], rnd) }
    }
    case "earlyPayoff": {
      // after a wrong answer, ask about the other side of the six-month line
      const pool = prev?.month !== undefined ? MONTHS.filter((m) => (m < 6) !== (prev.month! < 6)) : MONTHS
      const month = pickOther(pool, prev?.month, rnd)
      return { id, fact, kind: KIND[fact], month, variant, expected: month < LOAN.foreclosure.withinMonths, exclude: [month, 6, 2], choices: [true, false] }
    }
  }
}

export function isCorrect(q: Question, answer: number | boolean) {
  return q.kind === "yesno" ? answer === q.expected : typeof answer === "number" && Math.abs(answer - (q.expected as number)) < 0.5
}
