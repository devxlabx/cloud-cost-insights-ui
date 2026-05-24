/**
 * Dashboard page – overview of cloud cost metrics across providers.
 * Uses the feature-layer hooks and components for real data.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DataDisclaimer } from "@/components/feedback/data-disclaimer";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard – Cloud Cost Insights",
  description:
    "Overview of cloud infrastructure costs across AWS, Azure, and GCP.",
};

export default function DashboardPage() {
  return (
    <main className="container mx-auto space-y-8 px-4 py-8">
      <PageHeader
        title="Dashboard"
        description="High-level overview of estimated cloud costs across all providers and regions."
      />

      <DataDisclaimer />

      {/*
       * All interactive / data-fetching content lives in the Client Component
       * so the page shell renders immediately as a Server Component.
       */}
      <DashboardClient />
    </main>
  );
}
