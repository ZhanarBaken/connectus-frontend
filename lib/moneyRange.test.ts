import { describe, expect, it } from "vitest"
import { formatMoney, formatMoneyRange } from "@/lib/money"

const INVALID: unknown[] = [NaN, Infinity, null, undefined, "abc", "1,000", "1.234", "", 1.234, 1e21, 0.1 + 0.2]

describe("formatMoneyRange", () => {
  it("formats a normal range from numbers with one en dash and one tenge sign", () => {
    const result = formatMoneyRange(5000, 10000, "KZT")
    expect(result).toBe("5\u00a0000 \u2013 10\u00a0000 ₸")
    expect(result.split("₸").length - 1).toBe(1)
    expect(result.endsWith(" ₸")).toBe(true)
  })

  it("formats a normal range from decimal strings", () => {
    expect(formatMoneyRange("5000", "10000", "KZT")).toBe("5\u00a0000 \u2013 10\u00a0000 ₸")
  })

  it("keeps fractional parts like formatMoney", () => {
    expect(formatMoneyRange("1000.5", "2000.25", "KZT")).toBe("1\u00a0000,5 \u2013 2\u00a0000,25 ₸")
  })

  it("honours the locale argument", () => {
    expect(formatMoneyRange(5000, 10000, "KZT", "en-US")).toBe("5,000 \u2013 10,000 ₸")
  })

  it.each([
    [5000, 5000],
    ["5000", "5000.00"],
  ])("collapses equal min and max (%s, %s) to one price", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT")).toBe("5\u00a0000 ₸")
    expect(formatMoneyRange(min, max, "KZT")).toBe(formatMoney("5000", "KZT"))
  })

  it("returns a dash when min is greater than max, without swapping", () => {
    expect(formatMoneyRange(10000, 5000, "KZT")).toBe("—")
    expect(formatMoneyRange("10000", "5000", "KZT")).toBe("—")
  })

  it("compares numerically, not as strings", () => {
    expect(formatMoneyRange("9", "10", "KZT")).toBe("9 \u2013 10 ₸")
    expect(formatMoneyRange("10", "9", "KZT")).toBe("—")
  })

  it("accepts zero as min", () => {
    expect(formatMoneyRange(0, 10000, "KZT")).toBe("0 \u2013 10\u00a0000 ₸")
  })

  it.each(INVALID.map((v) => [v]))("returns a dash when min is invalid: %s", (bad) => {
    expect(formatMoneyRange(bad as never, 10000, "KZT")).toBe("—")
  })

  it.each(INVALID.map((v) => [v]))("returns a dash when max is invalid: %s", (bad) => {
    expect(formatMoneyRange(5000, bad as never, "KZT")).toBe("—")
  })

  it.each(INVALID.map((v) => [v]))("returns a dash when both are invalid: %s", (bad) => {
    expect(formatMoneyRange(bad as never, bad as never, "KZT")).toBe("—")
  })

  it("handles negatives consistently with formatMoney", () => {
    const a = formatMoney("-10", "KZT")
    const b = formatMoney("-5", "KZT")
    expect(a).not.toBe("—")
    expect(formatMoneyRange(-10, -5, "KZT")).toBe(`${a.slice(0, -2)} \u2013 ${b}`)
    expect(formatMoneyRange(-5, -10, "KZT")).toBe("—")
  })

  it.each([["USD"], ["kzt"], [""], ["KZT "]])("returns a dash for currency %j", (currency) => {
    expect(formatMoneyRange(5000, 10000, currency)).toBe("—")
    expect(formatMoneyRange("5000", "5000", currency)).toBe("—")
  })

  it("does not change formatMoney", () => {
    expect(formatMoney("5000", "KZT")).toBe("5\u00a0000 ₸")
    expect(formatMoney(5000 as never, "KZT")).toBe("—")
  })
})
