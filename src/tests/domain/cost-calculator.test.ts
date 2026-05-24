/**
 * Unit tests for the cost calculator domain service.
 * @author Yassim BEN HADDOU
 */

import { describe, it, expect } from "vitest";
import {
  calculateComputeCost,
  calculateStorageCost,
  calculateDatabaseCost,
  calculateNetworkCost,
  calculateServerlessCost,
} from "@/domain/services/cost-calculator";
import { HOURS_PER_MONTH } from "@/lib/config/constants";

// ---------------------------------------------------------------------------
// Realistic pricing constants derived from pricing.json for assertions
// ---------------------------------------------------------------------------

const AWS_STANDARD_CPU_RATE = 0.048; // USD per vCPU-hour
const AWS_STANDARD_MEM_RATE = 0.006; // USD per GB-hour
const AWS_OBJECT_STORAGE_RATE = 0.023; // USD per GB-month
const AWS_EGRESS_RATE = 0.09; // USD per GB
const AWS_US_EAST_1_MULTIPLIER = 1.0;
const AWS_EU_WEST_1_MULTIPLIER = 1.08;

// ---------------------------------------------------------------------------
// Compute
// ---------------------------------------------------------------------------

describe("calculateComputeCost", () => {
  it("calculates standard compute cost for AWS in us-east-1", () => {
    const result = calculateComputeCost("AWS", { vCpus: 4, memoryGb: 16 }, "us-east-1");

    const expectedCpuCost = 4 * AWS_STANDARD_CPU_RATE * AWS_US_EAST_1_MULTIPLIER * HOURS_PER_MONTH;
    const expectedMemCost = 16 * AWS_STANDARD_MEM_RATE * AWS_US_EAST_1_MULTIPLIER * HOURS_PER_MONTH;
    const expectedTotal = expectedCpuCost + expectedMemCost;

    expect(result.provider).toBe("AWS");
    expect(result.region).toBe("us-east-1");
    expect(result.monthlyCostUsd).toBeCloseTo(expectedTotal, 4);
  });

  it("uses the provider's default region when none is supplied", () => {
    const result = calculateComputeCost("AWS", { vCpus: 2, memoryGb: 8 });
    expect(result.region).toBe("us-east-1");

    const resultAzure = calculateComputeCost("Azure", { vCpus: 2, memoryGb: 8 });
    expect(resultAzure.region).toBe("eastus");

    const resultGcp = calculateComputeCost("GCP", { vCpus: 2, memoryGb: 8 });
    expect(resultGcp.region).toBe("us-central1");
  });

  it("applies region multiplier for eu-west-1", () => {
    const us = calculateComputeCost("AWS", { vCpus: 4, memoryGb: 16 }, "us-east-1");
    const eu = calculateComputeCost("AWS", { vCpus: 4, memoryGb: 16 }, "eu-west-1");

    expect(eu.monthlyCostUsd).toBeCloseTo(us.monthlyCostUsd * AWS_EU_WEST_1_MULTIPLIER, 4);
  });

  it("uses compute-optimized rates when instanceType is compute_optimized", () => {
    const standard = calculateComputeCost("AWS", { vCpus: 4, memoryGb: 16, instanceType: "standard" });
    const computeOpt = calculateComputeCost("AWS", { vCpus: 4, memoryGb: 16, instanceType: "compute_optimized" });

    // compute_optimized cpu_per_hour (0.053) > standard cpu_per_hour (0.048)
    expect(computeOpt.monthlyCostUsd).toBeGreaterThan(standard.monthlyCostUsd);
  });

  it("returns a breakdown with two line items: vCPU and memory", () => {
    const result = calculateComputeCost("AWS", { vCpus: 2, memoryGb: 4 });
    expect(result.breakdown).toHaveLength(2);

    const cpuItem = result.breakdown.find((b) => b.label === "vCPU hours");
    const memItem = result.breakdown.find((b) => b.label === "Memory GB-hours");
    expect(cpuItem).toBeDefined();
    expect(memItem).toBeDefined();
  });

  it("line item quantities reflect HOURS_PER_MONTH", () => {
    const result = calculateComputeCost("AWS", { vCpus: 2, memoryGb: 4 });
    const cpuItem = result.breakdown.find((b) => b.label === "vCPU hours")!;
    expect(cpuItem.quantity).toBe(2 * HOURS_PER_MONTH);
  });

  it("returns zero cost for zero vCPUs and zero memory", () => {
    const result = calculateComputeCost("AWS", { vCpus: 0, memoryGb: 0 });
    expect(result.monthlyCostUsd).toBe(0);
  });

  it("handles negative vCPU values by producing a negative cost (passthrough behaviour)", () => {
    const result = calculateComputeCost("AWS", { vCpus: -1, memoryGb: 0 });
    expect(result.monthlyCostUsd).toBeLessThan(0);
  });

  it("applies unknown region with 10% surcharge fallback", () => {
    const us = calculateComputeCost("AWS", { vCpus: 2, memoryGb: 4 }, "us-east-1");
    const unknown = calculateComputeCost("AWS", { vCpus: 2, memoryGb: 4 }, "xx-unknown-1");

    // Unknown regions cost 10% more than base (multiplier 1.1 vs 1.0)
    expect(unknown.monthlyCostUsd).toBeCloseTo(us.monthlyCostUsd * 1.1, 4);
  });

  it("compares costs across AWS, Azure, and GCP for the same standard workload", () => {
    const awsResult = calculateComputeCost("AWS", { vCpus: 4, memoryGb: 16 });
    const azureResult = calculateComputeCost("Azure", { vCpus: 4, memoryGb: 16 });
    const gcpResult = calculateComputeCost("GCP", { vCpus: 4, memoryGb: 16 });

    // All providers should return positive costs
    expect(awsResult.monthlyCostUsd).toBeGreaterThan(0);
    expect(azureResult.monthlyCostUsd).toBeGreaterThan(0);
    expect(gcpResult.monthlyCostUsd).toBeGreaterThan(0);

    // Results should be distinct (different pricing per provider)
    const costs = [awsResult.monthlyCostUsd, azureResult.monthlyCostUsd, gcpResult.monthlyCostUsd];
    const unique = new Set(costs.map((c) => c.toFixed(4)));
    expect(unique.size).toBeGreaterThan(1);
  });
});

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------

