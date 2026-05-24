/**
 * Hook for managing saved comparison scenarios in localStorage.
 * @author Yassim BEN HADDOU
 */

import { useState, useEffect, useCallback } from "react";
import type { ComparisonFormValues } from "@/features/comparison/hooks/use-comparison";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SavedScenario {
  id: string;
  name: string;
  description?: string;
  formValues: ComparisonFormValues;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

// ---------------------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------------------

const STORAGE_KEY = "cloud-cost-insights:saved-scenarios";

function loadFromStorage(): SavedScenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedScenario[];
  } catch {
    return [];
  }
}

function saveToStorage(scenarios: SavedScenario[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  } catch {
    // Quota exceeded — fail silently
  }
}

function generateId(): string {
  return `scenario-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseSavedScenariosResult {
  scenarios: SavedScenario[];
  save: (name: string, formValues: ComparisonFormValues, description?: string) => SavedScenario;
  remove: (id: string) => void;
  update: (id: string, patch: Partial<Pick<SavedScenario, "name" | "description" | "formValues">>) => void;
  getById: (id: string) => SavedScenario | undefined;
  isEmpty: boolean;
}

export function useSavedScenarios(): UseSavedScenariosResult {
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => loadFromStorage());

  // Sync to localStorage whenever scenarios change
  useEffect(() => {
    saveToStorage(scenarios);
  }, [scenarios]);

  const save = useCallback(
    (name: string, formValues: ComparisonFormValues, description?: string): SavedScenario => {
      const now = new Date().toISOString();
      const scenario: SavedScenario = {
        id: generateId(),
        name,
        description,
        formValues,
        createdAt: now,
        updatedAt: now,
      };
      setScenarios((prev) => [scenario, ...prev]);
      return scenario;
    },
    []
  );

  const remove = useCallback((id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const update = useCallback(
    (
      id: string,
      patch: Partial<Pick<SavedScenario, "name" | "description" | "formValues">>
    ) => {
      setScenarios((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s
        )
      );
    },
    []
  );

  const getById = useCallback(
    (id: string) => scenarios.find((s) => s.id === id),
    [scenarios]
  );

  return {
    scenarios,
    save,
    remove,
    update,
    getById,
    isEmpty: scenarios.length === 0,
  };
}
