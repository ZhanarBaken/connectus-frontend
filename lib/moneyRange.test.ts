import { describe, expect, it } from "vitest"
import { formatMoney, formatMoneyRange } from "@/lib/money"

const stripSymbol = (s: string) => s.replace(/ ₸$/, "")

describe("formatMoneyRange normal ranges", () => {
  it("formats 5000 to 10000 with an en dash and one trailing symbol", () => {
    expect(formatMoneyRange("5000", "10000", "KZT", "ru-RU")).toBe("5\u00a0000 – 10\u00a0000 ₸")
  })

  it("uses ru-RU as the default locale", () => {
    expect(formatMoneyRange("5000", "10000", "KZT")).toBe("5\u00a0000 – 10\u00a0000 ₸")
  })

  it("accepts zero as the lower bound", () => {
    expect(formatMoneyRange("0", "100", "KZT")).toBe("0 – 100 ₸")
  })

  it("formats fractional bounds the way formatMoney does", () => {
    expect(formatMoneyRange("12.50", "1000.5", "KZT", "ru-RU")).toBe("12,5 – 1\u00a0000,5 ₸")
  })

  it.each([
    ["5000", "10000"],
    ["12.50", "1000.5"],
    ["-50", "-10"],
    ["-50", "0"],
    ["-5", "5"],
    ["0", "0.01"],
    ["999999", "1000000"],
  ])("range %s to %s equals the two formatMoney outputs joined by an en dash", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT", "ru-RU")).toBe(
      `${stripSymbol(formatMoney(min, "KZT", "ru-RU"))} – ${formatMoney(max, "KZT", "ru-RU")}`,
    )
  })

  it("respects a non-default locale the same way formatMoney does", () => {
    expect(formatMoneyRange("5000", "10000", "KZT", "en-US")).toBe("5,000 – 10,000 ₸")
  })
})

describe("formatMoneyRange invalid input", () => {
  const invalid: unknown[] = ["", "NaN", "Infinity", "1e3", "1.234", "9007199254740992", null, undefined, 5000]

  it.each(invalid.map((v) => [v]))("returns a lone dash when min is %s", (bad) => {
    expect(formatMoneyRange(bad as any, "10000", "KZT")).toBe("—")
  })

  it.each(invalid.map((v) => [v]))("returns a lone dash when max is %s", (bad) => {
    expect(formatMoneyRange("5000", bad as any, "KZT")).toBe("—")
  })

  it.each(invalid.map((v) => [v]))("returns a lone dash when both bounds are %s", (bad) => {
    expect(formatMoneyRange(bad as any, bad as any, "KZT")).toBe("—")
  })

  it.each([["USD"], ["kzt"], [""]])("returns a lone dash for currency %j", (currency) => {
    expect(formatMoneyRange("5000", "10000", currency)).toBe("—")
    expect(formatMoneyRange("10000", "10000", currency)).toBe("—")
  })

  it("never leaks NaN or a half-valid range", () => {
    const out = formatMoneyRange("abc", "10000", "KZT")
    expect(out).not.toContain("NaN")
    expect(out).toBe("—")
  })
})

describe("formatMoneyRange equal and reversed bounds", () => {
  it("collapses equal bounds to a single price", () => {
    expect(formatMoneyRange("10000", "10000", "KZT", "ru-RU")).toBe("10\u00a0000 ₸")
  })

  it.each([
    ["10", "10.00"],
    ["5000.5", "5000.50"],
    ["0", "-0"],
  ])("collapses numerically equal bounds %s and %s into formatMoney of min", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT", "ru-RU")).toBe(formatMoney(min, "KZT", "ru-RU"))
  })

  it("collapses 10 and 10.00 to exactly one price", () => {
    expect(formatMoneyRange("10", "10.00", "KZT", "ru-RU")).toBe("10 ₸")
  })

  it.each([
    ["10000", "5000"],
    ["-10", "-50"],
    ["0.02", "0.01"],
    ["1", "-1"],
  ])("returns a lone dash for reversed bounds %s and %s without swapping", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT", "ru-RU")).toBe("—")
  })

  it("validates before ordering so an invalid reversed pair is still a lone dash", () => {
    expect(formatMoneyRange("10000", "1.234", "KZT")).toBe("—")
  })
})

describe("formatMoneyRange purity and formatMoney stability", () => {
  it("returns the same string for repeated calls", () => {
    const a = formatMoneyRange("5000", "10000", "KZT")
    expect(formatMoneyRange("5000", "10000", "KZT")).toBe(a)
  })

  it("leaves formatMoney output unchanged", () => {
    expect(formatMoney("10000", "KZT", "ru-RU")).toBe("10\u00a0000 ₸")
    expect(formatMoney("1.234", "KZT")).toBe("—")
    expect(formatMoney("10000", "USD")).toBe("—")
  })
})
