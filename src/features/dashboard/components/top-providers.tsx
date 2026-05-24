/**
 * Bar chart of top cloud providers by cost.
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ProviderCost } from "../hooks/use-dashboard-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TopProvidersProps {
  providers: ProviderCost[];
  currency: string;
  isLoading?: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDER_COLORS: Record<string, string> = {
  AWS: "#FF9900",
  GCP: "#4285F4",
  Azure: "#0078D4",
};

const FALLBACK_COLOR = "#8884d8";

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function TopProvidersSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading top providers chart">
      <CardHeader>
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="h-[220px] w-full animate-pulse rounded bg-muted" />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Custom tooltip
// ---------------------------------------------------------------------------

interface TooltipPayloadItem {
  value: number;
  name: string;
  payload: ProviderCost;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  currency: string;
}

function CustomTooltip({ active, payload, currency }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(item.value);

  const changeSign = item.payload.change > 0 ? "+" : "";
  return (
    <div className="rounded-md border bg-background p-2 text-sm shadow-sm">
      <p className="font-semibold">{item.payload.provider}</p>
      <p>{formatted}</p>
      <p className={item.payload.change <= 0 ? "text-emerald-500" : "text-destructive"}>
        {changeSign}{item.payload.change.toFixed(1)}% vs last month
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TopProviders({
  providers,
  currency,
  isLoading = false,
}: TopProvidersProps) {
  if (isLoading) return <TopProvidersSkeleton />;

  if (providers.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Top Providers</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No provider data available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Top Providers</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={providers}
            margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
            role="img"
            aria-label="Bar chart showing cost by cloud provider"
          >
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="provider"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) =>
                new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency,
                  notation: "compact",
                  maximumFractionDigits: 1,
                }).format(v)
              }
            />
            <Tooltip content={<CustomTooltip currency={currency} />} />
            <Bar dataKey="cost" radius={[4, 4, 0, 0]}>
              {providers.map((entry) => (
                <Cell
                  key={entry.provider}
                  fill={PROVIDER_COLORS[entry.provider] ?? FALLBACK_COLOR}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
