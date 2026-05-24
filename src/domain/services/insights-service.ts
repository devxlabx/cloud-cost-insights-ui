/**
 * FinOps insights generation from cost data.
 * Analyses cloud cost trends and produces actionable recommendations.
 * @author Yassim BEN HADDOU
 */

import { type CloudCost, type CostBreakdown } from "../models/cloud-cost";
import {
  type Insight,
  type Recommendation,
  type InsightSummary,
  type InsightSeverity,
} from "../models/insight";

const SPIKE_THRESHOLD_PERCENT = 30; // >30% MoM = spike
const OVERSPEND_THRESHOLD_PERCENT = 15; // >15% MoM = overspend
const HIGH_AI_SHARE_PERCENT = 10; // AI > 10% of total = flag

let insightIdCounter = 0;
function nextId(): string {
  return `insight-${++insightIdCounter}-${Date.now()}`;
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

export function generateInsights(data: CloudCost): InsightSummary {
  const insights: Insight[] = [
    ...detectCostSpikes(data),
    ...detectAIGrowth(data),
    ...detectCategoryImbalance(data),
    ...detectRegionOverlap(data),
  ];

  const recommendations: Recommendation[] = [
    ...buildRightsizingRecommendations(data),
    ...buildCommitmentRecommendations(data),
    ...buildStorageOptimizationRecommendations(data),
  ];

  // Sort by severity then savings
  const severityOrder: Record<InsightSeverity, number> = { critical: 0, warning: 1, info: 2 };
  insights.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || b.estimatedSavingsEur - a.estimatedSavingsEur);
  recommendations.sort((a, b) => a.priority - b.priority);

  const totalEstimatedSavingsEur =
    insights.reduce((acc, i) => acc + i.estimatedSavingsEur, 0) +
    recommendations.reduce((acc, r) => acc + r.estimatedSavingsEur, 0);

  return {
    totalInsights: insights.length,
    criticalCount: insights.filter((i) => i.severity === "critical").length,
    warningCount: insights.filter((i) => i.severity === "warning").length,
    infoCount: insights.filter((i) => i.severity === "info").length,
    totalEstimatedSavingsEur,
    topInsights: insights.slice(0, 5),
    topRecommendations: recommendations.slice(0, 5),
    generatedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Insight detectors
// ---------------------------------------------------------------------------

function detectCostSpikes(data: CloudCost): Insight[] {
  const insights: Insight[] = [];

  for (const service of data.byService) {
    if (service.previousEur === 0) continue;
    const change =
      ((service.monthlyEur - service.previousEur) / service.previousEur) * 100;

    if (change >= SPIKE_THRESHOLD_PERCENT) {
      const severity: InsightSeverity = change >= 50 ? "critical" : "warning";
      insights.push({
        id: nextId(),
        type: "cost_spike",
        severity,
        title: `Cost spike: ${service.provider} ${service.service}`,
        description: `${service.provider} ${service.service} costs increased by ${change.toFixed(1)}% MoM (€${service.previousEur.toFixed(0)} → €${service.monthlyEur.toFixed(0)}).`,
        provider: service.provider,
        service: service.service,
        category: service.category,
        estimatedSavingsEur: service.monthlyEur - service.previousEur,
        effort: "medium",
        detectedAt: new Date().toISOString(),
        metadata: { changePct: change, previous: service.previousEur, current: service.monthlyEur },
      });
    } else if (change >= OVERSPEND_THRESHOLD_PERCENT) {
      insights.push({
        id: nextId(),
        type: "overspend",
        severity: "info",
        title: `Overspend: ${service.provider} ${service.service}`,
        description: `${service.provider} ${service.service} costs grew ${change.toFixed(1)}% compared to last month.`,
        provider: service.provider,
        service: service.service,
        category: service.category,
        estimatedSavingsEur: (service.monthlyEur - service.previousEur) * 0.5,
        effort: "low",
        detectedAt: new Date().toISOString(),
        metadata: { changePct: change },
      });
    }
  }

  return insights;
}

function detectAIGrowth(data: CloudCost): Insight[] {
  const aiCategory = data.byCategory.find((c) => c.category === "ai");
  if (!aiCategory || aiCategory.percent < HIGH_AI_SHARE_PERCENT) return [];

  return [
    {
      id: nextId(),
      type: "cost_spike",
      severity: "warning",
      title: "AI/ML workloads represent a significant cost share",
      description: `AI/ML costs account for ${aiCategory.percent.toFixed(1)}% of total spend (€${aiCategory.monthlyEur.toFixed(0)}/month). Review model training schedules and instance reservation.`,
      category: "ai",
      estimatedSavingsEur: aiCategory.monthlyEur * 0.2,
      effort: "medium",
      detectedAt: new Date().toISOString(),
      metadata: { percent: aiCategory.percent },
    },
  ];
}

function detectCategoryImbalance(data: CloudCost): Insight[] {
  const insights: Insight[] = [];
  const computeCategory = data.byCategory.find((c) => c.category === "compute");

  if (computeCategory && computeCategory.percent > 55) {
    insights.push({
      id: nextId(),
      type: "rightsizing",
      severity: "info",
      title: "Compute dominates total spend",
      description: `Compute represents ${computeCategory.percent.toFixed(1)}% of total spend. Consider reserved instances or spot/preemptible VMs to reduce costs.`,
      category: "compute",
      estimatedSavingsEur: computeCategory.monthlyEur * 0.25,
      effort: "medium",
      detectedAt: new Date().toISOString(),
    });
  }

  return insights;
}

function detectRegionOverlap(data: CloudCost): Insight[] {
  // If multiple providers have the same geographic region (e.g. Frankfurt), flag it
  const insights: Insight[] = [];
  const europeRegions = data.byRegion.filter(
    (r) =>
      r.region.includes("eu") ||
      r.region.includes("europe") ||
      r.region.includes("germany")
  );

  const providers = new Set(europeRegions.map((r) => r.provider));
  if (providers.size >= 2) {
    const totalEur = europeRegions.reduce((sum, r) => sum + r.monthlyEur, 0);
    insights.push({
      id: nextId(),
      type: "multi_region_savings",
      severity: "info",
      title: "Multiple providers deployed in European regions",
      description: `${providers.size} providers are running workloads in European regions (total €${totalEur.toFixed(0)}/month). Consolidating to fewer regions may reduce data transfer costs.`,
      estimatedSavingsEur: totalEur * 0.05,
      effort: "high",
      detectedAt: new Date().toISOString(),
      metadata: { providers: Array.from(providers) },
    });
  }

  return insights;
}

// ---------------------------------------------------------------------------
// Recommendation builders
// ---------------------------------------------------------------------------

function buildRightsizingRecommendations(data: CloudCost): Recommendation[] {
  const computeCost =
    data.byCategory.find((c) => c.category === "compute")?.monthlyEur ?? 0;
  if (computeCost < 500) return [];

  return [
    {
      id: `rec-rightsizing-${Date.now()}`,
      category: "rightsizing",
      title: "Rightsize underutilised compute instances",
      description:
        "Analyse CPU and memory utilisation metrics over the last 30 days. Instances consistently below 20% CPU are candidates for a smaller SKU or burstable instance type.",
      impact: "high",
      estimatedSavingsEur: computeCost * 0.18,
      effort: "medium",
      priority: 1,
    },
  ];
}

function buildCommitmentRecommendations(data: CloudCost): Recommendation[] {
  const total = data.totalMonthly;
  if (total < 2000) return [];

  return [
    {
      id: `rec-commitment-${Date.now()}`,
      category: "commitment",
      title: "Purchase reserved instances or savings plans",
      description:
        "For workloads with stable usage, 1-year reserved instances or savings plans can reduce costs by 30–40% compared to on-demand pricing.",
      impact: "high",
      estimatedSavingsEur: total * 0.3,
      effort: "low",
      priority: 2,
    },
  ];
}

function buildStorageOptimizationRecommendations(data: CloudCost): Recommendation[] {
  const storageCost =
    data.byCategory.find((c) => c.category === "storage")?.monthlyEur ?? 0;
  if (storageCost < 200) return [];

  return [
    {
      id: `rec-storage-${Date.now()}`,
      category: "cleanup",
      title: "Enable intelligent storage tiering",
      description:
        "Objects not accessed in 30+ days can be moved to infrequent-access or archive tiers automatically. This can reduce object storage costs by 40–70% for cold data.",
      impact: "medium",
      estimatedSavingsEur: storageCost * 0.35,
      effort: "low",
      priority: 3,
    },
  ];
}

// ---------------------------------------------------------------------------
// Utility: filter insights by provider or service
// ---------------------------------------------------------------------------

export function filterInsights(
  insights: Insight[],
  opts: { provider?: string; service?: string; severity?: InsightSeverity }
): Insight[] {
  return insights.filter((i) => {
    if (opts.provider && i.provider !== opts.provider) return false;
    if (opts.service && i.service !== opts.service) return false;
    if (opts.severity && i.severity !== opts.severity) return false;
    return true;
  });
}

export function getTopSavingsInsights(insights: Insight[], limit = 5): Insight[] {
  return [...insights]
    .sort((a, b) => b.estimatedSavingsEur - a.estimatedSavingsEur)
    .slice(0, limit);
}
