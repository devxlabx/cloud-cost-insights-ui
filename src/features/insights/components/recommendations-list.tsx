/**
 * List of FinOps recommendations derived from insights.
 * @author Yassim BEN HADDOU
 */

import { Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InsightCard } from "./insight-card";
import type { Insight } from "../hooks/use-insights";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RecommendationsListProps {
  insights: Insight[];
  totalPotentialSavings: number;
  currency?: string;
  isLoading?: boolean;
  onAction?: (insight: Insight) => void;
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function RecommendationsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading recommendations" className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RecommendationsList({
  insights,
  totalPotentialSavings,
  currency = "USD",
  isLoading = false,
  onAction,
}: RecommendationsListProps) {
  if (isLoading) return <RecommendationsSkeleton />;

  const recommendations = insights.filter(
    (i) => i.category === "recommendation" || i.category === "efficiency"
  );

  const fmtSavings = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(totalPotentialSavings);

  return (
    <div className="space-y-4">
      {/* Header with total savings */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" aria-hidden="true" />
          <h2 className="text-sm font-semibold">Recommendations</h2>
        </div>
        {totalPotentialSavings > 0 && (
          <span
            className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
            aria-label={`${fmtSavings} total potential savings per month`}
          >
            Save up to {fmtSavings}/mo
          </span>
        )}
      </div>

      {/* Empty state */}
      {recommendations.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No recommendations at this time. Your infrastructure looks well-optimised!
          </CardContent>
        </Card>
      )}

      {/* Recommendation list */}
      {recommendations.length > 0 && (
        <div
          role="list"
          aria-label="FinOps recommendations"
          className="space-y-3"
        >
          {recommendations.map((insight) => (
            <div key={insight.id} role="listitem">
              <InsightCard
                insight={insight}
                currency={currency}
                onAction={onAction}
              />
            </div>
          ))}
        </div>
      )}

      {/* All insights summary (non-recommendation) */}
      {insights.some((i) => i.category === "cost" || i.category === "anomaly") && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Other alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights
              .filter((i) => i.category === "cost" || i.category === "anomaly")
              .map((insight) => (
                <InsightCard
                  key={insight.id}
                  insight={insight}
                  currency={currency}
                  onAction={onAction}
                />
              ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
