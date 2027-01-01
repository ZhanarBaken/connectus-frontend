import { describe, expect, it } from "vitest"
import { formatMoney, formatMoneyRange } from "@/lib/money"

describe("formatMoneyRange valid ranges", () => {
  it.each([
    ["5000", "10000", "5\u00a0000 – 10\u00a0000 ₸"],
    ["1000000", "25000000.50", "1\u00a0000\u00a0000 – 25\u00a0000\u00a0000,5 ₸"],
    ["12.50", "20", "12,5 – 20 ₸"],
    ["10.5", "10.51", "10,5 – 10,51 ₸"],
    ["0", "999", "0 – 999 ₸"],
  ])("formats (%s, %s) as %s", (min, max, expected) => {
    expect(formatMoneyRange(min, max, "KZT")).toBe(expected)
  })

  it("shows the currency sign once and an en dash between plain spaces", () => {
    const result = formatMoneyRange("5000", "10000", "KZT")
    expect(result.split("₸").length - 1).toBe(1)
    expect(result).toContain(" – ")
    expect(result.endsWith(" ₸")).toBe(true)
  })

  it("accepts a negative range with min <= max and keeps both signs", () => {
    const a = formatMoney("-10", "KZT").replace(" ₸", "")
    const b = formatMoney("-5", "KZT").replace(" ₸", "")
    expect(formatMoneyRange("-10", "-5", "KZT")).toBe(`${a} – ${b} ₸`)
  })
})

describe("formatMoneyRange unsupported currency", () => {
  it.each(["USD", "kzt", "", "KZ", "KZT "])("returns the dash for currency %j", (currency) => {
    expect(formatMoneyRange("5000", "10000", currency)).toBe("—")
  })
})

describe("formatMoneyRange invalid amounts", () => {
  const invalid: Array<string | null | undefined> = [
    "abc",
    "",
    " ",
    "1e3",
    "1,000",
    "1.234",
    "9007199254740992",
    null,
    undefined,
  ]

  it.each(invalid)("returns the dash for invalid min %j", (bad) => {
    expect(formatMoneyRange(bad, "10000", "KZT")).toBe("—")
  })

  it.each(invalid)("returns the dash for invalid max %j", (bad) => {
    expect(formatMoneyRange("5000", bad, "KZT")).toBe("—")
  })

  it.each(invalid)("returns the dash when both are %j", (bad) => {
    expect(formatMoneyRange(bad, bad, "KZT")).toBe("—")
  })

  it("does not throw on non-string input", () => {
    const fn = formatMoneyRange as unknown as (...args: unknown[]) => string
    expect(() => fn(5000, {}, "KZT")).not.toThrow()
    expect(fn(5000, 10000, "KZT")).toBe("—")
    expect(fn()).toBe("—")
  })
})

describe("formatMoneyRange edge cases", () => {
  it.each([
    ["10000", "5000"],
    ["10.51", "10.5"],
    ["0.01", "0"],
    ["-5", "-10"],
  ])("returns the dash without swapping when min %s > max %s", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT")).toBe("—")
  })

  it.each([
    ["5000", "5000"],
    ["5000.00", "5000"],
    ["5000", "5000.0"],
    ["12.50", "12.5"],
  ])("collapses equal (%s, %s) to a single price", (min, max) => {
    const result = formatMoneyRange(min, max, "KZT")
    expect(result).toBe(formatMoney(min, "KZT"))
    expect(result).not.toContain("–")
  })

  it("renders equal 5000 values as the exact single price", () => {
    expect(formatMoneyRange("5000", "5000", "KZT")).toBe("5\u00a0000 ₸")
  })

  it("treats -0 and 0 as equal", () => {
    expect(formatMoneyRange("-0", "0", "KZT")).toBe(formatMoney("-0", "KZT"))
  })
})

describe("formatMoney stays unchanged", () => {
  it("still formats and rejects as before", () => {
    expect(formatMoney("5000", "KZT")).toBe("5\u00a0000 ₸")
    expect(formatMoney("5000", "USD")).toBe("—")
    expect(formatMoney(null, "KZT")).toBe("—")
  })
})
