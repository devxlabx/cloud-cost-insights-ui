/**
 * Total cost summary card with monthly variation indicator.
 * @author Yassim BEN HADDOU
 */

import { TrendingDown, TrendingUp, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CostSummaryProps {
  totalCost: number;
  currency: string;
  monthlyChange: number;
  lastUpdated: string;
  isLoading?: boolean;
  onRefresh?: () => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoString));
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function CostSummarySkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading cost summary">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
        <div className="h-8 w-8 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="h-9 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-36 animate-pulse rounded bg-muted" />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CostSummary({
  totalCost,
  currency,
  monthlyChange,
  lastUpdated,
  isLoading = false,
  onRefresh,
}: CostSummaryProps) {
  if (isLoading) return <CostSummarySkeleton />;

  const isPositiveChange = monthlyChange > 0;
  const changeAbs = Math.abs(monthlyChange);
  const TrendIcon = isPositiveChange ? TrendingUp : TrendingDown;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Monthly Cost
          </CardTitle>
        </div>
        {onRefresh && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            aria-label="Refresh dashboard data"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>

      <CardContent>
        <p className="text-4xl font-bold tracking-tight">
          {formatCurrency(totalCost, currency)}
        </p>

        <div className="mt-2 flex items-center gap-1.5">
          <TrendIcon
            className={cn(
              "h-4 w-4",
              isPositiveChange ? "text-destructive" : "text-emerald-500"
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              "text-sm font-medium",
              isPositiveChange ? "text-destructive" : "text-emerald-500"
            )}
            aria-label={`${changeAbs}% ${isPositiveChange ? "increase" : "decrease"} vs last month`}
          >
            {isPositiveChange ? "+" : "-"}
            {changeAbs.toFixed(1)}% vs last month
          </span>
        </div>

        <CardDescription className="mt-2 text-xs">
          Last updated: {formatDate(lastUpdated)}
        </CardDescription>
      </CardContent>
    </Card>
  );
}
