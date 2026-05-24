/**
 * Number formatting utilities: percentages, compact numbers, storage sizes.
 * @author Yassim BEN HADDOU
 */

export interface FormatNumberOptions {
  /** Number of decimal places */
  decimals?: number;
  /** Locale string */
  locale?: string;
}

/**
 * Formats a number with thousands separators.
 * @example formatNumber(1234567.89) => "1,234,567.89"
 */
export function formatNumber(
  value: number,
  options: FormatNumberOptions = {}
): string {
  const { decimals = 2, locale = "en-US" } = options;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Formats a decimal fraction as a percentage string.
 * @example formatPercent(0.1234) => "12.34%"
 * @example formatPercent(12.34, { alreadyPercent: true }) => "12.34%"
 */
export function formatPercent(
  value: number,
  options: FormatNumberOptions & { alreadyPercent?: boolean } = {}
): string {
  const { decimals = 2, locale = "en-US", alreadyPercent = false } = options;
  const normalized = alreadyPercent ? value / 100 : value;
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(normalized);
}

/**
 * Formats a percentage change with sign and arrow.
 * @example formatPercentChange(6.95) => "+6.95%"
 * @example formatPercentChange(-3.2) => "-3.20%"
 */
export function formatPercentChange(
  value: number,
  decimals = 2
): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Formats a number in compact notation (K, M, B).
 * @example formatCompact(1_234_567) => "1.23M"
 */
export function formatCompact(
  value: number,
  options: FormatNumberOptions = {}
): string {
  const { decimals = 2 } = options;
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(decimals)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(decimals)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(decimals)}K`;
  return `${sign}${abs.toFixed(decimals)}`;
}

/**
 * Formats a storage size from GB into a human-readable string.
 * @example formatStorage(0.5) => "512 MB"
 * @example formatStorage(1024) => "1.00 TB"
 */
export function formatStorage(gb: number): string {
  if (gb >= 1024 * 1024) return `${(gb / (1024 * 1024)).toFixed(2)} PB`;
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`;
  if (gb >= 1) return `${gb.toFixed(0)} GB`;
  return `${Math.round(gb * 1024)} MB`;
}

/**
 * Clamps a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Rounds to a given number of significant figures.
 * @example roundSigFig(12345.678, 4) => 12350
 */
export function roundSigFig(value: number, sigFigs: number): number {
  if (value === 0) return 0;
  const d = Math.ceil(Math.log10(Math.abs(value)));
  const power = sigFigs - d;
  const magnitude = Math.pow(10, power);
  return Math.round(value * magnitude) / magnitude;
}

/**
 * Computes percentage change between two values.
 * Returns 0 if base is 0 to avoid division by zero.
 */
export function percentChange(from: number, to: number): number {
  if (from === 0) return 0;
  return ((to - from) / from) * 100;
}