describe("calculateStorageCost", () => {
  it("calculates object storage cost for AWS", () => {
    const result = calculateStorageCost("AWS", { storageGb: 100 }, "us-east-1");

    const expectedStorage = 100 * AWS_OBJECT_STORAGE_RATE * AWS_US_EAST_1_MULTIPLIER;
    expect(result.monthlyCostUsd).toBeCloseTo(expectedStorage, 4);
  });

  it("adds egress cost when egressGb is provided", () => {
    const withoutEgress = calculateStorageCost("AWS", { storageGb: 100, egressGb: 0 }, "us-east-1");
    const withEgress = calculateStorageCost("AWS", { storageGb: 100, egressGb: 50 }, "us-east-1");

    const egressCost = 50 * AWS_EGRESS_RATE * AWS_US_EAST_1_MULTIPLIER;
    expect(withEgress.monthlyCostUsd).toBeCloseTo(withoutEgress.monthlyCostUsd + egressCost, 4);
  });

  it("omits the egress line item when egressGb is not provided", () => {
    const result = calculateStorageCost("AWS", { storageGb: 100 });
    const egressItem = result.breakdown.find((b) => b.label === "Egress");
    expect(egressItem).toBeUndefined();
  });

  it("includes egress line item when egressGb > 0", () => {
    const result = calculateStorageCost("AWS", { storageGb: 100, egressGb: 10 });
    const egressItem = result.breakdown.find((b) => b.label === "Egress");
    expect(egressItem).toBeDefined();
    expect(egressItem!.quantity).toBe(10);
    expect(egressItem!.unit).toBe("GB");
  });

  it("defaults to object storage type when type is not specified", () => {
    const obj = calculateStorageCost("AWS", { storageGb: 100 });
    const explicit = calculateStorageCost("AWS", { storageGb: 100, type: "object" });
    expect(obj.monthlyCostUsd).toBeCloseTo(explicit.monthlyCostUsd, 6);
  });

  it("block_ssd is more expensive than object storage per GB", () => {
    const objectResult = calculateStorageCost("AWS", { storageGb: 100, type: "object" });
    const ssdResult = calculateStorageCost("AWS", { storageGb: 100, type: "block_ssd" });

    expect(ssdResult.monthlyCostUsd).toBeGreaterThan(objectResult.monthlyCostUsd);
  });

  it("block_ssd is more expensive than block_hdd per GB", () => {
    const ssd = calculateStorageCost("AWS", { storageGb: 100, type: "block_ssd" });
    const hdd = calculateStorageCost("AWS", { storageGb: 100, type: "block_hdd" });

    expect(ssd.monthlyCostUsd).toBeGreaterThan(hdd.monthlyCostUsd);
  });

  it("returns zero cost when storageGb is 0", () => {
    const result = calculateStorageCost("AWS", { storageGb: 0 });
    expect(result.monthlyCostUsd).toBe(0);
  });

  it("cost scales linearly with storage size", () => {
    const small = calculateStorageCost("AWS", { storageGb: 100 });
    const large = calculateStorageCost("AWS", { storageGb: 200 });
    expect(large.monthlyCostUsd).toBeCloseTo(small.monthlyCostUsd * 2, 4);
  });
});

