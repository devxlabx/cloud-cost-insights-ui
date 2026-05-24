/**
 * Insight and Recommendation domain models for the FinOps insights feature.
 * @author Yassim BEN HADDOU
 */

import { type Provider, type ServiceCategory } from "./cloud-cost";

export type InsightSeverity = "info" | "warning" | "critical";
export type InsightType =
  | "cost_spike"
  | "overspend"
  | "idle_resource"
  | "rightsizing"
  | "reserved_instance"
  | "storage_optimization"
  | "network_optimization"
  | "multi_region_savings"
  | "provider_switch";

export interface Insight {
  id: string;
  type: InsightType;
  severity: InsightSeverity;
  title: string;
  description: string;
  provider?: Provider;
  service?: string;
  category?: ServiceCategory;
  region?: string;
  /** Estimated monthly savings in EUR if the insight is acted upon */
  estimatedSavingsEur: number;
  /** Effort to implement: low / medium / high */
  effort: "low" | "medium" | "high";
  detectedAt: string; // ISO timestamp
  metadata?: Record<string, unknown>;
}

export type RecommendationCategory =
  | "rightsizing"
  | "commitment"
  | "architecture"
  | "cleanup"
  | "tagging";

export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  /** Estimated monthly savings in EUR */
  estimatedSavingsEur: number;
  effort: "low" | "medium" | "high";
  priority: number; // 1 = highest
  actionUrl?: string;
  provider?: Provider;
  service?: string;
  region?: string;
}

export interface InsightSummary {
  totalInsights: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  totalEstimatedSavingsEur: number;
  topInsights: Insight[];
  topRecommendations: Recommendation[];
  generatedAt: string;
}
