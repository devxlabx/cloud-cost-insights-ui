/**
 * REST Countries API adapter with fallback support.
 * Fetches country data to enrich cloud region information.
 * Falls back to static data/fallback/countries.json when remote is disabled or fails.
 * @author Yassim BEN HADDOU
 */

import { fetchJson } from "./client";
import { env } from "../config/env";
import { CountriesResponseSchema, type Country } from "../validation/schemas";
import { toApiError, shouldUseFallback } from "../errors/handlers";
import { ApiError } from "../errors/api-error";
import fallbackData from "../../data/fallback/countries.json";

const FIELDS = "cca2,name,region,subregion,latlng,flag,capital";

/**
 * Fetches all countries from REST Countries API.
 * Returns an array of Country objects.
 */
export async function fetchAllCountries(): Promise<
  Country[] & { isFallback?: boolean }
> {
  if (!env.enableRemoteApis) {
    return Object.assign(parseFallback(), { isFallback: true });
  }

  const url = `${env.restCountriesApiUrl}/all?fields=${FIELDS}`;

  try {
    const raw = await fetchJson<unknown>(url);
    const parsed = CountriesResponseSchema.safeParse(raw);

    if (!parsed.success) {
      throw new ApiError("Countries response failed validation", {
        code: "VALIDATION_FAILED",
        url,
        cause: parsed.error,
      });
    }

    return Object.assign(parsed.data, { isFallback: false });
  } catch (err) {
    if (shouldUseFallback(err)) {
      console.warn("[countries] Falling back to static data:", toApiError(err).message);
      return Object.assign(parseFallback(), { isFallback: true });
    }
    throw err;
  }
}

/**
 * Fetches a single country by its ISO 3166-1 alpha-2 code (e.g. "DE").
 */
export async function fetchCountryByCode(code: string): Promise<Country | null> {
  if (!env.enableRemoteApis) {
    return findInFallback(code);
  }

  const url = `${env.restCountriesApiUrl}/alpha/${code.toLowerCase()}?fields=${FIELDS}`;

  try {
    // REST Countries returns an array for alpha search
    const raw = await fetchJson<unknown>(url);
    const listResult = CountriesResponseSchema.safeParse(
      Array.isArray(raw) ? raw : [raw]
    );

    if (!listResult.success) {
      throw new ApiError(`Country data for ${code} failed validation`, {
        code: "VALIDATION_FAILED",
        url,
        cause: listResult.error,
      });
    }

    return listResult.data[0] ?? null;
  } catch (err) {
    if (shouldUseFallback(err)) {
      console.warn(`[countries] Falling back to static data for ${code}`);
      return findInFallback(code);
    }
    throw err;
  }
}

/**
 * Builds a lookup map from country code to Country object.
 */
export function buildCountryMap(countries: Country[]): Map<string, Country> {
  return new Map(countries.map((c) => [c.cca2.toUpperCase(), c]));
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

function parseFallback(): Country[] {
  const parsed = CountriesResponseSchema.safeParse(fallbackData);
  if (!parsed.success) {
    throw new Error(
      `Fallback countries.json is invalid: ${parsed.error.message}`
    );
  }
  return parsed.data;
}

function findInFallback(code: string): Country | null {
  const countries = parseFallback();
  return (
    countries.find(
      (c) => c.cca2.toLowerCase() === code.toLowerCase()
    ) ?? null
  );
}
