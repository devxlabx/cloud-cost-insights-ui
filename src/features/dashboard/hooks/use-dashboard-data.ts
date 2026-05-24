/**
 * TanStack Query hook for fetching dashboard metrics.
 * @author Yassim BEN HADDOU
 */

import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/lib/errors/api-error";
import { toApiError } from "@/lib/errors/handlers";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ProviderCost {
  provider: string;
  cost: number;
  currency: string;
  change: number; // % vs previous period
}

export interface RegionCost {
  region: string;
  provider: string;
  cost: number;
  currency: string;
}

export interface ServiceCost {
  service: string;
  provider: string;
  cost: number;
  currency: string;
}

export interface CategoryBreakdown {
  category: string;
  cost: number;
  percentage: number;
}

export interface DashboardMetrics {
  totalCost: number;
  currency: string;
  monthlyChange: number; // % vs previous month
  topProviders: ProviderCost[];
  topRegions: RegionCost[];
  topServices: ServiceCost[];
  breakdown: CategoryBreakdown[];
  lastUpdated: string; // ISO date string
}

// ---------------------------------------------------------------------------
// Mock data (replaced by real API call when backend is available)
// ---------------------------------------------------------------------------

const MOCK_METRICS: DashboardMetrics = {
  totalCost: 48_320.75,
  currency: "USD",
  monthlyChange: -4.2,
  topProviders: [
    { provider: "AWS", cost: 22_100.0, currency: "USD", change: -2.1 },
    { provider: "GCP", cost: 15_450.5, currency: "USD", change: -7.3 },
    { provider: "Azure", cost: 10_770.25, currency: "USD", change: 1.8 },
  ],
  topRegions: [
    { region: "us-east-1", provider: "AWS", cost: 9_800.0, currency: "USD" },
    { region: "europe-west1", provider: "GCP", cost: 7_200.0, currency: "USD" },
    { region: "eastus", provider: "Azure", cost: 5_600.0, currency: "USD" },
    { region: "us-west-2", provider: "AWS", cost: 4_950.0, currency: "USD" },
    { region: "asia-east1", provider: "GCP", cost: 3_800.0, currency: "USD" },
  ],
  topServices: [
    { service: "EC2", provider: "AWS", cost: 10_200.0, currency: "USD" },
    { service: "BigQuery", provider: "GCP", cost: 6_800.0, currency: "USD" },
    { service: "Azure VM", provider: "Azure", cost: 5_400.0, currency: "USD" },
    { service: "S3", provider: "AWS", cost: 4_200.0, currency: "USD" },
    { service: "Cloud Storage", provider: "GCP", cost: 3_100.0, currency: "USD" },
  ],
  breakdown: [
    { category: "Compute", cost: 24_160.0, percentage: 50 },
    { category: "Storage", cost: 9_664.0, percentage: 20 },
    { category: "Networking", cost: 7_248.0, percentage: 15 },
    { category: "Database", cost: 4_832.0, percentage: 10 },
    { category: "Other", cost: 2_416.75, percentage: 5 },
  ],
  lastUpdated: new Date().toISOString(),
};

async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  // Simulate network latency for development
  await new Promise((resolve) => setTimeout(resolve, 600));
  return MOCK_METRICS;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseDashboardDataResult {
  data: DashboardMetrics | undefined;
  isLoading: boolean;
  isError: boolean;
  error: ApiError | null;
  refetch: () => void;
}

export function useDashboardData(): UseDashboardDataResult {
  const query = useQuery<DashboardMetrics, ApiError>({
    queryKey: ["dashboard", "metrics"],
    queryFn: async () => {
      try {
        return await fetchDashboardMetrics();
      } catch (err) {
        throw toApiError(err);
      }
    },
    staleTime: 5 * 60 * 1000,   // 5 minutes
    gcTime: 10 * 60 * 1000,     // 10 minutes
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error ?? null,
    refetch: query.refetch,
  };
}
