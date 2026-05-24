/**
 * List of top services by cost.
 * @author Yassim BEN HADDOU
 */

import { Layers } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ServiceCost } from "../hooks/use-dashboard-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TopServicesProps {
  services: ServiceCost[];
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

function TopServicesSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading top services">
      <CardHeader>
        <div className="h-5 w-28 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-4 w-4 animate-pulse rounded bg-muted" />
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

export function TopServices({ services, currency, isLoading = false }: TopServicesProps) {
  if (isLoading) return <TopServicesSkeleton />;

  if (services.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Top Services</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No service data available.</p>
        </CardContent>
      </Card>
    );
  }

  const maxCost = services[0]?.cost ?? 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Top Services</CardTitle>
      </CardHeader>
      <CardContent>
        <ol aria-label="Top cloud services by cost" className="space-y-3">
          {services.map((service) => {
            const widthPct = Math.round((service.cost / maxCost) * 100);
            const formatted = new Intl.NumberFormat("en-US", {
              style: "currency",
              currency,
              notation: "compact",
              maximumFractionDigits: 1,
            }).format(service.cost);

            return (
              <li key={`${service.provider}-${service.service}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Layers
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-medium">{service.service}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded px-1.5 py-0.5 text-xs font-medium",
                        PROVIDER_BADGE[service.provider] ?? FALLBACK_BADGE
                      )}
                    >
                      {service.provider}
                    </span>
                  </div>
                  <span
                    className="shrink-0 text-sm tabular-nums"
                    aria-label={`${formatted} for ${service.service}`}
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
                  aria-label={`${service.service} relative spend: ${widthPct}%`}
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
