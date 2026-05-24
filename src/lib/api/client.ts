/**
 * Base fetch wrapper with timeout, error mapping, and JSON parsing.
 * @author Yassim BEN HADDOU
 */

import { ApiError } from "../errors/api-error";
import { statusToErrorCode, toApiError } from "../errors/handlers";
import { env } from "../config/env";

export interface FetchOptions extends Omit<RequestInit, "signal"> {
  timeoutMs?: number;
}

/**
 * Fetches a URL and returns the parsed JSON body.
 * Throws an ApiError on network failure, non-2xx status, or parse error.
 */
export async function fetchJson<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const { timeoutMs = env.requestTimeoutMs, ...init } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });

    if (!response.ok) {
      throw new ApiError(
        `HTTP ${response.status}: ${response.statusText}`,
        {
          code: statusToErrorCode(response.status),
          status: response.status,
          url,
        }
      );
    }

    try {
      const data = (await response.json()) as T;
      return data;
    } catch (parseErr) {
      throw new ApiError("Failed to parse JSON response", {
        code: "PARSE_FAILED",
        status: response.status,
        url,
        cause: parseErr,
      });
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw toApiError(err, url);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Builds a URL with query parameters, filtering out undefined/null values.
 */
export function buildUrl(
  base: string,
  params: Record<string, string | number | boolean | null | undefined>
): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}
