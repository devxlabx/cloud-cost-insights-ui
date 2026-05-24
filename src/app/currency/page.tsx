/**
 * Currency page – exchange rates display and cost converter.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DataDisclaimer } from "@/components/feedback/data-disclaimer";
import { CurrencyClient } from "@/components/currency/CurrencyClient";

export const metadata: Metadata = {
  title: "Currency – Cloud Cost Insights",
  description:
    "Convert cloud cost estimates between currencies using current exchange rates.",
};

export default function CurrencyPage() {
  return (
    <main className="container mx-auto space-y-8 px-4 py-8">
      <PageHeader
        title="Currency Conversion"
        description="View current exchange rates and convert cloud cost estimates between currencies."
      />

      <DataDisclaimer
        description="Exchange rates shown are indicative reference rates and may not reflect live market rates. For billing purposes, always refer to your cloud provider's invoiced currency and your bank's exchange rates."
      />

      <CurrencyClient />
    </main>
  );
}
