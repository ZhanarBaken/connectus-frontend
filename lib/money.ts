/** Pre-snapshot orders were sold by the KZT-only business. Display fallback
 * only: never write this assumption back as a captured contract currency. */
export const LEGACY_ORDER_CURRENCY = "KZT"

/** Validate and format the number part (no symbol). Null when the input is invalid. */
function formatAmount(
  amount: string | null | undefined,
  currency: string,
  locale: string,
): string | null {
  if (currency !== "KZT" || typeof amount !== "string" || !/^-?(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount)) {
    return null
  }
  const value = Number(amount)
  // Keep the decimal's cents within JS's safe integer range.
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / 100) return null
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
}

/** Display a validated stored amount. No conversion or commission arithmetic. */
export function formatMoney(
  amount: string | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  const n = formatAmount(amount, currency, locale)
  return n === null ? "—" : `${n} ₸`
}

/** Display a price range from two validated decimal strings. Invalid or reversed bounds give "—". */
export function formatMoneyRange(
  min: string | null | undefined,
  max: string | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  const a = formatAmount(min, currency, locale)
  const b = formatAmount(max, currency, locale)
  if (a === null || b === null) return "—"
  const lo = Number(min)
  const hi = Number(max)
  if (a === b || lo === hi) return formatMoney(min, currency, locale)
  if (lo > hi) return "—"
  return `${a} – ${b} ₸`
}
