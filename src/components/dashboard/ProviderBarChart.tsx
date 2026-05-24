"use client";

/**
 * Bar chart showing estimated monthly cost per cloud provider.
 * @author Yassim BEN HADDOU
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ProviderCostDatum {
  provider: string;
  cost: number;
}

interface ProviderBarChartProps {
  data: ProviderCostDatum[];
}

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function ProviderBarChart({ data }: ProviderBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="provider"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={48}
        />
        <Tooltip
          formatter={(value: number) => [USD_FORMATTER.format(value), "Est. Cost"]}
          cursor={{ fill: "hsl(var(--muted))" }}
        />
        <Bar
          dataKey="cost"
          fill="hsl(var(--primary))"
          radius={[4, 4, 0, 0]}
          name="Est. Cost"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
