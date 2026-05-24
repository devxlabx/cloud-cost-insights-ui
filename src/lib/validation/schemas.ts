/**
 * Zod schemas for external API responses.
 * @author Yassim BEN HADDOU
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// ExchangeRate API
// ---------------------------------------------------------------------------

export const ExchangeRateResponseSchema = z.object({
  success: z.boolean().optional(),
  base: z.string(),
  date: z.string().optional(),
  rates: z.record(z.string(), z.number()),
  source: z.string().optional(),
});

export type ExchangeRateResponse = z.infer<typeof ExchangeRateResponseSchema>;

// ---------------------------------------------------------------------------
// REST Countries API
// ---------------------------------------------------------------------------

const CountryNameSchema = z.object({
  common: z.string(),
  official: z.string().optional(),
});

export const CountrySchema = z.object({
  cca2: z.string().length(2),
  name: CountryNameSchema,
  region: z.string(),
  subregion: z.string().optional(),
  latlng: z.array(z.number()).length(2).optional(),
  flag: z.string().optional(),
  capital: z.array(z.string()).optional(),
});

export const CountriesResponseSchema = z.array(CountrySchema);

export type Country = z.infer<typeof CountrySchema>;
export type CountriesResponse = z.infer<typeof CountriesResponseSchema>;

// ---------------------------------------------------------------------------
// Fallback data schemas (internal)
// ---------------------------------------------------------------------------

export const FallbackExchangeRateSchema = ExchangeRateResponseSchema;

export const FallbackCountriesSchema = CountriesResponseSchema;

// Region from regions.json
export const FallbackRegionSchema = z.object({
  id: z.string(),
  provider: z.enum(["AWS", "Azure", "GCP"]),
  regionCode: z.string(),
  displayName: z.string(),
  country: z.string(),
  continent: z.string(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  availabilityScore: z.number().min(0).max(100),
  zones: z.number().int().positive(),
  services: z.number().int().positive(),
  pricingTier: z.enum(["standard", "premium"]),
  launchYear: z.number().int(),
});

export const FallbackRegionsSchema = z.array(FallbackRegionSchema);
export type FallbackRegion = z.infer<typeof FallbackRegionSchema>;
