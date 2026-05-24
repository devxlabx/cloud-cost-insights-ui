/**
 * Pie chart showing cost breakdown by category.
 * @author Yassim BEN HADDOU
 */

"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CategoryBreakdown } from "../hooks/use-dashboard-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CostBreakdownProps {
  breakdown: CategoryBreakdown[];
  currency: string;
  isLoading?: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const CATEGORY_COLORS = [
  "#6366f1", // Compute – indigo
  "#22c55e", // Storage – green
  "#f59e0b", // Networking – amber
  "#3b82f6", // Database – blue
  "#a1a1aa", // Other – zinc
];

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function CostBreakdownSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading cost breakdown chart">
      <CardHeader>
        <div className="h-5 w-36 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="mx-auto h-[240px] w-full animate-pulse rounded-full bg-muted" />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Custom tooltip
// ---------------------------------------------------------------------------

interface TooltipPayloadEntry {
  name: string;
  value: number;
  payload: CategoryBreakdown;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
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

  return (
    <div className="rounded-md border bg-background p-2 text-sm shadow-sm">
      <p className="font-semibold">{item.payload.category}</p>
      <p>{formatted}</p>
      <p className="text-muted-foreground">{item.payload.percentage}% of total</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CostBreakdown({ breakdown, currency, isLoading = false }: CostBreakdownProps) {
  if (isLoading) return <CostBreakdownSkeleton />;

  if (breakdown.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Cost by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No breakdown data available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Cost by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart role="img" aria-label="Pie chart of cloud cost by category">
            <Pie
              data={breakdown}
              dataKey="cost"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={80}
              innerRadius={44}
              paddingAngle={2}
            >
              {breakdown.map((entry, index) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                  aria-label={`${entry.category}: ${entry.percentage}%`}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip currency={currency} />} />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-xs text-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
