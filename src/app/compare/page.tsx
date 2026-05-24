/**
 * Compare page – side-by-side cloud provider cost estimates.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DataDisclaimer } from "@/components/feedback/data-disclaimer";
import { CompareClient } from "@/components/compare/CompareClient";

export const metadata: Metadata = {
  title: "Compare Providers – Cloud Cost Insights",
  description:
    "Compare estimated infrastructure costs side-by-side across AWS, Azure, and GCP.",
};

export default function ComparePage() {
  return (
    <main className="container mx-auto space-y-8 px-4 py-8">
      <PageHeader
        title="Compare Providers"
        description="Configure a workload and compare estimated monthly costs across cloud providers and regions."
      />

      <DataDisclaimer />

      <CompareClient />
    </main>
  );
}
