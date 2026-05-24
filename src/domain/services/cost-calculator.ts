/**
 * Pure cost calculation engine using simulated pricing data.
 * Formulas: hours * rate, GB * rate, requests * rate, etc.
 * @author Yassim BEN HADDOU
 */

import pricingData from "../../data/fallback/pricing.json";
import { HOURS_PER_MONTH } from "../../lib/config/constants";
import { type Provider } from "../models/cloud-cost";
import { type CostLineItem } from "../models/comparison";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ComputeInput {
  vCpus: number;
  memoryGb: number;
  instanceType?: "standard" | "compute_optimized" | "memory_optimized";
}

export interface StorageInput {
  storageGb: number;
  type?: "object" | "block_ssd" | "block_hdd";
  egressGb?: number;
}

export interface DatabaseInput {
  dbVcpus: number;
  dbStorageGb: number;
  type?: "relational" | "nosql" | "cache";
}

export interface NetworkInput {
  egressGb: number;
  cdnGb?: number;
  loadBalancerHours?: number;
}

export interface ServerlessInput {
  requestsMillions: number;
  avgDurationMs?: number;
  memoryMb?: number;
}

export interface CalculationResult {
  provider: Provider;
  region: string;
  monthlyCostUsd: number;
  breakdown: CostLineItem[];
}

// ---------------------------------------------------------------------------
// Pricing access helpers
// ---------------------------------------------------------------------------

type PricingMap = typeof pricingData;
type ProviderPricing = PricingMap["AWS"];

function getProviderPricing(provider: Provider): ProviderPricing {
  return pricingData[provider] as ProviderPricing;
}

function getRegionMultiplier(provider: Provider, regionCode: string): number {
  const multipliers = pricingData[provider].region_multipliers as Record<string, number>;
  return multipliers[regionCode] ?? 1.1; // unknown regions cost 10% more
}

function defaultRegion(provider: Provider): string {
  const defaults: Record<Provider, string> = {
    AWS: "us-east-1",
    Azure: "eastus",
    GCP: "us-central1",
  };
  return defaults[provider];
}

// ---------------------------------------------------------------------------
// Compute
// ---------------------------------------------------------------------------

export function calculateComputeCost(
  provider: Provider,
  input: ComputeInput,
  regionCode?: string
): CalculationResult {
  const region = regionCode ?? defaultRegion(provider);
  const pricing = getProviderPricing(provider);
  const multiplier = getRegionMultiplier(provider, region);
  const instanceType = input.instanceType ?? "standard";

  const cpuRate = pricing.compute[instanceType].cpu_per_hour * multiplier;
  const memRate = pricing.compute[instanceType].memory_gb_per_hour * multiplier;

  const cpuCost = input.vCpus * cpuRate * HOURS_PER_MONTH;
  const memCost = input.memoryGb * memRate * HOURS_PER_MONTH;
  const total = cpuCost + memCost;

  const breakdown: CostLineItem[] = [
    {
      label: "vCPU hours",
      quantity: input.vCpus * HOURS_PER_MONTH,
      unit: "vCPU-hour",
      unitPrice: cpuRate,
      total: cpuCost,
    },
    {
      label: "Memory GB-hours",
      quantity: input.memoryGb * HOURS_PER_MONTH,
      unit: "GB-hour",
      unitPrice: memRate,
      total: memCost,
    },
  ];

  return { provider, region, monthlyCostUsd: total, breakdown };
}

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------

export function calculateStorageCost(
  provider: Provider,
  input: StorageInput,
  regionCode?: string
): CalculationResult {
  const region = regionCode ?? defaultRegion(provider);
  const pricing = getProviderPricing(provider);
  const multiplier = getRegionMultiplier(provider, region);
  const storageType = input.type ?? "object";

  const storageRate = pricing.storage[storageType].gb_per_month * multiplier;
  const storageCost = input.storageGb * storageRate;

  const egressGb = input.egressGb ?? 0;
  const egressRate = pricing.network.egress_internet_gb * multiplier;
  const egressCost = egressGb * egressRate;

  const total = storageCost + egressCost;

  const breakdown: CostLineItem[] = [
    {
      label: "Storage",
      quantity: input.storageGb,
      unit: "GB-month",
      unitPrice: storageRate,
      total: storageCost,
    },
  ];

  if (egressGb > 0) {
    breakdown.push({
      label: "Egress",
      quantity: egressGb,
      unit: "GB",
      unitPrice: egressRate,
      total: egressCost,
    });
  }

  return { provider, region, monthlyCostUsd: total, breakdown };
}

