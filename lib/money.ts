/** Pre-snapshot orders were sold by the KZT-only business. Display fallback
 * only: never write this assumption back as a captured contract currency. */
export const LEGACY_ORDER_CURRENCY = "KZT"

const AMOUNT_RE = /^-?(?:0|[1-9]\d*)(?:\.\d{1,2})?$/

/** Validate a stored amount; returns its numeric value or null. Internal. */
function parseAmount(amount: unknown, currency: unknown): number | null {
  if (currency !== "KZT" || typeof amount !== "string" || !AMOUNT_RE.test(amount)) {
    return null
  }
  const value = Number(amount)
  // Keep the decimal's cents within JS's safe integer range.
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / 100) return null
  return value
}

/** Number formatting without a currency sign. Internal. */
function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
}

/** Exact cents from an already validated amount string. Internal. */
function toCents(amount: string): bigint {
  const negative = amount.startsWith("-")
  const body = negative ? amount.slice(1) : amount
  const [int, frac = ""] = body.split(".")
  const cents = BigInt(int) * BigInt(100) + BigInt(frac.padEnd(2, "0"))
  return negative && cents !== BigInt(0) ? -cents : cents
}

/** Display a validated stored amount. No conversion or commission arithmetic. */
export function formatMoney(
  amount: string | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  const value = parseAmount(amount, currency)
  if (value === null) return "—"
  return `${formatNumber(value, locale)} ₸`
}

/** Display a validated stored amount range. Never throws. */
export function formatMoneyRange(
  min: string | null | undefined,
  max: string | null | undefined,
  currency: string,
  locale = "ru-RU",
): string {
  try {
    const minValue = parseAmount(min, currency)
    const maxValue = parseAmount(max, currency)
    if (minValue === null || maxValue === null) return "—"
    const a = toCents(min as string)
    const b = toCents(max as string)
    if (a > b) return "—"
    if (a === b) return formatMoney(min, currency, locale)
    const lo = formatNumber(minValue, locale)
    const hi = formatNumber(maxValue, locale)
    return `${lo} \u2013 ${hi} ₸`
  } catch {
    return "—"
  }
}
