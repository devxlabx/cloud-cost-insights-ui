/**
 * Comparison service: computes multi-provider cost estimates and ranks them.
 * @author Yassim BEN HADDOU
 */

import {
  calculateComputeCost,
  calculateStorageCost,
  calculateDatabaseCost,
  calculateNetworkCost,
  calculateServerlessCost,
  type CalculationResult,
} from "./cost-calculator";
import { convertCurrency } from "../../lib/formatting/currency";
import { type ComparisonRequest, type ComparisonResult, type ProviderEstimate } from "../models/comparison";
import { type Provider } from "../models/cloud-cost";

const DISCLAIMER =
  "These estimates are for illustrative purposes only and do not reflect official provider pricing. " +
  "Actual costs depend on usage patterns, committed-use discounts, support plans, and other factors.";

/**
 * Runs a full multi-provider comparison for the given request.
 * Accepts an optional rates map (EUR-based) for currency conversion.
 */
export function compareProviders(
  request: ComparisonRequest,
  ratesEurBased?: Record<string, number>
): ComparisonResult {
  const results: CalculationResult[] = request.providers.map((provider) => {
    const region = request.regions?.[provider];
    return calculateForProvider(provider, request, region);
  });

  // Convert all to requested currency
  const estimates: Omit<ProviderEstimate, "isLowest" | "savingsVsHighest" | "savingsVsHighestPercent">[] =
    results.map((r) => {
      const monthlyCost = ratesEurBased
        ? convertCurrency(r.monthlyCostUsd, "USD", request.currency, ratesEurBased)
        : r.monthlyCostUsd; // fallback: treat USD ≈ currency

      return {
        provider: r.provider,
        region: r.region,
        monthlyCost,
        currency: request.currency,
        breakdown: r.breakdown,
      };
    });

  // Rank
  const costs = estimates.map((e) => e.monthlyCost);
  const minCost = Math.min(...costs);
  const maxCost = Math.max(...costs);

  const lowestProvider = estimates.find((e) => e.monthlyCost === minCost)!.provider;
  const highestProvider = estimates.find((e) => e.monthlyCost === maxCost)!.provider;

  const finalEstimates: ProviderEstimate[] = estimates.map((e) => ({
    ...e,
    isLowest: e.monthlyCost === minCost,
    savingsVsHighest: maxCost - e.monthlyCost,
    savingsVsHighestPercent:
      maxCost > 0 ? ((maxCost - e.monthlyCost) / maxCost) * 100 : 0,
  }));

  return {
    request,
    estimates: finalEstimates,
    lowestProvider,
    highestProvider,
    maxSavings: maxCost - minCost,
    maxSavingsPercent: maxCost > 0 ? ((maxCost - minCost) / maxCost) * 100 : 0,
    computedAt: new Date().toISOString(),
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------------------
// Internal dispatcher
// ---------------------------------------------------------------------------

function calculateForProvider(
  provider: Provider,
  req: ComparisonRequest,
  region?: string
): CalculationResult {
  switch (req.category) {
    case "compute":
      return calculateComputeCost(
        provider,
        { vCpus: req.vCpus ?? 2, memoryGb: req.memoryGb ?? 8 },
        region
      );

    case "storage":
      return calculateStorageCost(
        provider,
        { storageGb: req.storageGb ?? 100, egressGb: req.egressGb ?? 0 },
        region
      );

    case "database":
      return calculateDatabaseCost(
        provider,
        { dbVcpus: req.dbVcpus ?? 2, dbStorageGb: req.dbStorageGb ?? 100 },
        region
      );

    case "network":
      return calculateNetworkCost(
        provider,
        { egressGb: req.egressGb ?? 100 },
        region
      );

    case "serverless":
      return calculateServerlessCost(
        provider,
        { requestsMillions: req.requestsMillions ?? 1 },
        region
      );

    default:
      // For unsupported categories fall back to compute
      return calculateComputeCost(
        provider,
        { vCpus: req.vCpus ?? 2, memoryGb: req.memoryGb ?? 8 },
        region
      );
  }
}
