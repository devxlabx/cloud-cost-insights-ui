/**
 * Hook that generates FinOps insights from cost data.
 * @author Yassim BEN HADDOU
 */

import { useMemo } from "react";
import type { DashboardMetrics } from "@/features/dashboard/hooks/use-dashboard-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type InsightSeverity = "critical" | "warning" | "info" | "success";
export type InsightCategory = "cost" | "efficiency" | "anomaly" | "recommendation";

export interface Insight {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
  category: InsightCategory;
  impact: number; // estimated USD savings/month
  actionLabel?: string;
}

export interface Anomaly {
  id: string;
  service: string;
  provider: string;
  expectedCost: number;
  actualCost: number;
  deviation: number; // percentage
  currency: string;
}

export interface InsightsResult {
  insights: Insight[];
  anomalies: Anomaly[];
  totalPotentialSavings: number;
}

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

function generateInsights(metrics: DashboardMetrics): InsightsResult {
  const insights: Insight[] = [];
  const anomalies: Anomaly[] = [];

  // 1. Month-over-month increase
  if (metrics.monthlyChange > 5) {
    insights.push({
      id: "insight-cost-increase",
      title: "Cost spike detected",
      description: `Your total cloud spend increased by ${metrics.monthlyChange.toFixed(1)}% this month. Review recent deployments.`,
      severity: "critical",
      category: "cost",
      impact: metrics.totalCost * (metrics.monthlyChange / 100),
      actionLabel: "Review spend",
    });
  }

  // 2. Over-provisioned compute (compute > 55%)
  const computeBreakdown = metrics.breakdown.find((b) => b.category === "Compute");
  if (computeBreakdown && computeBreakdown.percentage > 55) {
    insights.push({
      id: "insight-compute-heavy",
      title: "High compute spend",
      description: `Compute accounts for ${computeBreakdown.percentage}% of your costs. Consider reserved instances or rightsizing.`,
      severity: "warning",
      category: "efficiency",
      impact: computeBreakdown.cost * 0.2,
      actionLabel: "Rightsize resources",
    });
  }

  // 3. Multi-provider diversity bonus
  if (metrics.topProviders.length >= 3) {
    insights.push({
      id: "insight-multi-cloud",
      title: "Multi-cloud detected",
      description: "You're using 3+ cloud providers. A FinOps review could identify redundant services.",
      severity: "info",
      category: "recommendation",
      impact: metrics.totalCost * 0.05,
      actionLabel: "Review overlap",
    });
  }

  // 4. Cost reduction positive signal
  if (metrics.monthlyChange < -3) {
    insights.push({
      id: "insight-cost-down",
      title: "Costs trending down",
      description: `Great work — spending dropped ${Math.abs(metrics.monthlyChange).toFixed(1)}% vs last month.`,
      severity: "success",
      category: "cost",
      impact: 0,
    });
  }

  // 5. Simulated anomalies
  const topService = metrics.topServices[0];
  if (topService) {
    const expectedCost = topService.cost * 0.8;
    const deviation = ((topService.cost - expectedCost) / expectedCost) * 100;
    anomalies.push({
      id: `anomaly-${topService.service}`,
      service: topService.service,
      provider: topService.provider,
      expectedCost,
      actualCost: topService.cost,
      deviation,
      currency: topService.currency,
    });
  }

  const totalPotentialSavings = insights.reduce((sum, i) => sum + i.impact, 0);

  return { insights, anomalies, totalPotentialSavings };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseInsightsResult {
  insights: Insight[];
  anomalies: Anomaly[];
  totalPotentialSavings: number;
  hasData: boolean;
}

export function useInsights(metrics: DashboardMetrics | undefined): UseInsightsResult {
  const result = useMemo<InsightsResult>(() => {
    if (!metrics) {
      return { insights: [], anomalies: [], totalPotentialSavings: 0 };
    }
    return generateInsights(metrics);
  }, [metrics]);

  return {
    ...result,
    hasData: !!metrics,
  };
}
