import { describe, it, expect } from "vitest"
import { formatMoney, formatMoneyRange } from "@/lib/money"

const call = (min: unknown, max: unknown, currency: string = "KZT", locale?: string) =>
  (formatMoneyRange as (...a: unknown[]) => string)(min, max, currency, locale)

describe("formatMoneyRange", () => {
  it("formats a valid range with one trailing sign", () => {
    const out = formatMoneyRange("5000", "10000", "KZT")
    expect(out).toBe("5\u00a0000 \u2013 10\u00a0000 ₸")
    expect(out.split("₸").length - 1).toBe(1)
  })

  it("formats decimals like formatMoney with one sign", () => {
    const out = formatMoneyRange("1000.5", "2500.75", "KZT")
    expect(out).toBe("1\u00a0000,5 \u2013 2\u00a0500,75 ₸")
    expect(out.split("₸").length - 1).toBe(1)
  })

  it.each([
    ["5000", "5000"],
    ["5000", "5000.00"],
    ["5000.00", "5000"],
  ])("equal values %s and %s give a single value", (min, max) => {
    const out = formatMoneyRange(min, max, "KZT")
    expect(out).toBe("5\u00a0000 ₸")
    expect(out).toBe(formatMoney(min, "KZT"))
    expect(out).not.toContain("\u2013")
  })

  it.each([null, undefined, 5000, "abc", "1,5", "01", "1.234", "9007199254740992", ""])(
    "invalid min %j gives a dash",
    (bad) => {
      expect(call(bad, "10000")).toBe("—")
    },
  )

  it.each([null, undefined, 5000, "abc", "1,5", "01", "1.234", "9007199254740992", ""])(
    "invalid max %j gives a dash",
    (bad) => {
      expect(call("5000", bad)).toBe("—")
    },
  )

  it.each(["USD", "kzt", "", "KZT "])("unsupported currency %j gives a dash", (cur) => {
    expect(formatMoneyRange("5000", "10000", cur)).toBe("—")
  })

  it.each([
    ["10000", "5000"],
    ["5", "-10"],
    ["5000.01", "5000"],
    ["90071992547409.91", "90071992547409.90"],
  ])("min %s greater than max %s gives a dash", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT")).toBe("—")
  })

  it("accepts a negative min below a positive max", () => {
    const out = formatMoneyRange("-10", "5", "KZT")
    expect(out).not.toBe("—")
    expect(out).toMatch(/^.*10 \u2013 5 ₸$/)
    expect(out.split("₸").length - 1).toBe(1)
  })

  it("accepts negative range where min is smaller", () => {
    const out = formatMoneyRange("-10", "-5", "KZT")
    expect(out).not.toBe("—")
    expect(out).toContain(" \u2013 ")
  })

  it("returns a dash for an invalid locale without throwing", () => {
    expect(() => formatMoneyRange("1", "2", "KZT", "xx-invalid-locale-!!")).not.toThrow()
    expect(formatMoneyRange("1", "2", "KZT", "xx-invalid-locale-!!")).toBe("—")
  })

  it.each([
    [{}, []],
    [Symbol("x"), () => 1],
    [[], "5"],
    [NaN, Infinity],
  ])("never throws on odd input %#", (a, b) => {
    expect(() => call(a, b)).not.toThrow()
    expect(call(a, b)).toBe("—")
  })

  it("leaves formatMoney output unchanged", () => {
    expect(formatMoney("5000", "KZT")).toBe("5\u00a0000 ₸")
    expect(formatMoney("1000.5", "KZT")).toBe("1\u00a0000,5 ₸")
    expect(formatMoney("1", "USD")).toBe("—")
    expect(formatMoney("01", "KZT")).toBe("—")
  })
})
