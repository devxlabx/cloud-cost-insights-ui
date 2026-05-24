/**
 * Card displaying a single FinOps insight.
 * @author Yassim BEN HADDOU
 */

import { AlertTriangle, Info, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Insight } from "../hooks/use-insights";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface InsightCardProps {
  insight: Insight;
  currency?: string;
  onAction?: (insight: Insight) => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SEVERITY_CONFIG = {
  critical: {
    icon: XCircle,
    border: "border-l-4 border-l-destructive",
    iconClass: "text-destructive",
    bg: "",
  },
  warning: {
    icon: AlertTriangle,
    border: "border-l-4 border-l-yellow-400",
    iconClass: "text-yellow-500",
    bg: "",
  },
  info: {
    icon: Info,
    border: "border-l-4 border-l-blue-400",
    iconClass: "text-blue-500",
    bg: "",
  },
  success: {
    icon: CheckCircle2,
    border: "border-l-4 border-l-emerald-400",
    iconClass: "text-emerald-500",
    bg: "",
  },
} as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function InsightCard({ insight, currency = "USD", onAction }: InsightCardProps) {
  const config = SEVERITY_CONFIG[insight.severity];
  const Icon = config.icon;

  const fmtImpact = insight.impact > 0
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(insight.impact)
    : null;

  return (
    <Card
      className={cn("transition-shadow hover:shadow-sm", config.border)}
      role="article"
      aria-label={`Insight: ${insight.title}`}
    >
      <CardContent className="pt-4">
        <div className="flex items-start gap-3">
          <Icon
            className={cn("mt-0.5 h-5 w-5 shrink-0", config.iconClass)}
            aria-hidden="true"
          />
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold leading-tight">{insight.title}</h3>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs capitalize text-muted-foreground">
                {insight.category}
              </span>
            </div>

            <p className="text-sm text-muted-foreground">{insight.description}</p>

            {fmtImpact && (
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                Potential savings: {fmtImpact}/mo
              </p>
            )}

            {onAction && insight.actionLabel && (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs"
                onClick={() => onAction(insight)}
                aria-label={`${insight.actionLabel} for: ${insight.title}`}
              >
                {insight.actionLabel}
                <ArrowRight className="ml-1 h-3 w-3" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