// ---------------------------------------------------------------------------
// Database
// ---------------------------------------------------------------------------

export function calculateDatabaseCost(
  provider: Provider,
  input: DatabaseInput,
  regionCode?: string
): CalculationResult {
  const region = regionCode ?? defaultRegion(provider);
  const pricing = getProviderPricing(provider);
  const multiplier = getRegionMultiplier(provider, region);
  const dbType = input.type ?? "relational";

  const db = pricing.database[dbType];
  const cpuRate = (db as { cpu_per_hour?: number }).cpu_per_hour ?? 0;
  const storageRate = (db as { storage_gb_per_month?: number }).storage_gb_per_month ?? 0;

  const cpuCost = input.dbVcpus * cpuRate * multiplier * HOURS_PER_MONTH;
  const storageCost = input.dbStorageGb * storageRate * multiplier;
  const total = cpuCost + storageCost;

  const breakdown: CostLineItem[] = [];
  if (cpuCost > 0) {
    breakdown.push({
      label: "DB compute hours",
      quantity: input.dbVcpus * HOURS_PER_MONTH,
      unit: "vCPU-hour",
      unitPrice: cpuRate * multiplier,
      total: cpuCost,
    });
  }
  if (storageCost > 0) {
    breakdown.push({
      label: "DB storage",
      quantity: input.dbStorageGb,
      unit: "GB-month",
      unitPrice: storageRate * multiplier,
      total: storageCost,
    });
  }

  return { provider, region, monthlyCostUsd: total, breakdown };
}

// ---------------------------------------------------------------------------
// Network
// ---------------------------------------------------------------------------

export function calculateNetworkCost(
  provider: Provider,
  input: NetworkInput,
  regionCode?: string
): CalculationResult {
  const region = regionCode ?? defaultRegion(provider);
  const pricing = getProviderPricing(provider);
  const multiplier = getRegionMultiplier(provider, region);

  const egressRate = pricing.network.egress_internet_gb * multiplier;
  const egressCost = input.egressGb * egressRate;

  const cdnGb = input.cdnGb ?? 0;
  const cdnRate = pricing.network.cdn_gb * multiplier;
  const cdnCost = cdnGb * cdnRate;

  const lbHours = input.loadBalancerHours ?? HOURS_PER_MONTH;
  const lbRate = pricing.network.load_balancer_per_hour * multiplier;
  const lbCost = lbHours * lbRate;

  const total = egressCost + cdnCost + lbCost;

  const breakdown: CostLineItem[] = [
    {
      label: "Internet egress",
      quantity: input.egressGb,
      unit: "GB",
      unitPrice: egressRate,
      total: egressCost,
    },
    {
      label: "Load balancer",
      quantity: lbHours,
      unit: "hour",
      unitPrice: lbRate,
      total: lbCost,
    },
  ];

  if (cdnGb > 0) {
    breakdown.push({
      label: "CDN transfer",
      quantity: cdnGb,
      unit: "GB",
      unitPrice: cdnRate,
      total: cdnCost,
    });
  }

  return { provider, region, monthlyCostUsd: total, breakdown };
}

// ---------------------------------------------------------------------------
// Serverless
// ---------------------------------------------------------------------------

export function calculateServerlessCost(
  provider: Provider,
  input: ServerlessInput,
  regionCode?: string
): CalculationResult {
  const region = regionCode ?? defaultRegion(provider);
  const pricing = getProviderPricing(provider);
  const multiplier = getRegionMultiplier(provider, region);

  const requestRate = pricing.serverless.functions_per_million_requests * multiplier;
  const requestCost = input.requestsMillions * requestRate;

  // GB-second cost: avg duration * memory * requests
  const avgDurationSec = (input.avgDurationMs ?? 200) / 1000;
  const memoryGb = (input.memoryMb ?? 256) / 1024;
  const gbSeconds = input.requestsMillions * 1_000_000 * avgDurationSec * memoryGb;
  const gbSecRate = pricing.serverless.functions_gb_second * multiplier;
  const gbSecCost = gbSeconds * gbSecRate;

  const total = requestCost + gbSecCost;

  const breakdown: CostLineItem[] = [
    {
      label: "Requests",
      quantity: input.requestsMillions,
      unit: "million requests",
      unitPrice: requestRate,
      total: requestCost,
    },
    {
      label: "Compute (GB-seconds)",
      quantity: Math.round(gbSeconds),
      unit: "GB-second",
      unitPrice: gbSecRate,
      total: gbSecCost,
    },
  ];

  return { provider, region, monthlyCostUsd: total, breakdown };
}
