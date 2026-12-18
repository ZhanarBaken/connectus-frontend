import { describe, expect, it } from "vitest"
import { formatMoney, formatMoneyRange } from "./money"

const NB = "\u00a0"

describe("formatMoneyRange", () => {
  it("formats a valid range with en dash and one currency sign", () => {
    expect(formatMoneyRange("5000", "10000", "KZT", "ru-RU")).toBe(`5${NB}000 – 10${NB}000 ₸`)
  })

  it("uses the default locale like formatMoney", () => {
    const a = formatMoney("5000", "KZT").replace(" ₸", "")
    const b = formatMoney("10000", "KZT").replace(" ₸", "")
    expect(formatMoneyRange("5000", "10000", "KZT")).toBe(`${a} – ${b} ₸`)
  })

  it("locale argument changes the number format", () => {
    expect(formatMoneyRange("5000", "10000", "KZT", "en-US")).toBe("5,000 – 10,000 ₸")
  })

  it("shows up to 2 fraction digits", () => {
    expect(formatMoneyRange("1500.5", "2000.75", "KZT", "ru-RU")).toBe(`1${NB}500,5 – 2${NB}000,75 ₸`)
  })

  it.each([
    ["", "10000"],
    ["5000", ""],
    ["", ""],
    ["abc", "10000"],
    ["5000", "1e3"],
    ["NaN", "Infinity"],
    ["1.234", "5000"],
    ["1,000", "5000"],
    ["5000", "9007199254740992"],
    ["9007199254740992", "5000"],
    ["9007199254740992", "9007199254740992"],
  ])("returns a dash for invalid or too-large min %j max %j", (min, max) => {
    expect(formatMoneyRange(min, max, "KZT")).toBe("—")
  })

  it("returns a dash for null or undefined values", () => {
    expect(formatMoneyRange(null as unknown as string, "5", "KZT")).toBe("—")
    expect(formatMoneyRange("5", undefined as unknown as string, "KZT")).toBe("—")
  })

  it.each(["USD", "kzt", ""])("returns a dash for unsupported currency %j", (currency) => {
    expect(formatMoneyRange("1000", "2000", currency)).toBe("—")
  })

  it("returns a dash when min is greater than max", () => {
    expect(formatMoneyRange("10000", "5000", "KZT")).toBe("—")
    expect(formatMoneyRange("1.51", "1.5", "KZT")).toBe("—")
  })

  it("returns the single formatted value when min equals max", () => {
    expect(formatMoneyRange("5000", "5000", "KZT", "ru-RU")).toBe(formatMoney("5000", "KZT", "ru-RU"))
    expect(formatMoneyRange("5000", "5000", "KZT", "ru-RU")).toBe(`5${NB}000 ₸`)
    expect(formatMoneyRange("5000.00", "5000", "KZT")).toBe(formatMoney("5000", "KZT"))
  })

  it("accepts zero like formatMoney", () => {
    expect(formatMoneyRange("0", "100", "KZT", "ru-RU")).toBe("0 – 100 ₸")
    expect(formatMoneyRange("0", "0", "KZT")).toBe(formatMoney("0", "KZT"))
  })

  it("accepts negative values like formatMoney", () => {
    const neg = formatMoney("-5", "KZT", "ru-RU")
    expect(neg).not.toBe("—")
    const num = neg.replace(" ₸", "")
    expect(formatMoneyRange("-5", "10", "KZT", "ru-RU")).toBe(`${num} – 10 ₸`)
    expect(formatMoneyRange("-10", "-5", "KZT", "ru-RU")).toBe(`${formatMoney("-10", "KZT", "ru-RU").replace(" ₸", "")} – ${num} ₸`)
    expect(formatMoneyRange("-5", "-10", "KZT")).toBe("—")
  })

  it("does not change formatMoney output", () => {
    expect(formatMoney("10000.00", "KZT", "ru-RU")).toBe(`10${NB}000 ₸`)
    expect(formatMoney("12.50", "KZT", "ru-RU")).toBe("12,5 ₸")
    expect(formatMoney("x", "KZT")).toBe("—")
  })
})
