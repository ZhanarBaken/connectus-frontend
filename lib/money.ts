/** Pre-snapshot orders were sold by the KZT-only business. Display fallback
 * only: never write this assumption back as a captured contract currency. */
export const LEGACY_ORDER_CURRENCY = "KZT"

/** Display a validated min–max range of stored amounts. Reuses formatMoney validation. */
export function formatMoneyRange(
  min: string | number | null | undefined,
  max: string | number | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  const toStr = (v: string | number | null | undefined) => (typeof v === "number" ? String(v) : v)
  const minStr = toStr(min)
  const maxStr = toStr(max)
  const fmtMin = formatMoney(minStr, currency, locale)
  const fmtMax = formatMoney(maxStr, currency, locale)
  if (fmtMin === "—" || fmtMax === "—") return "—"
  const a = Number(minStr)
  const b = Number(maxStr)
  if (a > b) return "—"
  if (a === b) return fmtMin
  const suffix = " ₸"
  return `${fmtMin.slice(0, -suffix.length)} – ${fmtMax.slice(0, -suffix.length)} ₸`
}

/** Display a validated stored amount. No conversion or commission arithmetic. */
export function formatMoney(
  amount: string | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  if (currency !== "KZT" || typeof amount !== "string" || !/^-?(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount)) {
    return "—"
  }
  const value = Number(amount)
  // Keep the decimal's cents within JS's safe integer range.
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / 100) return "—"
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)} ₸`
}
