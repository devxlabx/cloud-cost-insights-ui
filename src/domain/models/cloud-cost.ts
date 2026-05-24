/**
 * Core cloud cost domain models.
 * @author Yassim BEN HADDOU
 */

import { type ProviderKey, type ServiceCategory } from "../../lib/config/constants";

export type Provider = ProviderKey;

export interface Region {
  id: string;
  provider: Provider;
  regionCode: string;
  displayName: string;
  country: string;
  continent: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  availabilityScore: number;
  zones: number;
  services: number;
  pricingTier: "standard" | "premium";
  launchYear: number;
  /** Enriched from REST Countries API */
  countryName?: string;
  flagEmoji?: string;
}

export interface CostBreakdown {
  provider: Provider;
  service: string;
  category: ServiceCategory;
  monthlyEur: number;
  previousEur: number;
  changePercent: number;
  region?: string;
}

export interface CloudCost {
  period: string; // "YYYY-MM"
  currency: string;
  totalMonthly: number;
  previousMonthTotal: number;
  changePercent: number;
  byProvider: Record<Provider, number>;
  byService: CostBreakdown[];
  byRegion: RegionCost[];
  byCategory: CategoryCost[];
  monthlyTrend: MonthlyTrend[];
}

export interface RegionCost {
  provider: Provider;
  region: string;
  monthlyEur: number;
}

export interface CategoryCost {
  category: ServiceCategory;
  monthlyEur: number;
  percent: number;
}

export interface MonthlyTrend {
  month: string; // "YYYY-MM"
  AWS: number;
  Azure: number;
  GCP: number;
}
