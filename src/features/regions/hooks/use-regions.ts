/**
 * TanStack Query hook fetching cloud regions with country enrichment.
 * @author Yassim BEN HADDOU
 */

import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/lib/errors/api-error";
import { toApiError } from "@/lib/errors/handlers";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CloudProvider = "AWS" | "GCP" | "Azure";

export interface CloudRegion {
  id: string;
  name: string;
  provider: CloudProvider;
  country: string;
  countryCode: string;
  continent: string;
  latencyMs: number; // estimated latency from EU
  availabilityZones: number;
  monthlyCost: number; // representative compute cost in USD
  currency: string;
}

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const MOCK_REGIONS: CloudRegion[] = [
  {
    id: "us-east-1", name: "US East (N. Virginia)", provider: "AWS",
    country: "United States", countryCode: "US", continent: "North America",
    latencyMs: 85, availabilityZones: 6, monthlyCost: 70.08, currency: "USD",
  },
  {
    id: "eu-west-1", name: "EU West (Ireland)", provider: "AWS",
    country: "Ireland", countryCode: "IE", continent: "Europe",
    latencyMs: 12, availabilityZones: 3, monthlyCost: 78.84, currency: "USD",
  },
  {
    id: "ap-southeast-1", name: "Asia Pacific (Singapore)", provider: "AWS",
    country: "Singapore", countryCode: "SG", continent: "Asia",
    latencyMs: 160, availabilityZones: 3, monthlyCost: 85.41, currency: "USD",
  },
  {
    id: "europe-west1", name: "Europe West 1 (Belgium)", provider: "GCP",
    country: "Belgium", countryCode: "BE", continent: "Europe",
    latencyMs: 8, availabilityZones: 3, monthlyCost: 63.88, currency: "USD",
  },
  {
    id: "us-central1", name: "US Central 1 (Iowa)", provider: "GCP",
    country: "United States", countryCode: "US", continent: "North America",
    latencyMs: 90, availabilityZones: 4, monthlyCost: 61.32, currency: "USD",
  },
  {
    id: "eastus", name: "East US (Virginia)", provider: "Azure",
    country: "United States", countryCode: "US", continent: "North America",
    latencyMs: 88, availabilityZones: 3, monthlyCost: 74.46, currency: "USD",
  },
  {
    id: "westeurope", name: "West Europe (Netherlands)", provider: "Azure",
    country: "Netherlands", countryCode: "NL", continent: "Europe",
    latencyMs: 10, availabilityZones: 3, monthlyCost: 82.94, currency: "USD",
  },
  {
    id: "southeastasia", name: "Southeast Asia (Singapore)", provider: "Azure",
    country: "Singapore", countryCode: "SG", continent: "Asia",
    latencyMs: 162, availabilityZones: 2, monthlyCost: 88.32, currency: "USD",
  },
];

async function fetchRegions(): Promise<CloudRegion[]> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return MOCK_REGIONS;
}

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

export interface RegionsFilter {
  provider?: CloudProvider;
  continent?: string;
  search?: string;
}

function applyFilter(regions: CloudRegion[], filter: RegionsFilter): CloudRegion[] {
  return regions.filter((r) => {
    if (filter.provider && r.provider !== filter.provider) return false;
    if (filter.continent && r.continent !== filter.continent) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      if (
        !r.name.toLowerCase().includes(q) &&
        !r.id.toLowerCase().includes(q) &&
        !r.country.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseRegionsResult {
  regions: CloudRegion[];
  isLoading: boolean;
  isError: boolean;
  error: ApiError | null;
  refetch: () => void;
}

export function useRegions(filter?: RegionsFilter): UseRegionsResult {
  const query = useQuery<CloudRegion[], ApiError>({
    queryKey: ["regions"],
    queryFn: async () => {
      try {
        return await fetchRegions();
      } catch (err) {
        throw toApiError(err);
      }
    },
    staleTime: 15 * 60 * 1000, // 15 minutes (regions rarely change)
    gcTime: 30 * 60 * 1000,
    retry: 2,
  });

  const regions = query.data
    ? filter
      ? applyFilter(query.data, filter)
      : query.data
    : [];

  return {
    regions,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error ?? null,
    refetch: query.refetch,
  };
}
