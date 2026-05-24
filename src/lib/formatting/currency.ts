/**
 * Currency formatting utilities.
 * @author Yassim BEN HADDOU
 */

import { CURRENCY_SYMBOLS, type CurrencyCode } from "../config/constants";

export interface FormatCurrencyOptions {
  /** Number of decimal places (default: 2) */
  decimals?: number;
  /** Whether to show the currency code after the amount */
  showCode?: boolean;
  /** Locale string (default: 'en-US') */
  locale?: string;
  /** Whether to use compact notation for large numbers */
  compact?: boolean;
}

/**
 * Formats a monetary amount with the appropriate currency symbol.
 *
 * @example
 * formatCurrency(1234.56, "EUR")         // "€1,234.56"
 * formatCurrency(1234.56, "EUR", { compact: true })  // "€1.23K"
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode | string,
  options: FormatCurrencyOptions = {}
): string {
  const { decimals = 2, showCode = false, locale = "en-US", compact = false } = options;

  const symbol = CURRENCY_SYMBOLS[currency as CurrencyCode] ?? currency;

  if (compact) {
    return `${symbol}${formatCompactNumber(amount, decimals)}`;
  }

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);

  return showCode ? `${symbol}${formatted} ${currency}` : `${symbol}${formatted}`;
}

/**
 * Formats a monetary delta (positive = increase, negative = decrease).
 * Includes a + or - prefix.
 *
 * @example
 * formatCurrencyDelta(150.5, "USD")   // "+$150.50"
 * formatCurrencyDelta(-80.2, "EUR")   // "-€80.20"
 */
export function formatCurrencyDelta(
  delta: number,
  currency: CurrencyCode | string,
  options: FormatCurrencyOptions = {}
): string {
  const abs = Math.abs(delta);
  const sign = delta >= 0 ? "+" : "-";
  return `${sign}${formatCurrency(abs, currency, options)}`;
}

/**
 * Converts an amount from one currency to another using a rates map.
 * Rates must be relative to a common base (e.g. EUR).
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>,
  base = "EUR"
): number {
  if (fromCurrency === toCurrency) return amount;

  // Normalise to base first, then to target
  const fromRate = fromCurrency === base ? 1 : (rates[fromCurrency] ?? 1);
  const toRate = toCurrency === base ? 1 : (rates[toCurrency] ?? 1);

  return (amount / fromRate) * toRate;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function formatCompactNumber(value: number, decimals: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(decimals)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${(value / 1_000).toFixed(decimals)}K`;
  }
  return value.toFixed(decimals);
}
