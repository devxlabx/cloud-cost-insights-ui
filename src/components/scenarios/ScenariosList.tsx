"use client";

/**
 * List of saved comparison scenarios with delete support.
 * Persisted in localStorage via a simple Zustand store.
 * @author Yassim BEN HADDOU
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2Icon, ExternalLinkIcon, BookmarkIcon } from "lucide-react";

export interface Scenario {
  id: string;
  name: string;
  providerA: string;
  regionA: string;
  providerB: string;
  regionB: string;
  vcpus: number;
  ramGb: number;
  storageGb: number;
  resourceType: string;
  savedAt: string; // ISO string
  estimateA?: number;
  estimateB?: number;
}

const STORAGE_KEY = "cloud-cost-insights:scenarios";

function loadScenarios(): Scenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Scenario[]) : DEMO_SCENARIOS;
  } catch {
    return DEMO_SCENARIOS;
  }
}

function saveScenarios(scenarios: Scenario[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  } catch {
    // storage quota exceeded or private mode – silently ignore
  }
}

// Seed data shown on first visit
const DEMO_SCENARIOS: Scenario[] = [
  {
    id: "demo-1",
    name: "US East – Compute Comparison",
    providerA: "AWS",
    regionA: "us-east-1",
    providerB: "GCP",
    regionB: "us-central1",
    vcpus: 8,
    ramGb: 32,
    storageGb: 500,
    resourceType: "Compute Instance",
    savedAt: "2026-05-18T14:22:00Z",
    estimateA: 312.4,
    estimateB: 287.6,
  },
  {
    id: "demo-2",
    name: "EU Region – Database Costs",
    providerA: "AWS",
    regionA: "eu-west-1",
    providerB: "Azure",
    regionB: "westeurope",
    vcpus: 4,
    ramGb: 16,
    storageGb: 1000,
    resourceType: "Managed Database",
    savedAt: "2026-05-17T09:05:00Z",
    estimateA: 198.7,
    estimateB: 211.2,
  },
  {
    id: "demo-3",
    name: "APAC – Storage Comparison",
    providerA: "GCP",
    regionA: "asia-east1",
    providerB: "Azure",
    regionB: "southeastasia",
    vcpus: 2,
    ramGb: 8,
    storageGb: 5000,
    resourceType: "Object Storage",
    savedAt: "2026-05-15T18:44:00Z",
    estimateA: 115.0,
    estimateB: 118.5,
  },
];

const USD2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface ScenarioCardProps {
  scenario: Scenario;
  onDelete: (id: string) => void;
}

function ScenarioCard({ scenario, onDelete }: ScenarioCardProps) {
  const [confirming, setConfirming] = useState(false);

  function handleDeleteClick() {
    if (confirming) {
      onDelete(scenario.id);
    } else {
      setConfirming(true);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <CardTitle className="truncate text-base">{scenario.name}</CardTitle>
            <CardDescription>
              Saved {formatDate(scenario.savedAt)} &middot; {scenario.resourceType}
            </CardDescription>
          </div>
          <Button
            variant={confirming ? "destructive" : "ghost"}
            size="icon"
            className="shrink-0"
            aria-label={confirming ? "Confirm delete" : `Delete scenario "${scenario.name}"`}
            onClick={handleDeleteClick}
            onBlur={() => setConfirming(false)}
          >
            <Trash2Icon className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-md bg-muted px-3 py-2">
            <p className="text-xs font-medium text-muted-foreground">{scenario.providerA}</p>
            <p className="font-mono text-xs">{scenario.regionA}</p>
            {scenario.estimateA !== undefined && (
              <p className="mt-1 font-semibold">{USD2.format(scenario.estimateA)}<span className="text-xs font-normal text-muted-foreground"> /mo</span></p>
            )}
          </div>
          <div className="rounded-md bg-muted px-3 py-2">
            <p className="text-xs font-medium text-muted-foreground">{scenario.providerB}</p>
            <p className="font-mono text-xs">{scenario.regionB}</p>
            {scenario.estimateB !== undefined && (
              <p className="mt-1 font-semibold">{USD2.format(scenario.estimateB)}<span className="text-xs font-normal text-muted-foreground"> /mo</span></p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{scenario.vcpus} vCPU</span>
          <span>&middot;</span>
          <span>{scenario.ramGb} GB RAM</span>
          <span>&middot;</span>
          <span>{scenario.storageGb} GB storage</span>
        </div>
        {confirming && (
          <p className="text-xs text-destructive">
            Click the trash icon again to confirm deletion.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed py-16 text-center">
      <BookmarkIcon className="size-10 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <p className="font-medium">No saved scenarios yet</p>
        <p className="text-sm text-muted-foreground">
          Go to the Compare page to run a comparison and save it here.
        </p>
      </div>
      <Button asChild variant="outline">
        <Link href="/compare">
          <ExternalLinkIcon className="size-4" />
          Go to Compare
        </Link>
      </Button>
    </div>
  );
}

export function ScenariosList() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setScenarios(loadScenarios());
    setHydrated(true);
  }, []);

  function handleDelete(id: string) {
    const updated = scenarios.filter((s) => s.id !== id);
    setScenarios(updated);
    saveScenarios(updated);
  }

  if (!hydrated) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {scenarios.length} saved scenario{scenarios.length !== 1 ? "s" : ""}
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/compare">
            <ExternalLinkIcon className="size-4" />
            New comparison
          </Link>
        </Button>
      </div>

      {scenarios.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scenarios.map((s) => (
            <ScenarioCard key={s.id} scenario={s} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
