"use client";

import React from "react";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";

export interface BarChartDataPoint {
  [key: string]: string | number;
}

export interface BarSeries {
  dataKey: string;
  label: string;
  color: string;
}

export interface BarChartProps {
  data: BarChartDataPoint[];
  series: BarSeries[];
  xAxisKey: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  className?: string;
  height?: number;
  layout?: "horizontal" | "vertical";
  showGrid?: boolean;
  showLegend?: boolean;
  stacked?: boolean;
  formatTooltipValue?: (value: number, name: string) => string;
  formatYAxis?: (value: number) => string;
  formatXAxis?: (value: string) => string;
  /** Highlight specific bar indices */
  highlightIndices?: number[];
}

const defaultFormatValue = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export function BarChart({
  data,
  series,
  xAxisKey,
  xAxisLabel,
  yAxisLabel,
  className,
  height = 300,
  layout = "horizontal",
  showGrid = true,
  showLegend = true,
  stacked = false,
  formatTooltipValue,
  formatYAxis = defaultFormatValue,
  formatXAxis,
  highlightIndices,
}: BarChartProps) {
  return (
    <div
      className={cn("w-full", className)}
      role="img"
      aria-label="Bar chart"
    >
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart
          data={data}
          layout={layout}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-border"
              vertical={layout === "vertical"}
              horizontal={layout === "horizontal"}
            />
          )}
          {layout === "horizontal" ? (
            <>
              <XAxis
                dataKey={xAxisKey}
                label={
                  xAxisLabel
                    ? {
                        value: xAxisLabel,
                        position: "insideBottom",
                        offset: -5,
                      }
                    : undefined
                }
                tickFormatter={formatXAxis}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                tickFormatter={formatYAxis}
                label={
                  yAxisLabel
                    ? {
                        value: yAxisLabel,
                        angle: -90,
                        position: "insideLeft",
                      }
                    : undefined
                }
                tick={{ fontSize: 12 }}
                width={80}
              />
            </>
          ) : (
            <>
              <XAxis
                type="number"
                tickFormatter={formatYAxis}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey={xAxisKey}
                tick={{ fontSize: 12 }}
                width={100}
              />
            </>
          )}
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
          {showLegend && series.length > 1 && <Legend />}
          {series.map((s) => (
            <Bar
              key={s.dataKey}
              dataKey={s.dataKey}
              name={s.label}
              fill={s.color}
              stackId={stacked ? "stack" : undefined}
              radius={stacked ? undefined : [4, 4, 0, 0]}
            >
              {highlightIndices &&
                data.map((_entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      highlightIndices.includes(index)
                        ? s.color
                        : `${s.color}88`
                    }
                  />
                ))}
            </Bar>
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
