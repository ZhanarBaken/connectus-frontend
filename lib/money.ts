/** Pre-snapshot orders were sold by the KZT-only business. Display fallback
 * only: never write this assumption back as a captured contract currency. */
export const LEGACY_ORDER_CURRENCY = "KZT"

/** Validate and format the number part (no currency sign). Null when invalid. */
function formatKztAmount(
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

/** Integer cents of an already-validated amount string. */
function toCents(amount: string): bigint {
  const negative = amount.startsWith("-")
  const [whole, fraction = ""] = (negative ? amount.slice(1) : amount).split(".")
  const cents = BigInt(whole + fraction.padEnd(2, "0"))
  return negative ? -cents : cents
}

/** Display a validated stored amount. No conversion or commission arithmetic. */
export function formatMoney(
  amount: string | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  const n = formatKztAmount(amount, currency, locale)
  return n === null ? "—" : `${n} ₸`
}

/** Display a price range; "—" when either end is invalid or min > max. */
export function formatMoneyRange(
  min: string | null | undefined,
  max: string | null | undefined,
  currency: string,
): string {
  const locale = "ru-RU"
  const a = formatKztAmount(min, currency, locale)
  const b = formatKztAmount(max, currency, locale)
  if (a === null || b === null) return "—"
  const minCents = toCents(min as string)
  const maxCents = toCents(max as string)
  if (minCents > maxCents) return "—"
  if (minCents === maxCents) return formatMoney(min, currency, locale)
  return `${a} – ${b} ₸`
}
