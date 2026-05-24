/**
 * Filterable table/grid of cloud regions.
 * @author Yassim BEN HADDOU
 */

"use client";

import { useState } from "react";
import { Search, AlertTriangle } from "lucide-react";
import { useRegions } from "../hooks/use-regions";
import { RegionCard } from "./region-card";
import type { CloudProvider, RegionsFilter } from "../hooks/use-regions";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

const PROVIDERS: CloudProvider[] = ["AWS", "GCP", "Azure"];
const CONTINENTS = ["North America", "Europe", "Asia"];

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function RegionListSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading regions"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RegionList() {
  const [filter, setFilter] = useState<RegionsFilter>({});
  const { regions, isLoading, isError, error } = useRegions(filter);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setFilter((prev) => ({ ...prev, search: e.target.value || undefined }));
  }

  function handleProvider(provider: CloudProvider | "") {
    setFilter((prev) => ({ ...prev, provider: provider || undefined }));
  }

  function handleContinent(continent: string | "") {
    setFilter((prev) => ({ ...prev, continent: continent || undefined }));
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search regions…"
            onChange={handleSearch}
            className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Search regions"
          />
        </div>

        <select
          onChange={(e) => handleProvider(e.target.value as CloudProvider | "")}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label="Filter by provider"
        >
          <option value="">All providers</option>
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          onChange={(e) => handleContinent(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label="Filter by continent"
        >
          <option value="">All continents</option>
          {CONTINENTS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Count */}
      {!isLoading && !isError && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {regions.length} region{regions.length !== 1 ? "s" : ""} found
        </p>
      )}

      {/* Error */}
      {isError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error?.message ?? "Failed to load regions. Please try again."}
        </div>
      )}

      {/* Loading */}
      {isLoading && <RegionListSkeleton />}

      {/* Empty */}
      {!isLoading && !isError && regions.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No regions match your filters.
        </p>
      )}

      {/* Grid */}
      {!isLoading && !isError && regions.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
          {regions.map((region) => (
            <div key={`${region.provider}-${region.id}`} role="listitem">
              <RegionCard region={region} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
