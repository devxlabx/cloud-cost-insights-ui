/**
 * Date formatting utilities.
 * @author Yassim BEN HADDOU
 */

export type DateInput = Date | string | number;

function toDate(input: DateInput): Date {
  if (input instanceof Date) return input;
  return new Date(input);
}

/**
 * Formats a date as a human-readable string.
 * @example formatDate("2025-05-01") => "May 1, 2025"
 */
export function formatDate(input: DateInput, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(toDate(input));
}

/**
 * Formats a date as a short version.
 * @example formatDateShort("2025-05-01") => "May 1"
 */
export function formatDateShort(input: DateInput, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(toDate(input));
}

/**
 * Formats a date as "YYYY-MM" for month grouping.
 * @example formatMonthKey("2025-05-01") => "2025-05"
 */
export function formatMonthKey(input: DateInput): string {
  const d = toDate(input);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Formats a "YYYY-MM" key to a human-readable label.
 * @example formatMonthLabel("2025-05") => "May 2025"
 */
export function formatMonthLabel(monthKey: string, locale = "en-US"): string {
  const [year, month] = monthKey.split("-").map(Number);
  const d = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  }).format(d);
}

/**
 * Formats a "YYYY-MM" key to a short label.
 * @example formatMonthLabelShort("2025-05") => "May '25"
 */
export function formatMonthLabelShort(monthKey: string, locale = "en-US"): string {
  const [year, month] = monthKey.split("-").map(Number);
  const d = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat(locale, {
    year: "2-digit",
    month: "short",
  }).format(d);
}

/**
 * Returns a relative time string (e.g. "3 hours ago", "in 2 days").
 */
export function formatRelativeTime(input: DateInput, locale = "en-US"): string {
  const now = Date.now();
  const then = toDate(input).getTime();
  const diffMs = then - now;
  const diffSecs = Math.round(diffMs / 1000);
  const diffMins = Math.round(diffSecs / 60);
  const diffHours = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHours / 24);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (Math.abs(diffSecs) < 60) return rtf.format(diffSecs, "second");
  if (Math.abs(diffMins) < 60) return rtf.format(diffMins, "minute");
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, "hour");
  return rtf.format(diffDays, "day");
}

/**
 * Returns an ISO timestamp string (e.g. for storage).
 */
export function toISOString(input: DateInput): string {
  return toDate(input).toISOString();
}

/**
 * Returns the current month key "YYYY-MM".
 */
export function currentMonthKey(): string {
  return formatMonthKey(new Date());
}
