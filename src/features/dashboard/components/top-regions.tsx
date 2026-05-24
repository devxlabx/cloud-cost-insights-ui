/**
 * List of top spending cloud regions.
 * @author Yassim BEN HADDOU
 */

import { MapPin } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { RegionCost } from "../hooks/use-dashboard-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TopRegionsProps {
  regions: RegionCost[];
  currency: string;
  isLoading?: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDER_BADGE: Record<string, string> = {
  AWS: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  GCP: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Azure: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
};

const FALLBACK_BADGE = "bg-muted text-muted-foreground";

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function TopRegionsSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading top regions">
      <CardHeader>
        <div className="h-5 w-28 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-4 w-4 animate-pulse rounded-full bg-muted" />
            <div className="h-4 flex-1 animate-pulse rounded bg-muted" />
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TopRegions({ regions, currency, isLoading = false }: TopRegionsProps) {
  if (isLoading) return <TopRegionsSkeleton />;

  if (regions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Top Regions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No region data available.</p>
        </CardContent>
      </Card>
    );
  }

  const maxCost = regions[0]?.cost ?? 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Top Regions</CardTitle>
      </CardHeader>
      <CardContent>
        <ol aria-label="Top spending regions list" className="space-y-3">
          {regions.map((region, index) => {
            const widthPct = Math.round((region.cost / maxCost) * 100);
            const formatted = new Intl.NumberFormat("en-US", {
              style: "currency",
              currency,
              notation: "compact",
              maximumFractionDigits: 1,
            }).format(region.cost);

            return (
              <li key={`${region.provider}-${region.region}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-medium">{region.region}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded px-1.5 py-0.5 text-xs font-medium",
                        PROVIDER_BADGE[region.provider] ?? FALLBACK_BADGE
                      )}
                    >
                      {region.provider}
                    </span>
                  </div>
                  <span
                    className="shrink-0 text-sm tabular-nums"
                    aria-label={`${formatted} for ${region.region}`}
                  >
                    {formatted}
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuenow={widthPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${region.region} relative spend: ${widthPct}%`}
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
