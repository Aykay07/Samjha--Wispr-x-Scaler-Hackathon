/*
  The sample Key Facts Statement. Since 1 Oct 2024 the RBI requires one for every retail
  and MSME loan, and a fee that isn't in it can't be charged. Samjha teaches from these
  fields only; the lender doesn't get to choose what "understood" means.
*/

export type FactId = "inHand" | "monthly" | "total" | "lateFee" | "earlyPayoff"
export const FACTS: FactId[] = ["inHand", "monthly", "total", "lateFee", "earlyPayoff"]

export const LOAN = {
  id: "DHR-2026-0417",
  lender: "Dhara Gramin Finance (demo)",
  product: "Microfinance group loan",
  borrower: { name: "Sunita Devi", place: "Barhaj, Deoria, Uttar Pradesh" },
  officer: "R. Yadav",
  amount: 30000,
  processingFee: 600,
  inHand: 29400,
  months: 12,
  emi: 2860,
  total: 34320,
  apr: 29.6,
  lateFee: 250,
  foreclosure: { pct: 2, withinMonths: 6 },
  grievance: "1800-000-0000 (sample)",
} as const

export const COST = LOAN.total - LOAN.inHand // ₹4,920: the real price of the loan

export type FactKind = "number" | "yesno"
export const KIND: Record<FactId, FactKind> = {
  inHand: "number",
  monthly: "number",
  total: "number",
  lateFee: "number",
  earlyPayoff: "yesno",
}
