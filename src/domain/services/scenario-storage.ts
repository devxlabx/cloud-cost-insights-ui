/**
 * localStorage operations for saved comparison scenarios.
 * Handles serialisation, versioning, and error recovery.
 * @author Yassim BEN HADDOU
 */

import { LOCAL_STORAGE_KEYS } from "../../lib/config/constants";
import { type SavedScenario, type ScenarioListItem } from "../models/scenario";
import { type ComparisonRequest, type ComparisonResult } from "../models/comparison";

const STORAGE_KEY = LOCAL_STORAGE_KEYS.savedScenarios;
const MAX_SCENARIOS = 50;

// ---------------------------------------------------------------------------
// CRUD operations
// ---------------------------------------------------------------------------

/**
 * Returns all saved scenarios, sorted by savedAt descending.
 */
export function listScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return (parsed as SavedScenario[]).sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
    );
  } catch {
    console.warn("[scenario-storage] Failed to read scenarios, resetting.");
    return [];
  }
}

/**
 * Returns a single scenario by id, or null if not found.
 */
export function getScenario(id: string): SavedScenario | null {
  return listScenarios().find((s) => s.id === id) ?? null;
}

/**
 * Saves a new scenario. Enforces MAX_SCENARIOS limit by removing oldest.
 */
export function saveScenario(
  name: string,
  request: ComparisonRequest,
  result?: ComparisonResult,
  options: { notes?: string; tags?: string[] } = {}
): SavedScenario {
  const scenario: SavedScenario = {
    id: generateId(),
    name: name.trim() || "Unnamed scenario",
    savedAt: new Date().toISOString(),
    request,
    result,
    notes: options.notes,
    tags: options.tags,
  };

  const existing = listScenarios();
  const updated = [scenario, ...existing].slice(0, MAX_SCENARIOS);
  persist(updated);
  return scenario;
}

/**
 * Updates the name or notes of an existing scenario.
 */
export function updateScenario(
  id: string,
  patch: Partial<Pick<SavedScenario, "name" | "notes" | "tags">>
): SavedScenario | null {
  const scenarios = listScenarios();
  const index = scenarios.findIndex((s) => s.id === id);
  if (index === -1) return null;

  const updated = { ...scenarios[index], ...patch };
  scenarios[index] = updated;
  persist(scenarios);
  return updated;
}

/**
 * Deletes a scenario by id. Returns true if found and deleted.
 */
export function deleteScenario(id: string): boolean {
  const scenarios = listScenarios();
  const filtered = scenarios.filter((s) => s.id !== id);
  if (filtered.length === scenarios.length) return false;
  persist(filtered);
  return true;
}

/**
 * Deletes all saved scenarios.
 */
export function clearAllScenarios(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore – browser may block localStorage
  }
}

// ---------------------------------------------------------------------------
// Derived views
// ---------------------------------------------------------------------------

/**
 * Returns a lightweight list view of all scenarios (no full result payload).
 */
export function listScenarioItems(): ScenarioListItem[] {
  return listScenarios().map((s) => ({
    id: s.id,
    name: s.name,
    savedAt: s.savedAt,
    providers: s.request.providers,
    category: s.request.category,
    lowestProvider: s.result?.lowestProvider,
    estimatedMonthlyCost: s.result?.estimates.find(
      (e) => e.provider === s.result?.lowestProvider
    )?.monthlyCost,
    currency: s.request.currency,
  }));
}

/**
 * Returns the number of saved scenarios.
 */
export function countScenarios(): number {
  return listScenarios().length;
}

/**
 * Returns true if localStorage is available in this environment.
 */
export function isStorageAvailable(): boolean {
  try {
    const key = "__test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

function persist(scenarios: SavedScenario[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  } catch (e) {
    console.error("[scenario-storage] Failed to persist scenarios:", e);
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
