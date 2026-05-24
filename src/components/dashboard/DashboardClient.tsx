"use client";

/**
 * Dashboard client – fetches data and renders all dashboard sections.
 * Separated from the Server Component page shell so metadata renders fast.
 * @author Yassim BEN HADDOU
 */

import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";
import { CostSummary } from "@/features/dashboard/components/cost-summary";
import { TopProviders } from "@/features/dashboard/components/top-providers";
import { CostBreakdown } from "@/features/dashboard/components/cost-breakdown";
import { TopRegions } from "@/features/dashboard/components/top-regions";
import { TopServices } from "@/features/dashboard/components/top-services";

export function DashboardClient() {
  const { data, isLoading, isError, error, refetch } = useDashboardData();

  const currency = data?.currency ?? "USD";

  if (isError && error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        <p className="font-medium">Failed to load dashboard data</p>
        <p className="mt-1 text-xs opacity-80">{error.message}</p>
        <button
          onClick={() => refetch()}
          className="mt-2 text-xs underline underline-offset-2"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Summary row */}
      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="sr-only">
          Cost summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CostSummary
            totalCost={data?.totalCost ?? 0}
            currency={currency}
            monthlyChange={data?.monthlyChange ?? 0}
            lastUpdated={data?.lastUpdated ?? new Date().toISOString()}
            isLoading={isLoading}
            onRefresh={refetch}
          />
        </div>
      </section>

      {/* Charts */}
      <section aria-labelledby="charts-heading">
        <h2 id="charts-heading" className="sr-only">
          Cost charts
        </h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <TopProviders
            providers={data?.topProviders ?? []}
            currency={currency}
            isLoading={isLoading}
          />
          <CostBreakdown
            breakdown={data?.breakdown ?? []}
            currency={currency}
            isLoading={isLoading}
          />
        </div>
      </section>

      {/* Lists */}
      <section aria-labelledby="lists-heading">
        <h2 id="lists-heading" className="sr-only">
          Top regions and services
        </h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <TopRegions
            regions={data?.topRegions ?? []}
            currency={currency}
            isLoading={isLoading}
          />
          <TopServices
            services={data?.topServices ?? []}
            currency={currency}
            isLoading={isLoading}
          />
        </div>
      </section>
    </div>
  );
}
