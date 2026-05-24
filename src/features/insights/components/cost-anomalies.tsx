/**
 * Highlights unusual spending patterns (anomalies).
 * @author Yassim BEN HADDOU
 */

import { TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Anomaly } from "../hooks/use-insights";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CostAnomaliesProps {
  anomalies: Anomaly[];
  isLoading?: boolean;
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function CostAnomaliesSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading anomalies">
      <CardHeader>
        <div className="h-5 w-36 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
        ))}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CostAnomalies({ anomalies, isLoading = false }: CostAnomaliesProps) {
  if (isLoading) return <CostAnomaliesSkeleton />;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-yellow-500" aria-hidden="true" />
          <CardTitle className="text-sm font-medium">Cost Anomalies</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        {anomalies.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No anomalies detected. Spending patterns look normal.
          </p>
        ) : (
          <ul className="space-y-3" aria-label="Cost anomalies list">
            {anomalies.map((anomaly) => {
              const fmtActual = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: anomaly.currency,
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(anomaly.actualCost);

              const fmtExpected = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: anomaly.currency,
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(anomaly.expectedCost);

              const deviationAbs = Math.abs(anomaly.deviation);
              const isOverspend = anomaly.actualCost > anomaly.expectedCost;

              return (
                <li
                  key={anomaly.id}
                  className="rounded-lg border bg-muted/30 p-3"
                  aria-label={`Anomaly for ${anomaly.service}: ${deviationAbs.toFixed(0)}% ${isOverspend ? "overspend" : "underspend"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{anomaly.service}</p>
                      <p className="text-xs text-muted-foreground">{anomaly.provider}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp
                        className={cn(
                          "h-4 w-4",
                          isOverspend ? "text-destructive" : "text-emerald-500"
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          "text-sm font-bold tabular-nums",
                          isOverspend ? "text-destructive" : "text-emerald-500"
                        )}
                      >
                        {isOverspend ? "+" : "-"}{deviationAbs.toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Expected: {fmtExpected}</span>
                    <span>Actual: {fmtActual}</span>
                  </div>

                  {/* Visual deviation bar */}
                  <div
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={Math.min(deviationAbs, 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Deviation: ${deviationAbs.toFixed(0)}%`}
                  >
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isOverspend ? "bg-destructive" : "bg-emerald-500"
                      )}
                      style={{ width: `${Math.min(deviationAbs, 100)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
