/**
 * Unit tests for the exchange rate API adapter.
 * @author Yassim BEN HADDOU
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchExchangeRates, convertRate } from "@/lib/api/exchange-rate";
import { ApiError } from "@/lib/errors/api-error";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a minimal valid exchange-rate API response. */
function buildApiResponse(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    success: true,
    base: "EUR",
    date: "2025-05-01",
    rates: {
      EUR: 1.0,
      USD: 1.0821,
      GBP: 0.8567,
      CHF: 0.9634,
      JPY: 163.42,
      CAD: 1.4762,
    },
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

// We mock the env module so we can toggle enableRemoteApis easily.
// The object is declared with a mutable property so tests can override it.
vi.mock("@/lib/config/env", () => {
  const mockEnv = {
    enableRemoteApis: true,
    exchangeRateApiUrl: "https://api.exchangerate.host",
    requestTimeoutMs: 8_000,
  };
  return { env: mockEnv };
});

// Mock the low-level fetchJson so we never hit the network.
vi.mock("@/lib/api/client", () => ({
  fetchJson: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Import mocks after vi.mock declarations
// ---------------------------------------------------------------------------

import { env } from "@/lib/config/env";
import { fetchJson } from "@/lib/api/client";

const mockFetchJson = vi.mocked(fetchJson);

// ---------------------------------------------------------------------------
// fetchExchangeRates — remote path
// ---------------------------------------------------------------------------

describe("fetchExchangeRates – remote enabled", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Ensure remote APIs are enabled for this group
    (env as { enableRemoteApis: boolean }).enableRemoteApis = true;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed rates from a successful API response", async () => {
    const apiPayload = buildApiResponse();
    mockFetchJson.mockResolvedValueOnce(apiPayload);

    const result = await fetchExchangeRates("EUR");

    expect(result.isFallback).toBe(false);
    expect(result.base).toBe("EUR");
    expect(result.rates["USD"]).toBeCloseTo(1.0821, 4);
    expect(result.rates["GBP"]).toBeCloseTo(0.8567, 4);
  });

  it("sets isFallback to false on a successful remote call", async () => {
    mockFetchJson.mockResolvedValueOnce(buildApiResponse());
    const result = await fetchExchangeRates();
    expect(result.isFallback).toBe(false);
  });

  it("builds the request URL with the correct base and symbol params", async () => {
    mockFetchJson.mockResolvedValueOnce(buildApiResponse());
    await fetchExchangeRates("USD", ["GBP", "EUR"]);

    const calledUrl: string = mockFetchJson.mock.calls[0]![0] as string;
    expect(calledUrl).toContain("base=USD");
    expect(calledUrl).toContain("symbols=GBP%2CEUR");
  });

  it("falls back to static data when fetchJson throws a network error", async () => {
    mockFetchJson.mockRejectedValueOnce(
      new ApiError("Network request failed", { code: "NETWORK_ERROR" })
    );

    const result = await fetchExchangeRates("EUR");

    expect(result.isFallback).toBe(true);
    expect(result.rates).toHaveProperty("USD");
    expect(result.rates["USD"]).toBeGreaterThan(0);
  });

  it("falls back to static data when the API returns a 429 rate-limit error", async () => {
    mockFetchJson.mockRejectedValueOnce(
      new ApiError("HTTP 429: Too Many Requests", { code: "RATE_LIMITED", status: 429 })
    );

    const result = await fetchExchangeRates("EUR");

    expect(result.isFallback).toBe(true);
  });

  it("falls back when the API response fails Zod validation (unexpected shape)", async () => {
    // Missing the required 'rates' field — schema validation will fail.
    mockFetchJson.mockResolvedValueOnce({ success: true, base: "EUR" });

    const result = await fetchExchangeRates("EUR");

    expect(result.isFallback).toBe(true);
  });

  it("propagates throws that are not ApiError instances if shouldUseFallback covers them", async () => {
    // A plain Error is covered by shouldUseFallback → should still give fallback
    mockFetchJson.mockRejectedValueOnce(new Error("Some unexpected internal error"));

    const result = await fetchExchangeRates("EUR");

    expect(result.isFallback).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// fetchExchangeRates — remote disabled (fallback-only mode)
// ---------------------------------------------------------------------------

describe("fetchExchangeRates – remote disabled", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    (env as { enableRemoteApis: boolean }).enableRemoteApis = false;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    (env as { enableRemoteApis: boolean }).enableRemoteApis = true;
  });

  it("returns fallback data immediately without calling fetchJson", async () => {
    const result = await fetchExchangeRates("EUR");

    expect(mockFetchJson).not.toHaveBeenCalled();
    expect(result.isFallback).toBe(true);
  });

  it("fallback data includes EUR as base", async () => {
    const result = await fetchExchangeRates("EUR");
    expect(result.base).toBe("EUR");
  });

  it("fallback rates contain expected currencies", async () => {
    const result = await fetchExchangeRates("EUR");
    expect(result.rates).toHaveProperty("USD");
    expect(result.rates).toHaveProperty("GBP");
    expect(result.rates).toHaveProperty("EUR");
  });

  it("fallback EUR rate equals 1.0", async () => {
    const result = await fetchExchangeRates("EUR");
    expect(result.rates["EUR"]).toBe(1.0);
  });
});

// ---------------------------------------------------------------------------
// convertRate
// ---------------------------------------------------------------------------

describe("convertRate", () => {
  const rates: Record<string, number> = {
    EUR: 1.0,
    USD: 1.0821,
    GBP: 0.8567,
    JPY: 163.42,
  };

  it("returns 1 when converting a currency to itself", () => {
    expect(convertRate(rates, "USD", "USD")).toBe(1);
    expect(convertRate(rates, "EUR", "EUR")).toBe(1);
  });

  it("converts EUR to USD correctly", () => {
    const rate = convertRate(rates, "EUR", "USD");
    // EUR→USD = rates["USD"] / rates["EUR"] = 1.0821 / 1.0
    expect(rate).toBeCloseTo(1.0821, 4);
  });

  it("converts USD to EUR correctly (inverse)", () => {
    const rate = convertRate(rates, "USD", "EUR");
    // USD→EUR = 1.0 / 1.0821
    expect(rate).toBeCloseTo(1 / 1.0821, 4);
  });

  it("converts USD to GBP correctly", () => {
    const rate = convertRate(rates, "USD", "GBP");
    // USD→GBP = rates["GBP"] / rates["USD"]
    expect(rate).toBeCloseTo(0.8567 / 1.0821, 4);
  });

  it("is case-insensitive for currency codes", () => {
    const upper = convertRate(rates, "EUR", "USD");
    const lower = convertRate(rates, "eur", "usd");
    expect(upper).toBeCloseTo(lower, 6);
  });

  it("throws ApiError when the 'from' currency is unknown", () => {
    expect(() => convertRate(rates, "XYZ", "USD")).toThrow(ApiError);
    expect(() => convertRate(rates, "XYZ", "USD")).toThrow(/unknown currency/i);
  });

  it("throws ApiError when the 'to' currency is unknown", () => {
    expect(() => convertRate(rates, "USD", "XYZ")).toThrow(ApiError);
    expect(() => convertRate(rates, "USD", "XYZ")).toThrow(/unknown currency/i);
  });

  it("throws ApiError with code VALIDATION_FAILED for unknown currency", () => {
    try {
      convertRate(rates, "ABC", "USD");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBe("VALIDATION_FAILED");
    }
  });

  it("produces a valid round-trip (EUR → JPY → EUR ≈ 1)", () => {
    const eurToJpy = convertRate(rates, "EUR", "JPY");
    const jpyToEur = convertRate(rates, "JPY", "EUR");
    expect(eurToJpy * jpyToEur).toBeCloseTo(1.0, 6);
  });
});
