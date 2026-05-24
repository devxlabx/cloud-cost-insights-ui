"use client";

/**
 * Searchable, filterable table of cloud regions.
 * @author Yassim BEN HADDOU
 */

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchIcon } from "lucide-react";

export interface RegionRow {
  id: string;
  name: string;
  provider: "AWS" | "Azure" | "GCP";
  country: string;
  continent: string;
  availabilityZones: number;
  availabilityScore: number; // 0-100
}

const STATIC_REGIONS: RegionRow[] = [
  { id: "aws-us-east-1", name: "us-east-1", provider: "AWS", country: "United States", continent: "Americas", availabilityZones: 6, availabilityScore: 99 },
  { id: "aws-us-east-2", name: "us-east-2", provider: "AWS", country: "United States", continent: "Americas", availabilityZones: 3, availabilityScore: 99 },
  { id: "aws-us-west-1", name: "us-west-1", provider: "AWS", country: "United States", continent: "Americas", availabilityZones: 3, availabilityScore: 98 },
  { id: "aws-us-west-2", name: "us-west-2", provider: "AWS", country: "United States", continent: "Americas", availabilityZones: 4, availabilityScore: 99 },
  { id: "aws-eu-west-1", name: "eu-west-1", provider: "AWS", country: "Ireland", continent: "Europe", availabilityZones: 3, availabilityScore: 99 },
  { id: "aws-eu-west-2", name: "eu-west-2", provider: "AWS", country: "United Kingdom", continent: "Europe", availabilityZones: 3, availabilityScore: 98 },
  { id: "aws-eu-central-1", name: "eu-central-1", provider: "AWS", country: "Germany", continent: "Europe", availabilityZones: 3, availabilityScore: 99 },
  { id: "aws-ap-southeast-1", name: "ap-southeast-1", provider: "AWS", country: "Singapore", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 99 },
  { id: "aws-ap-northeast-1", name: "ap-northeast-1", provider: "AWS", country: "Japan", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 99 },
  { id: "aws-ap-south-1", name: "ap-south-1", provider: "AWS", country: "India", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 98 },
  { id: "azure-eastus", name: "eastus", provider: "Azure", country: "United States", continent: "Americas", availabilityZones: 3, availabilityScore: 99 },
  { id: "azure-westus2", name: "westus2", provider: "Azure", country: "United States", continent: "Americas", availabilityZones: 3, availabilityScore: 99 },
  { id: "azure-westeurope", name: "westeurope", provider: "Azure", country: "Netherlands", continent: "Europe", availabilityZones: 3, availabilityScore: 99 },
  { id: "azure-northeurope", name: "northeurope", provider: "Azure", country: "Ireland", continent: "Europe", availabilityZones: 3, availabilityScore: 98 },
  { id: "azure-uksouth", name: "uksouth", provider: "Azure", country: "United Kingdom", continent: "Europe", availabilityZones: 3, availabilityScore: 98 },
  { id: "azure-southeastasia", name: "southeastasia", provider: "Azure", country: "Singapore", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 99 },
  { id: "azure-japaneast", name: "japaneast", provider: "Azure", country: "Japan", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 99 },
  { id: "gcp-us-central1", name: "us-central1", provider: "GCP", country: "United States", continent: "Americas", availabilityZones: 4, availabilityScore: 99 },
  { id: "gcp-us-east1", name: "us-east1", provider: "GCP", country: "United States", continent: "Americas", availabilityZones: 4, availabilityScore: 99 },
  { id: "gcp-europe-west1", name: "europe-west1", provider: "GCP", country: "Belgium", continent: "Europe", availabilityZones: 3, availabilityScore: 99 },
  { id: "gcp-europe-west2", name: "europe-west2", provider: "GCP", country: "United Kingdom", continent: "Europe", availabilityZones: 3, availabilityScore: 98 },
  { id: "gcp-europe-west3", name: "europe-west3", provider: "GCP", country: "Germany", continent: "Europe", availabilityZones: 3, availabilityScore: 98 },
  { id: "gcp-asia-east1", name: "asia-east1", provider: "GCP", country: "Taiwan", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 99 },
  { id: "gcp-asia-northeast1", name: "asia-northeast1", provider: "GCP", country: "Japan", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 99 },
  { id: "gcp-asia-south1", name: "asia-south1", provider: "GCP", country: "India", continent: "Asia Pacific", availabilityZones: 3, availabilityScore: 98 },
];

const ALL_PROVIDERS = ["AWS", "Azure", "GCP"] as const;

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 99
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
      : score >= 97
        ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
        : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${color}`}
    >
      {score}%
    </span>
  );
}

function ProviderBadge({ provider }: { provider: RegionRow["provider"] }) {
  const color: Record<RegionRow["provider"], string> = {
    AWS: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
    Azure: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    GCP: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${color[provider]}`}
    >
      {provider}
    </span>
  );
}

export function RegionsTable() {
  const [search, setSearch] = useState("");
  const [activeProvider, setActiveProvider] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return STATIC_REGIONS.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.continent.toLowerCase().includes(q);
      const matchesProvider =
        activeProvider === "All" || r.provider === activeProvider;
      return matchesSearch && matchesProvider;
    });
  }, [search, activeProvider]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            placeholder="Search regions, countries…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Search regions"
          />
        </div>
        <div role="group" aria-label="Filter by provider" className="flex gap-2">
          {["All", ...ALL_PROVIDERS].map((p) => (
            <Button
              key={p}
              variant={activeProvider === p ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveProvider(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      {/* Count */}
      <p className="text-sm text-muted-foreground">
        Showing {filtered.length} of {STATIC_REGIONS.length} regions
      </p>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Region
                  </th>
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Provider
                  </th>
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Country
                  </th>
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Continent
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    AZs
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-medium"
                    title="Availability score based on historical SLA data"
                  >
                    Avail. Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-muted-foreground"
                    >
                      No regions match your filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b transition-colors hover:bg-muted/40 last:border-0"
                    >
                      <td className="px-4 py-3 font-mono text-xs">{row.name}</td>
                      <td className="px-4 py-3">
                        <ProviderBadge provider={row.provider} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{row.country}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.continent}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {row.availabilityZones}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ScoreBadge score={row.availabilityScore} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
