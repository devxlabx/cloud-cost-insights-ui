/**
 * Displays estimated costs for all selected providers with a comparison chart.
 * @author Yassim BEN HADDOU
 */

"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProviderCard } from "./provider-card";
import type { ComparisonResult as ComparisonResultType } from "../hooks/use-comparison";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ComparisonResultProps {
  result: ComparisonResultType;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDER_COLORS: Record<string, string> = {
  AWS: "#FF9900",
  GCP: "#4285F4",
  Azure: "#0078D4",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ComparisonResult({ result }: ComparisonResultProps) {
  const fmt = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: result.currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);

  const chartData = result.estimates.map((e) => ({
    provider: e.provider,
    cost: e.monthlyCost,
  }));

  return (
    <div className="space-y-6" aria-label="Comparison results">
      {/* Summary banner */}
      {result.potentialSavings > 0 && (
        <div
          className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm dark:border-emerald-800 dark:bg-emerald-900/20"
          role="status"
          aria-live="polite"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <p>
            Switching from{" "}
            <span className="font-semibold">{result.mostExpensive}</span> to{" "}
            <span className="font-semibold">{result.cheapest}</span> could save you{" "}
            <span className="font-bold text-emerald-700 dark:text-emerald-300">
              {fmt(result.potentialSavings)}
            </span>{" "}
            per month.
          </p>
        </div>
      )}

      {/* Bar chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Monthly Cost Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={chartData}
              margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
              role="img"
              aria-label="Bar chart comparing monthly costs across providers"
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="provider" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => fmt(v)}
              />
              <Tooltip
                formatter={(v: number) =>
                  new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: result.currency,
                  }).format(v)
                }
                labelFormatter={(label) => `Provider: ${label}`}
              />
              <Bar dataKey="cost" radius={[4, 4, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.provider}
                    fill={PROVIDER_COLORS[entry.provider] ?? "#8884d8"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Provider cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {result.estimates.map((estimate) => (
          <ProviderCard
            key={estimate.provider}
            estimate={estimate}
            cheapest={result.cheapest}
            mostExpensive={result.mostExpensive}
          />
        ))}
      </div>
    </div>
  );
}
