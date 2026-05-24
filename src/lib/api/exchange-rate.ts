/**
 * ExchangeRate API adapter with fallback support.
 * Uses exchangerate.host to fetch live EUR-based rates.
 * Falls back to static data/fallback/exchange-rates.json when remote is disabled or fails.
 * @author Yassim BEN HADDOU
 */

import { fetchJson } from "./client";
import { env } from "../config/env";
import { ExchangeRateResponseSchema, type ExchangeRateResponse } from "../validation/schemas";
import { toApiError, shouldUseFallback } from "../errors/handlers";
import { ApiError } from "../errors/api-error";
import fallbackData from "../../data/fallback/exchange-rates.json";

/**
 * Fetches the latest exchange rates with EUR as base.
 *
 * Remote: GET https://api.exchangerate.host/latest?base=EUR&symbols=USD,GBP,...
 * Fallback: static JSON file
 */
export async function fetchExchangeRates(
  baseCurrency = "EUR",
  symbols?: string[]
): Promise<ExchangeRateResponse & { isFallback: boolean }> {
  if (!env.enableRemoteApis) {
    return { ...parseFallback(), isFallback: true };
  }

  const url = buildExchangeRateUrl(baseCurrency, symbols);

  try {
    const raw = await fetchJson<unknown>(url);
    const parsed = ExchangeRateResponseSchema.safeParse(raw);

    if (!parsed.success) {
      throw new ApiError("Exchange rate response failed validation", {
        code: "VALIDATION_FAILED",
        url,
        cause: parsed.error,
      });
    }

    return { ...parsed.data, isFallback: false };
  } catch (err) {
    if (shouldUseFallback(err)) {
      console.warn("[exchange-rate] Falling back to static data:", toApiError(err).message);
      return { ...parseFallback(), isFallback: true };
    }
    throw err;
  }
}

/**
 * Returns a single conversion rate from one currency to another.
 * Requires rates to be relative to the same base.
 */
export function convertRate(
  rates: Record<string, number>,
  from: string,
  to: string
): number {
  const fromRate = rates[from.toUpperCase()];
  const toRate = rates[to.toUpperCase()];

  if (!fromRate || !toRate) {
    throw new ApiError(`Unknown currency: ${!fromRate ? from : to}`, {
      code: "VALIDATION_FAILED",
    });
  }

  // rates are EUR-based: EUR -> X = rates[X]
  // from -> to = rates[to] / rates[from]
  return toRate / fromRate;
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

function buildExchangeRateUrl(base: string, symbols?: string[]): string {
  const baseUrl = `${env.exchangeRateApiUrl}/latest`;
  const params = new URLSearchParams({ base: base.toUpperCase() });
  if (symbols && symbols.length > 0) {
    params.set("symbols", symbols.join(","));
  }
  return `${baseUrl}?${params.toString()}`;
}

function parseFallback(): ExchangeRateResponse {
  const parsed = ExchangeRateResponseSchema.safeParse(fallbackData);
  if (!parsed.success) {
    // Fallback file must always be valid — this is a developer error
    throw new Error(
      `Fallback exchange-rates.json is invalid: ${parsed.error.message}`
    );
  }
  return parsed.data;
}
