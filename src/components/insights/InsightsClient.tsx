"use client";

/**
 * Insights page client – loads dashboard data, derives insights, renders panels.
 * @author Yassim BEN HADDOU
 */

import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";
import { useInsights } from "@/features/insights/hooks/use-insights";
import { RecommendationsList } from "@/features/insights/components/recommendations-list";
import { CostAnomalies } from "@/features/insights/components/cost-anomalies";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2Icon, TrendingDownIcon } from "lucide-react";

const OPPORTUNITIES = [
  {
    title: "Spot / Preemptible Instances",
    description:
      "Migrate fault-tolerant batch workloads to Spot (AWS) or Preemptible (GCP) VMs for up to 90% savings.",
    saving: "Up to 90%",
  },
  {
    title: "Multi-Region Load Balancing",
    description:
      "Distribute traffic across cheaper regions during off-peak hours using latency-based routing.",
    saving: "Up to 25%",
  },
  {
    title: "Container Consolidation",
    description:
      "Pack more containers per node using Kubernetes bin-packing to improve utilisation from ~35% to ~70%.",
    saving: "Up to 40%",
  },
];

export function InsightsClient() {
  const { data, isLoading, isError, error } = useDashboardData();
  const { insights, anomalies, totalPotentialSavings } = useInsights(data);

  const fmtSavings = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: data?.currency ?? "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(totalPotentialSavings);

  if (isError && error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        <p className="font-medium">Failed to load insights data</p>
        <p className="mt-1 text-xs opacity-80">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Potential savings banner */}
      {!isLoading && totalPotentialSavings > 0 && (
        <div className="flex items-center gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-6 py-4 dark:border-emerald-800 dark:bg-emerald-950/30">
          <CheckCircle2Icon
            className="size-8 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden
          />
          <div>
            <p className="font-semibold text-emerald-800 dark:text-emerald-200">
              Potential monthly savings identified
            </p>
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {fmtSavings} / month
            </p>
          </div>
        </div>
      )}

      {/* Recommendations */}
      <section aria-labelledby="recommendations-heading">
        <h2 id="recommendations-heading" className="sr-only">
          Recommendations
        </h2>
        <RecommendationsList
          insights={insights}
          totalPotentialSavings={totalPotentialSavings}
          currency={data?.currency ?? "USD"}
          isLoading={isLoading}
        />
      </section>

      {/* Anomalies */}
      <section aria-labelledby="anomalies-heading">
        <h2 id="anomalies-heading" className="sr-only">
          Cost Anomalies
        </h2>
        <CostAnomalies anomalies={anomalies} isLoading={isLoading} />
      </section>

      {/* Opportunities */}
      <section aria-labelledby="opportunities-heading">
        <div className="mb-4 flex items-center gap-2">
          <TrendingDownIcon className="size-5 text-blue-500" aria-hidden />
          <h2 id="opportunities-heading" className="text-xl font-semibold">
            Optimisation Opportunities
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OPPORTUNITIES.map((op) => (
            <Card key={op.title}>
              <CardHeader>
                <CardTitle className="text-base">{op.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{op.description}</p>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {op.saving} cost reduction
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
