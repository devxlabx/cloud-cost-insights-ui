/**
 * Card showing a single provider's cost estimate.
 * @author Yassim BEN HADDOU
 */

import { Trophy } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProviderEstimate, CloudProvider } from "../hooks/use-comparison";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ProviderCardProps {
  estimate: ProviderEstimate;
  cheapest: CloudProvider;
  mostExpensive: CloudProvider;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDER_ACCENT: Record<string, string> = {
  AWS: "border-l-4 border-l-orange-400",
  GCP: "border-l-4 border-l-blue-400",
  Azure: "border-l-4 border-l-sky-400",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ProviderCard({ estimate, cheapest, mostExpensive }: ProviderCardProps) {
  const isCheapest = estimate.provider === cheapest;
  const isMostExpensive = estimate.provider === mostExpensive;

  const fmt = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: estimate.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(amount);

  return (
    <Card
      className={cn(
        "relative transition-shadow hover:shadow-md",
        PROVIDER_ACCENT[estimate.provider]
      )}
      aria-label={`${estimate.provider} cost estimate`}
    >
      {isCheapest && (
        <div
          className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
          aria-label="Cheapest option"
        >
          <Trophy className="h-3 w-3" aria-hidden="true" />
          Best value
        </div>
      )}
      {isMostExpensive && !isCheapest && (
        <div className="absolute right-3 top-3 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          Highest cost
        </div>
      )}

      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold">{estimate.provider}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <p className="text-3xl font-bold tracking-tight">
            {fmt(estimate.monthlyCost)}
          </p>
          <p className="text-sm text-muted-foreground">per month</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            {fmt(estimate.hourlyCost)} / hour
          </p>
        </div>

        {/* Cost breakdown */}
        <div className="space-y-1.5 border-t pt-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Breakdown
          </p>
          {estimate.breakdown.map((item) => (
            <div key={item.label} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="tabular-nums">{fmt(item.cost)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
