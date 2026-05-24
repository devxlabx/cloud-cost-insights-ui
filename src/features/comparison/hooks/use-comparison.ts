/**
 * State and logic for the cloud provider cost comparison feature.
 * @author Yassim BEN HADDOU
 */

import { useState, useCallback } from "react";
import { toApiError } from "@/lib/errors/handlers";
import { ApiError } from "@/lib/errors/api-error";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SupportedCurrency = "USD" | "EUR" | "GBP";
export type ResourceType = "compute" | "storage" | "database" | "networking";
export type CloudProvider = "AWS" | "GCP" | "Azure";

export interface ComparisonFormValues {
  providers: CloudProvider[];
  region: string;
  resourceType: ResourceType;
  usageHours: number;
  currency: SupportedCurrency;
}

export interface ProviderEstimate {
  provider: CloudProvider;
  monthlyCost: number;
  hourlyCost: number;
  currency: SupportedCurrency;
  breakdown: { label: string; cost: number }[];
}

export interface ComparisonResult {
  estimates: ProviderEstimate[];
  cheapest: CloudProvider;
  mostExpensive: CloudProvider;
  potentialSavings: number;
  currency: SupportedCurrency;
}

// ---------------------------------------------------------------------------
// Mock pricing engine (replace with real API)
// ---------------------------------------------------------------------------

const BASE_HOURLY: Record<ResourceType, Record<CloudProvider, number>> = {
  compute:    { AWS: 0.096, GCP: 0.084, Azure: 0.102 },
  storage:    { AWS: 0.023, GCP: 0.020, Azure: 0.025 },
  database:   { AWS: 0.138, GCP: 0.122, Azure: 0.145 },
  networking: { AWS: 0.09,  GCP: 0.08,  Azure: 0.095 },
};

const REGION_MULTIPLIER: Record<string, number> = {
  "us-east-1": 1.0,
  "us-west-2": 1.05,
  "eu-west-1": 1.12,
  "eu-central-1": 1.15,
  "ap-southeast-1": 1.2,
};

const CURRENCY_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

async function computeEstimates(
  values: ComparisonFormValues
): Promise<ComparisonResult> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const multiplier = REGION_MULTIPLIER[values.region] ?? 1.1;
  const rate = CURRENCY_RATES[values.currency];

  const estimates: ProviderEstimate[] = values.providers.map((provider) => {
    const baseHourly = (BASE_HOURLY[values.resourceType][provider] ?? 0.1) * multiplier;
    const hourlyCost = baseHourly * rate;
    const monthlyCost = hourlyCost * values.usageHours;

    return {
      provider,
      hourlyCost,
      monthlyCost,
      currency: values.currency,
      breakdown: [
        { label: "Base compute", cost: monthlyCost * 0.65 },
        { label: "Network egress", cost: monthlyCost * 0.2 },
        { label: "Storage", cost: monthlyCost * 0.15 },
      ],
    };
  });

  const sorted = [...estimates].sort((a, b) => a.monthlyCost - b.monthlyCost);
  const cheapest = sorted[0]?.provider ?? values.providers[0]!;
  const mostExpensive = sorted[sorted.length - 1]?.provider ?? values.providers[0]!;
  const potentialSavings =
    (sorted[sorted.length - 1]?.monthlyCost ?? 0) - (sorted[0]?.monthlyCost ?? 0);

  return { estimates, cheapest, mostExpensive, potentialSavings, currency: values.currency };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseComparisonResult {
  result: ComparisonResult | null;
  isLoading: boolean;
  error: ApiError | null;
  compare: (values: ComparisonFormValues) => Promise<void>;
  reset: () => void;
}

export function useComparison(): UseComparisonResult {
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const compare = useCallback(async (values: ComparisonFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await computeEstimates(values);
      setResult(data);
    } catch (err) {
      setError(toApiError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, isLoading, error, compare, reset };
}
