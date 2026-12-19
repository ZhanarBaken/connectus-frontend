import { describe, expect, it } from "vitest"
import { formatMoney, formatMoneyRange } from "@/lib/money"

const DASH = "\u2014"
const INVALID: unknown[] = ["", "NaN", "1e3", "1.234", NaN, null, undefined]

describe("formatMoneyRange", () => {
  it("formats a valid numeric range", () => {
    expect(formatMoneyRange(5000, 10000, "KZT")).toBe("5\u00a0000 \u2013 10\u00a0000 \u20b8")
  })

  it("formats a valid string range the same as numbers", () => {
    expect(formatMoneyRange("5000.00", "10000.00", "KZT")).toBe("5\u00a0000 \u2013 10\u00a0000 \u20b8")
  })

  it("shows the currency symbol once", () => {
    const out = formatMoneyRange(1000, 2000, "KZT")
    expect(out.split("\u20b8")).toHaveLength(2)
    expect(out.endsWith(" \u20b8")).toBe(true)
  })

  it("compares numerically, not as strings", () => {
    expect(formatMoneyRange("900", "1000", "KZT")).toBe("900 \u2013 1\u00a0000 \u20b8")
  })

  it.each(INVALID)("returns dash for invalid min %s", (bad) => {
    expect(formatMoneyRange(bad as never, 10000, "KZT")).toBe(DASH)
  })

  it.each(INVALID)("returns dash for invalid max %s", (bad) => {
    expect(formatMoneyRange(5000, bad as never, "KZT")).toBe(DASH)
  })

  it.each(["USD", "kzt", "", "KZT "])("returns dash for currency %j", (cur) => {
    expect(formatMoneyRange(5000, 10000, cur)).toBe(DASH)
  })

  it("returns a single amount when min equals max", () => {
    expect(formatMoneyRange(5000, 5000, "KZT")).toBe(formatMoney("5000", "KZT"))
    expect(formatMoneyRange(5000, 5000, "KZT")).toBe("5\u00a0000 \u20b8")
  })

  it("returns a single amount for numerically equal strings", () => {
    expect(formatMoneyRange("5000", "5000.00", "KZT")).toBe("5\u00a0000 \u20b8")
  })

  it("formats zero as a normal amount", () => {
    expect(formatMoneyRange(0, 10000, "KZT")).toBe("0 \u2013 10\u00a0000 \u20b8")
  })

  it("returns dash when min is greater than max", () => {
    expect(formatMoneyRange(10000, 5000, "KZT")).toBe(DASH)
  })

  it("does not change formatMoney", () => {
    expect(formatMoney("10000", "KZT")).toBe("10\u00a0000 \u20b8")
    expect(formatMoney("1", "USD")).toBe(DASH)
  })
})
