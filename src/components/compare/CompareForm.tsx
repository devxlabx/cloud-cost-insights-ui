"use client";

/**
 * Interactive comparison form: provider / region / resource inputs.
 * @author Yassim BEN HADDOU
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AlertTriangleIcon } from "lucide-react";

interface EstimateResult {
  provider: string;
  region: string;
  monthlyCost: number;
  hourlyCost: number;
  currency: string;
}

// Deterministic mock estimator – real implementation calls an API
function estimateCost(
  provider: string,
  region: string,
  vcpus: number,
  ramGb: number,
  storageGb: number
): EstimateResult {
  const BASE: Record<string, number> = { AWS: 0.048, Azure: 0.052, GCP: 0.044 };
  const REGION_FACTOR: Record<string, number> = {
    "us-east-1": 1.0,
    "eu-west-1": 1.1,
    eastus: 1.0,
    westeurope: 1.12,
    "us-central1": 1.0,
    "europe-west1": 1.08,
  };
  const base = BASE[provider] ?? 0.048;
  const rFactor = REGION_FACTOR[region] ?? 1.05;
  const hourly = (base * vcpus + 0.006 * ramGb + 0.0001 * storageGb) * rFactor;
  return {
    provider,
    region,
    hourlyCost: hourly,
    monthlyCost: hourly * 730,
    currency: "USD",
  };
}

const PROVIDERS = ["AWS", "Azure", "GCP"];
const REGIONS: Record<string, string[]> = {
  AWS: ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1"],
  Azure: ["eastus", "westus2", "westeurope", "southeastasia"],
  GCP: ["us-central1", "us-east1", "europe-west1", "asia-east1"],
};
const RESOURCE_TYPES = ["Compute Instance", "Managed Database", "Object Storage", "Container Instance"];

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});
const USD2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function CompareForm() {
  const [providerA, setProviderA] = useState("AWS");
  const [providerB, setProviderB] = useState("Azure");
  const [regionA, setRegionA] = useState("us-east-1");
  const [regionB, setRegionB] = useState("eastus");
  const [resourceType, setResourceType] = useState("Compute Instance");
  const [vcpus, setVcpus] = useState(4);
  const [ramGb, setRamGb] = useState(16);
  const [storageGb, setStorageGb] = useState(100);
  const [results, setResults] = useState<EstimateResult[] | null>(null);

  function handleCompare() {
    const a = estimateCost(providerA, regionA, vcpus, ramGb, storageGb);
    const b = estimateCost(providerB, regionB, vcpus, ramGb, storageGb);
    setResults([a, b]);
  }

  const chartData = results?.map((r) => ({
    name: `${r.provider}\n${r.region}`,
    label: `${r.provider} / ${r.region}`,
    cost: r.monthlyCost,
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Provider A */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Provider A</legend>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="providerA" className="text-xs text-muted-foreground">
                  Provider
                </label>
                <select
                  id="providerA"
                  value={providerA}
                  onChange={(e) => {
                    setProviderA(e.target.value);
                    const regs = REGIONS[e.target.value];
                    setRegionA(regs?.[0] ?? "");
                  }}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="regionA" className="text-xs text-muted-foreground">
                  Region
                </label>
                <select
                  id="regionA"
                  value={regionA}
                  onChange={(e) => setRegionA(e.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {(REGIONS[providerA] ?? []).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Provider B */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Provider B</legend>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="providerB" className="text-xs text-muted-foreground">
                  Provider
                </label>
                <select
                  id="providerB"
                  value={providerB}
                  onChange={(e) => {
                    setProviderB(e.target.value);
                    const regs = REGIONS[e.target.value];
                    setRegionB(regs?.[0] ?? "");
                  }}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="regionB" className="text-xs text-muted-foreground">
                  Region
                </label>
                <select
                  id="regionB"
                  value={regionB}
                  onChange={(e) => setRegionB(e.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {(REGIONS[providerB] ?? []).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Resource config */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Resource Configuration</legend>
            <div className="flex flex-col gap-1">
              <label htmlFor="resourceType" className="text-xs text-muted-foreground">
                Resource Type
              </label>
              <select
                id="resourceType"
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {RESOURCE_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="vcpus" className="text-xs text-muted-foreground">
                  vCPUs
                </label>
                <Input
                  id="vcpus"
                  type="number"
                  min={1}
                  max={256}
                  value={vcpus}
                  onChange={(e) => setVcpus(Number(e.target.value))}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="ram" className="text-xs text-muted-foreground">
                  RAM (GB)
                </label>
                <Input
                  id="ram"
                  type="number"
                  min={1}
                  max={2048}
                  value={ramGb}
                  onChange={(e) => setRamGb(Number(e.target.value))}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="storage" className="text-xs text-muted-foreground">
                  Storage (GB)
                </label>
                <Input
                  id="storage"
                  type="number"
                  min={0}
                  max={65536}
                  value={storageGb}
                  onChange={(e) => setStorageGb(Number(e.target.value))}
                />
              </div>
            </div>
          </fieldset>

          <Button onClick={handleCompare} className="w-full">
            Compare Costs
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-6">
        {/* Warning */}
        <div
          role="note"
          className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
        >
          <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Estimates are calculated from public list prices. Actual bills will
            differ based on reserved instances, savings plans, and negotiated
            discounts.
          </p>
        </div>

        {results ? (
          <>
            {/* Provider cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {results.map((r) => (
                <Card key={`${r.provider}-${r.region}`}>
                  <CardHeader className="pb-2">
                    <p className="text-xs font-medium uppercase text-muted-foreground">
                      {r.provider}
                    </p>
                    <CardTitle className="text-lg">{USD2.format(r.monthlyCost)}</CardTitle>
                    <p className="text-xs text-muted-foreground">per month</p>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Region</span>
                      <span className="font-mono text-xs">{r.region}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hourly rate</span>
                      <span>{USD.format(r.hourlyCost)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Currency</span>
                      <span>{r.currency}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Comparison chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Monthly Cost Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: 8, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tickFormatter={(v: number) => `$${v.toFixed(0)}`}
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={56}
                    />
                    <Tooltip
                      formatter={(v: number) => [USD2.format(v), "Monthly Est."]}
                    />
                    <Bar
                      dataKey="cost"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                      name="Monthly Est."
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card className="flex h-64 items-center justify-center text-center">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">
                Configure providers and resources on the left, then click{" "}
                <strong>Compare Costs</strong> to see estimates.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
