"use client";

import React from "react";
import {
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { cn } from "@/lib/utils";

export interface AreaChartDataPoint {
  [key: string]: string | number;
}

export interface AreaSeries {
  dataKey: string;
  label: string;
  color: string;
  fillOpacity?: number;
}

export interface AreaChartProps {
  data: AreaChartDataPoint[];
  series: AreaSeries[];
  xAxisKey: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  className?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  formatTooltipValue?: (value: number, name: string) => string;
  formatYAxis?: (value: number) => string;
  formatXAxis?: (value: string) => string;
}

const defaultFormatValue = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export function AreaChart({
  data,
  series,
  xAxisKey,
  xAxisLabel,
  yAxisLabel,
  className,
  height = 300,
  showGrid = true,
  showLegend = true,
  formatTooltipValue,
  formatYAxis = defaultFormatValue,
  formatXAxis,
}: AreaChartProps) {
  return (
    <div className={cn("w-full", className)} aria-label="Area chart">
      <ResponsiveContainer width="100%" height={height}>
        <RechartsAreaChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            {series.map((s) => (
              <linearGradient
                key={s.dataKey}
                id={`gradient-${s.dataKey}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={s.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          )}
          <XAxis
            dataKey={xAxisKey}
            label={
              xAxisLabel
                ? { value: xAxisLabel, position: "insideBottom", offset: -5 }
                : undefined
            }
            tickFormatter={formatXAxis}
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <YAxis
            tickFormatter={formatYAxis}
            label={
              yAxisLabel
                ? { value: yAxisLabel, angle: -90, position: "insideLeft" }
                : undefined
            }
            tick={{ fontSize: 12 }}
            width={80}
            className="text-muted-foreground"
          />
          <Tooltip
            formatter={
              formatTooltipValue
                ? (value: number, name: string) => [
                    formatTooltipValue(value, name),
                    name,
                  ]
                : (value: number, name: string) => [
                    defaultFormatValue(value),
                    name,
                  ]
            }
            contentStyle={{
              backgroundColor: "hsl(var(--popover))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
              color: "hsl(var(--popover-foreground))",
            }}
          />
          {showLegend && <Legend />}
          {series.map((s) => (
            <Area
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#gradient-${s.dataKey})`}
              fillOpacity={s.fillOpacity ?? 1}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}
