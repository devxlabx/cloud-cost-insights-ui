import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  /** Percentage change — positive = up, negative = down */
  trend?: number;
  trendLabel?: string;
  /** Invert trend colouring: e.g. cost going down is good */
  invertTrend?: boolean;
  icon?: React.ReactNode;
  className?: string;
  isLoading?: boolean;
}

function TrendIndicator({
  trend,
  invertTrend,
}: {
  trend: number;
  invertTrend?: boolean;
}) {
  const isPositive = trend > 0;
  const isNeutral = trend === 0;

  // When cost goes down that can be good — "good" direction depends on invertTrend
  const isGood = invertTrend ? !isPositive : isPositive;

  if (isNeutral) {
    return (
      <Badge variant="secondary" className="gap-1 text-xs">
        <Minus className="h-3 w-3" aria-hidden="true" />
        0%
      </Badge>
    );
  }

  return (
    <Badge
      variant={isGood ? "success" : "destructive"}
      className="gap-1 text-xs"
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3" aria-hidden="true" />
      ) : (
        <TrendingDown className="h-3 w-3" aria-hidden="true" />
      )}
      <span aria-label={`${Math.abs(trend)}% ${isPositive ? "increase" : "decrease"}`}>
        {isPositive ? "+" : ""}
        {trend.toFixed(1)}%
      </span>
    </Badge>
  );
}

export function MetricCard({
  title,
  value,
  description,
  trend,
  trendLabel,
  invertTrend = false,
  icon,
  className,
  isLoading = false,
}: MetricCardProps) {
  return (
    <Card className={cn("", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon && (
          <div
            className="h-8 w-8 rounded-md bg-muted flex items-center justify-center text-muted-foreground"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-8 w-32 animate-pulse rounded bg-muted" />
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          </div>
        ) : (
          <>
            <div className="text-2xl font-bold tracking-tight">{value}</div>
            <div className="flex items-center gap-2 mt-1">
              {trend !== undefined && (
                <TrendIndicator trend={trend} invertTrend={invertTrend} />
              )}
              {(description || trendLabel) && (
                <p className="text-xs text-muted-foreground">
                  {trendLabel || description}
                </p>
              )}
            </div>
            {description && trendLabel && (
              <p className="text-xs text-muted-foreground mt-1">
                {description}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
