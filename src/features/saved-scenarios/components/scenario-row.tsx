/**
 * Single row in the saved-scenarios list.
 * @author Yassim BEN HADDOU
 */

import { Trash2, Clock, Play } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SavedScenario } from "../hooks/use-saved-scenarios";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function formatRelativeDate(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ScenarioRowProps {
  scenario: SavedScenario;
  onLoad?: (scenario: SavedScenario) => void;
  onRemove: (id: string) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ScenarioRow({ scenario, onLoad, onRemove }: ScenarioRowProps) {
  const { formValues } = scenario;

  return (
    <Card
      className="transition-shadow hover:shadow-sm"
      aria-label={`Saved scenario: ${scenario.name}`}
    >
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold">{scenario.name}</p>
            {scenario.description && (
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {scenario.description}
              </p>
            )}
            <div className="flex flex-wrap gap-1">
              {formValues.providers.map((p) => (
                <span key={p} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {p}
                </span>
              ))}
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {formValues.region}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {formValues.currency}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>Saved {formatRelativeDate(scenario.createdAt)}</span>
            </div>
          </div>

          <div className="flex shrink-0 gap-1">
            {onLoad && (
              <Button
                variant="outline"
                size="icon"
                onClick={() => onLoad(scenario)}
                aria-label={`Load scenario: ${scenario.name}`}
                title="Load scenario"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onRemove(scenario.id)}
              aria-label={`Delete scenario: ${scenario.name}`}
              title="Delete scenario"
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
