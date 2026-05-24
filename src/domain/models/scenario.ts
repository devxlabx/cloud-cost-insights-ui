/**
 * SavedScenario model for localStorage persistence.
 * @author Yassim BEN HADDOU
 */

import { type ComparisonRequest } from "./comparison";
import { type ComparisonResult } from "./comparison";

export interface SavedScenario {
  /** UUID generated at save time */
  id: string;
  /** User-given label */
  name: string;
  /** ISO timestamp when the scenario was saved */
  savedAt: string;
  /** The original comparison request parameters */
  request: ComparisonRequest;
  /** The comparison results snapshot (may be stale) */
  result?: ComparisonResult;
  /** Optional user notes */
  notes?: string;
  /** Tags for grouping */
  tags?: string[];
}

export interface ScenarioListItem {
  id: string;
  name: string;
  savedAt: string;
  providers: string[];
  category: string;
  lowestProvider?: string;
  estimatedMonthlyCost?: number;
  currency?: string;
}
