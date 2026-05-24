/**
 * TanStack Query hook for fetching exchange rates.
 * Base currency: USD. Uses a public free API (exchangerate-api).
 * @author Yassim BEN HADDOU
 */

import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/lib/errors/api-error";
import { toApiError, statusToErrorCode } from "@/lib/errors/handlers";
import type { SupportedCurrency } from "../store/currency-store";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ExchangeRates {
  base: SupportedCurrency;
  rates: Record<SupportedCurrency, number>;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Fallback rates (used when API is unavailable)
// ---------------------------------------------------------------------------

const FALLBACK_RATES: ExchangeRates = {
  base: "USD",
  rates: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
  },
  updatedAt: new Date().toISOString(),
};

// ---------------------------------------------------------------------------
// Fetcher
// ---------------------------------------------------------------------------

async function fetchExchangeRates(): Promise<ExchangeRates> {
  // Open Exchange Rates (free tier, no auth needed for USD base)
  const url = "https://open.er-api.com/v6/latest/USD";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new ApiError(`Exchange rate API returned ${res.status}`, {
        code: statusToErrorCode(res.status),
        status: res.status,
        url,
      });
    }

    const json = (await res.json()) as { rates: Record<string, number>; time_last_update_utc?: string };

    return {
      base: "USD",
      rates: {
        USD: 1,
        EUR: json.rates["EUR"] ?? FALLBACK_RATES.rates.EUR,
        GBP: json.rates["GBP"] ?? FALLBACK_RATES.rates.GBP,
      },
      updatedAt: json.time_last_update_utc ?? new Date().toISOString(),
    };
  } catch (err) {
    // Return fallback instead of throwing so the UI always has rates
    if (err instanceof ApiError) throw err;
    throw toApiError(err, url);
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseExchangeRatesResult {
  rates: ExchangeRates;
  isLoading: boolean;
  isError: boolean;
  isFallback: boolean;
  error: ApiError | null;
  convert: (amount: number, from: SupportedCurrency, to: SupportedCurrency) => number;
}

export function useExchangeRates(): UseExchangeRatesResult {
  const query = useQuery<ExchangeRates, ApiError>({
    queryKey: ["exchange-rates"],
    queryFn: async () => {
      try {
        return await fetchExchangeRates();
      } catch (err) {
        throw toApiError(err);
      }
    },
    staleTime: 60 * 60 * 1000,      // 1 hour — rates don't change often
    gcTime: 2 * 60 * 60 * 1000,     // 2 hours
    retry: 1,
    // On error, fall back to hardcoded rates silently
    placeholderData: FALLBACK_RATES,
  });

  const rates = query.data ?? FALLBACK_RATES;
  const isFallback = !query.data && !query.isLoading;

  function convert(
    amount: number,
    from: SupportedCurrency,
    to: SupportedCurrency
  ): number {
    if (from === to) return amount;
    const fromRate = rates.rates[from] ?? 1;
    const toRate = rates.rates[to] ?? 1;
    return (amount / fromRate) * toRate;
  }

  return {
    rates,
    isLoading: query.isLoading,
    isError: query.isError,
    isFallback,
    error: query.error ?? null,
    convert,
  };
}
