/**
 * Card showing details for a single cloud region.
 * @author Yassim BEN HADDOU
 */

import { Wifi, Layers, DollarSign, Globe } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CloudRegion } from "../hooks/use-regions";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RegionCardProps {
  region: CloudRegion;
  className?: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDER_BADGE: Record<string, string> = {
  AWS: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  GCP: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Azure: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
};

function latencyLabel(ms: number): { label: string; color: string } {
  if (ms <= 20) return { label: "Excellent", color: "text-emerald-500" };
  if (ms <= 60) return { label: "Good", color: "text-yellow-500" };
  if (ms <= 120) return { label: "Fair", color: "text-orange-500" };
  return { label: "High", color: "text-destructive" };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RegionCard({ region, className }: RegionCardProps) {
  const latency = latencyLabel(region.latencyMs);
  const fmtCost = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: region.currency,
    minimumFractionDigits: 2,
  }).format(region.monthlyCost);

  return (
    <Card
      className={cn("transition-shadow hover:shadow-md", className)}
      aria-label={`${region.name} — ${region.provider}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate text-sm font-semibold">{region.name}</CardTitle>
            <CardDescription className="font-mono text-xs">{region.id}</CardDescription>
          </div>
          <span
            className={cn(
              "shrink-0 rounded px-2 py-0.5 text-xs font-medium",
              PROVIDER_BADGE[region.provider] ?? "bg-muted text-muted-foreground"
            )}
          >
            {region.provider}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted-foreground">Location</dt>
              <dd className="text-sm font-medium">
                {region.country} ({region.countryCode})
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Wifi className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted-foreground">Latency (EU)</dt>
              <dd className={cn("text-sm font-medium", latency.color)}>
                {region.latencyMs} ms — {latency.label}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted-foreground">Zones</dt>
              <dd className="text-sm font-medium">{region.availabilityZones} AZs</dd>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <DollarSign className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted-foreground">Est. cost/mo</dt>
              <dd className="text-sm font-medium tabular-nums">{fmtCost}</dd>
            </div>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
