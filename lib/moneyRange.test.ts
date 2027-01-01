import { describe, expect, it } from "vitest"
import { formatMoney, formatMoneyRange } from "./money"

const DASH = " \u2013 "

function expectedRange(min: string, max: string): string {
  return `${formatMoney(min, "KZT").slice(0, -2)}${DASH}${formatMoney(max, "KZT")}`
}

describe("formatMoneyRange", () => {
  it("formats a valid KZT range with a literal expected string", () => {
    expect(formatMoneyRange("5000.00", "10000.00", "KZT")).toBe("5\u00a0000 \u2013 10\u00a0000 ₸")
  })

  it("matches the range built from formatMoney output", () => {
    expect(formatMoneyRange("5000.00", "10000.00", "KZT")).toBe(expectedRange("5000.00", "10000.00"))
  })

  it("has the tenge suffix exactly once, at the end", () => {
    const result = formatMoneyRange("5000.00", "10000.00", "KZT")
    expect(result.split("₸")).toHaveLength(2)
    expect(result.endsWith(" ₸")).toBe(true)
    expect(result.includes(`₸${DASH}`)).toBe(false)
  })

  it.each(["USD", "EUR", "kzt", "KZT ", ""])("returns a dash for currency %j with valid amounts", (currency) => {
    expect(formatMoneyRange("5000.00", "10000.00", currency)).toBe("—")
  })

  it.each(["", " ", "abc", "1e3", "1,000", "1.234", null, undefined, "9007199254740992"])(
    "returns a dash when min is invalid: %j",
    (bad) => {
      expect(formatMoneyRange(bad, "10000.00", "KZT")).toBe("—")
    },
  )

  it.each(["", " ", "abc", "1e3", "1,000", "1.234", null, undefined, "9007199254740992"])(
    "returns a dash when max is invalid: %j",
    (bad) => {
      expect(formatMoneyRange("5000.00", bad, "KZT")).toBe("—")
    },
  )

  it.each(["", "abc", null, undefined, "1.234"])("returns a dash when both are invalid: %j", (bad) => {
    expect(formatMoneyRange(bad, bad, "KZT")).toBe("—")
  })

  it("collapses equal amounts into a single price", () => {
    expect(formatMoneyRange("5000.00", "5000.00", "KZT")).toBe(formatMoney("5000.00", "KZT"))
    expect(formatMoneyRange("5000.00", "5000.00", "KZT")).toBe("5\u00a0000 ₸")
  })

  it("treats equality numerically", () => {
    expect(formatMoneyRange("5000.00", "5000", "KZT")).toBe(formatMoney("5000.00", "KZT"))
    expect(formatMoneyRange("5000", "5000.0", "KZT")).toBe(formatMoney("5000", "KZT"))
  })

  it("returns a dash when min is greater than max", () => {
    expect(formatMoneyRange("10000.00", "5000.00", "KZT")).toBe("—")
  })

  it("compares numerically, not as strings", () => {
    expect(formatMoneyRange("900.00", "10000.00", "KZT")).toBe(expectedRange("900.00", "10000.00"))
    expect(formatMoneyRange("10000.00", "900.00", "KZT")).toBe("—")
  })

  it("uses formatMoney number formatting for fractional amounts", () => {
    const result = formatMoneyRange("1500.50", "2500.75", "KZT")
    expect(result).toBe(expectedRange("1500.50", "2500.75"))
    expect(result).toBe("1\u00a0500,5" + DASH + "2\u00a0500,75 ₸")
  })

  it("accepts a negative min below a positive max", () => {
    expect(formatMoneyRange("-5.00", "10.00", "KZT")).toBe(expectedRange("-5.00", "10.00"))
  })

  it("collapses zero and negative zero to a single price", () => {
    expect(formatMoneyRange("-0", "0", "KZT")).toBe(formatMoney("-0", "KZT"))
  })
})
