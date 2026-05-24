/**
 * List of saved comparison scenarios.
 * @author Yassim BEN HADDOU
 */

"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useSavedScenarios } from "../hooks/use-saved-scenarios";
import { ScenarioRow } from "./scenario-row";
import type { SavedScenario } from "../hooks/use-saved-scenarios";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ScenarioListProps {
  onLoad?: (scenario: SavedScenario) => void;
  className?: string;
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyScenarios() {
  return (
    <Card>
      <CardContent className="py-10 text-center">
        <p className="text-sm font-medium text-muted-foreground">No saved scenarios yet.</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Run a comparison and save it to quickly reload your settings.
        </p>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ScenarioList({ onLoad, className }: ScenarioListProps) {
  const { scenarios, remove, isEmpty } = useSavedScenarios();

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">
          Saved Scenarios
          {!isEmpty && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              ({scenarios.length})
            </span>
          )}
        </h2>
      </div>

      {isEmpty ? (
        <EmptyScenarios />
      ) : (
        <ul role="list" aria-label="Saved scenarios" className="space-y-3">
          {scenarios.map((scenario) => (
            <li key={scenario.id} role="listitem">
              <ScenarioRow
                scenario={scenario}
                onLoad={onLoad}
                onRemove={remove}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
