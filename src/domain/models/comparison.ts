/**
 * Comparison domain models: requests and results for multi-provider comparison.
 * @author Yassim BEN HADDOU
 */

import { type Provider } from "./cloud-cost";
import { type ServiceCategory, type CurrencyCode } from "../../lib/config/constants";

export interface ComparisonRequest {
  providers: Provider[];
  category: ServiceCategory;
  /** Compute */
  vCpus?: number;
  memoryGb?: number;
  /** Storage */
  storageGb?: number;
  egressGb?: number;
  /** Database */
  dbVcpus?: number;
  dbStorageGb?: number;
  /** Serverless */
  requestsMillions?: number;
  regions?: Partial<Record<Provider, string>>;
  currency: CurrencyCode;
  durationMonths: number;
}

export interface ProviderEstimate {
  provider: Provider;
  region: string;
  monthlyCost: number;
  currency: CurrencyCode;
  breakdown: CostLineItem[];
  isLowest: boolean;
  savingsVsHighest: number; // in currency units
  savingsVsHighestPercent: number;
}

export interface CostLineItem {
  label: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface ComparisonResult {
  request: ComparisonRequest;
  estimates: ProviderEstimate[];
  lowestProvider: Provider;
  highestProvider: Provider;
  maxSavings: number;
  maxSavingsPercent: number;
  computedAt: string; // ISO timestamp
  disclaimer: string;
}
