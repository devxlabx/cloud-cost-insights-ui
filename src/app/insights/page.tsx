/**
 * Insights page – cost recommendations, anomalies, and optimisation opportunities.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DataDisclaimer } from "@/components/feedback/data-disclaimer";
import { InsightsClient } from "@/components/insights/InsightsClient";

export const metadata: Metadata = {
  title: "Insights – Cloud Cost Insights",
  description:
    "Cost optimisation recommendations, anomaly detection, and savings opportunities.",
};

export default function InsightsPage() {
  return (
    <main className="container mx-auto space-y-10 px-4 py-8">
      <PageHeader
        title="Insights"
        description="Automated recommendations, cost anomalies, and optimisation opportunities based on your cloud spend patterns."
      />

      <DataDisclaimer />

      <InsightsClient />
    </main>
  );
}