// ---------------------------------------------------------------------------
// Database
// ---------------------------------------------------------------------------

describe("calculateDatabaseCost", () => {
  it("calculates relational DB cost for AWS with cpu and storage components", () => {
    const result = calculateDatabaseCost("AWS", { dbVcpus: 2, dbStorageGb: 100 }, "us-east-1");

    // RDS: cpu_per_hour = 0.068, storage_gb_per_month = 0.115
    const expectedCpu = 2 * 0.068 * 1.0 * HOURS_PER_MONTH;
    const expectedStorage = 100 * 0.115 * 1.0;
    expect(result.monthlyCostUsd).toBeCloseTo(expectedCpu + expectedStorage, 4);
  });

  it("defaults to relational type when not specified", () => {
    const implicit = calculateDatabaseCost("AWS", { dbVcpus: 2, dbStorageGb: 50 });
    const explicit = calculateDatabaseCost("AWS", { dbVcpus: 2, dbStorageGb: 50, type: "relational" });
    expect(implicit.monthlyCostUsd).toBeCloseTo(explicit.monthlyCostUsd, 6);
  });

  it("returns non-zero cost for nosql type", () => {
    const result = calculateDatabaseCost("AWS", { dbVcpus: 0, dbStorageGb: 100, type: "nosql" }, "us-east-1");
    // nosql has storage_gb_per_month = 0.25
    expect(result.monthlyCostUsd).toBeGreaterThan(0);
  });

  it("includes DB storage line item in breakdown", () => {
    const result = calculateDatabaseCost("AWS", { dbVcpus: 2, dbStorageGb: 100 });
    const storageItem = result.breakdown.find((b) => b.label === "DB storage");
    expect(storageItem).toBeDefined();
    expect(storageItem!.quantity).toBe(100);
  });

  it("returns zero cost when both dbVcpus and dbStorageGb are 0", () => {
    // nosql has no cpu_per_hour so zero storage gives zero cost
    const result = calculateDatabaseCost("AWS", { dbVcpus: 0, dbStorageGb: 0, type: "nosql" });
    expect(result.monthlyCostUsd).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Network
// ---------------------------------------------------------------------------

describe("calculateNetworkCost", () => {
  it("calculates egress and load balancer costs for AWS", () => {
    const result = calculateNetworkCost("AWS", { egressGb: 100 }, "us-east-1");

    const expectedEgress = 100 * AWS_EGRESS_RATE;
    const expectedLb = HOURS_PER_MONTH * 0.008; // load_balancer_per_hour = 0.008
    expect(result.monthlyCostUsd).toBeCloseTo(expectedEgress + expectedLb, 4);
  });

  it("adds CDN cost when cdnGb is provided", () => {
    const withoutCdn = calculateNetworkCost("AWS", { egressGb: 100 });
    const withCdn = calculateNetworkCost("AWS", { egressGb: 100, cdnGb: 50 });

    expect(withCdn.monthlyCostUsd).toBeGreaterThan(withoutCdn.monthlyCostUsd);
  });

  it("omits CDN line item when cdnGb is not provided", () => {
    const result = calculateNetworkCost("AWS", { egressGb: 100 });
    const cdnItem = result.breakdown.find((b) => b.label === "CDN transfer");
    expect(cdnItem).toBeUndefined();
  });

  it("includes CDN line item when cdnGb > 0", () => {
    const result = calculateNetworkCost("AWS", { egressGb: 100, cdnGb: 200 });
    const cdnItem = result.breakdown.find((b) => b.label === "CDN transfer");
    expect(cdnItem).toBeDefined();
    expect(cdnItem!.quantity).toBe(200);
  });

  it("accepts custom loadBalancerHours overriding the default", () => {
    const defaultLb = calculateNetworkCost("AWS", { egressGb: 0 }); // uses HOURS_PER_MONTH
    const halfMonthLb = calculateNetworkCost("AWS", { egressGb: 0, loadBalancerHours: HOURS_PER_MONTH / 2 });

    expect(halfMonthLb.monthlyCostUsd).toBeCloseTo(defaultLb.monthlyCostUsd / 2, 4);
  });
});

// ---------------------------------------------------------------------------
// Serverless
// ---------------------------------------------------------------------------

describe("calculateServerlessCost", () => {
  it("calculates serverless cost for AWS with request and GB-second components", () => {
    const result = calculateServerlessCost("AWS", { requestsMillions: 10 }, "us-central1");

    // functions_per_million_requests = 0.2 (AWS), with unknown region multiplier 1.1
    // requestCost = 10 * 0.2 * multiplier
    // gbSecCost depends on avgDurationMs=200, memoryMb=256 defaults
    expect(result.monthlyCostUsd).toBeGreaterThan(0);
    expect(result.breakdown).toHaveLength(2);
  });

  it("request count scales linearly", () => {
    const single = calculateServerlessCost("AWS", { requestsMillions: 1 });
    const ten = calculateServerlessCost("AWS", { requestsMillions: 10 });
    expect(ten.monthlyCostUsd).toBeCloseTo(single.monthlyCostUsd * 10, 2);
  });

  it("higher memory increases GB-second cost", () => {
    const low = calculateServerlessCost("AWS", { requestsMillions: 10, memoryMb: 128 });
    const high = calculateServerlessCost("AWS", { requestsMillions: 10, memoryMb: 1024 });
    expect(high.monthlyCostUsd).toBeGreaterThan(low.monthlyCostUsd);
  });

  it("longer duration increases GB-second cost", () => {
    const fast = calculateServerlessCost("AWS", { requestsMillions: 10, avgDurationMs: 100 });
    const slow = calculateServerlessCost("AWS", { requestsMillions: 10, avgDurationMs: 1000 });
    expect(slow.monthlyCostUsd).toBeGreaterThan(fast.monthlyCostUsd);
  });

  it("returns zero cost for zero requests", () => {
    const result = calculateServerlessCost("AWS", { requestsMillions: 0 });
    expect(result.monthlyCostUsd).toBe(0);
  });

  it("defaults to 200ms duration and 256MB memory", () => {
    const explicit = calculateServerlessCost("AWS", {
      requestsMillions: 5,
      avgDurationMs: 200,
      memoryMb: 256,
    });
    const implicit = calculateServerlessCost("AWS", { requestsMillions: 5 });
    expect(implicit.monthlyCostUsd).toBeCloseTo(explicit.monthlyCostUsd, 6);
  });
});
