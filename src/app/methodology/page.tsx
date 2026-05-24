/**
 * Methodology page – data sources, estimation approach, limitations.
 * Fully static; no client components needed.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import {
  DatabaseIcon,
  FlaskConicalIcon,
  ShieldAlertIcon,
  NetworkIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Methodology – Cloud Cost Insights",
  description:
    "How Cloud Cost Insights collects data, estimates costs, and what the limitations are.",
};

// ---------------------------------------------------------------------------
// Static content sections
// ---------------------------------------------------------------------------

const DATA_SOURCES = [
  {
    name: "AWS Bulk Pricing",
    url: "https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/index.json",
    description:
      "Amazon's bulk pricing endpoint provides machine-readable pricing for all AWS services. Updated daily. We download the relevant service indexes (EC2, S3, RDS, etc.) and parse the on-demand USD prices.",
  },
  {
    name: "Azure Retail Prices API",
    url: "https://prices.azure.com/api/retail/prices",
    description:
      "Microsoft's public Retail Prices API exposes list prices for all Azure products across all regions. No authentication required. We query by service family and filter for Pay-As-You-Go tier.",
  },
  {
    name: "GCP Cloud Billing Catalog API",
    url: "https://cloud.google.com/billing/v1/how-tos/catalog-api",
    description:
      "Google's Billing Catalog API returns pricing information for all GCP services. Prices are expressed in nano-USD (1e-9 USD). We normalise to USD/unit for display.",
  },
  {
    name: "REST Countries API",
    url: "https://restcountries.com/v3.1/all",
    description:
      "Used to enrich region data with country names, continent information, and flag images. Purely informational – no cost data sourced from this API.",
  },
  {
    name: "Open Exchange Rates (indicative)",
    url: "https://openexchangerates.org/",
    description:
      "Exchange rates for currency conversion are cached reference rates. In production these would be refreshed daily from a rates feed. Currency conversion is for display only; actual billing is in the provider's native currency.",
  },
];

const LIMITATIONS = [
  {
    title: "List prices only",
    description:
      "All costs shown are public list (on-demand) prices. Enterprise agreements, Reserved Instances, Savings Plans, Committed Use Discounts, and credits are not reflected. Your actual bill will be lower if you have any of these.",
  },
  {
    title: "No usage data",
    description:
      "This tool does not connect to your cloud accounts. Estimates are based on the configuration you enter, not your actual usage patterns. Real-world costs are affected by data transfer, API calls, support plans, and taxes.",
  },
  {
    title: "Pricing data freshness",
    description:
      "Cloud providers change prices frequently. Pricing data is cached and may be up to 24 hours old. Always check the official pricing pages before making purchasing decisions.",
  },
  {
    title: "Partial service coverage",
    description:
      "Only the most common service categories (compute, storage, database, networking) are modelled. Specialised services (ML, IoT, media processing, etc.) are not included.",
  },
  {
    title: "Regional availability",
    description:
      "Not all services are available in all regions. A service appearing in a region's estimate may not actually be offered there by the provider.",
  },
  {
    title: "Currency exchange rates",
    description:
      "Exchange rates are indicative and refreshed periodically. Cloud providers invoice in their own rates which may differ from the rates shown here.",
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function MethodologyPage() {
  return (
    <main className="container mx-auto space-y-12 px-4 py-8">
      <PageHeader
        title="Methodology"
        description="How Cloud Cost Insights works, where the data comes from, and what you should know before using estimates for decisions."
      />

      {/* Data Sources */}
      <section aria-labelledby="data-sources-heading">
        <div className="mb-6 flex items-center gap-2">
          <DatabaseIcon className="size-5 text-blue-500" aria-hidden />
          <h2 id="data-sources-heading" className="text-xl font-semibold">
            Data Sources
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {DATA_SOURCES.map((source) => (
            <Card key={source.name}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{source.name}</CardTitle>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate text-xs text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
                >
                  {source.url}
                </a>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{source.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Estimation Methodology */}
      <section aria-labelledby="estimation-heading">
        <div className="mb-6 flex items-center gap-2">
          <FlaskConicalIcon className="size-5 text-amber-500" aria-hidden />
          <h2 id="estimation-heading" className="text-xl font-semibold">
            Estimation Methodology
          </h2>
        </div>

        <div className="space-y-6 text-sm text-muted-foreground">
          <div className="space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              Compute (EC2 / Azure VM / GCP Compute Engine)
            </h3>
            <p>
              We select the closest matching instance type for the requested vCPU and
              RAM combination and return the on-demand Linux price for that instance
              family. Monthly cost is hourly price × 730 hours.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              Storage (S3 / Blob Storage / Cloud Storage)
            </h3>
            <p>
              Storage costs are calculated as <code className="rounded bg-muted px-1">GB × $/GB-month</code> using
              the standard storage tier. First-byte retrieval, API calls, and lifecycle
              transitions are excluded from the base estimate.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              Managed Databases (RDS / Azure SQL / Cloud SQL)
            </h3>
            <p>
              Database estimates include the DB instance hourly cost plus storage at the
              SSD tier. Multi-AZ and read replicas are not included unless explicitly
              selected. Backup storage is excluded.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              Networking
            </h3>
            <p>
              Data transfer costs are estimated for outbound internet traffic only.
              Inter-region transfer, VPN, Direct Connect / ExpressRoute / Dedicated
              Interconnect costs are not modelled.
            </p>
          </div>
        </div>
      </section>

      {/* Limitations */}
      <section aria-labelledby="limitations-heading">
        <div className="mb-6 flex items-center gap-2">
          <ShieldAlertIcon className="size-5 text-rose-500" aria-hidden />
          <h2 id="limitations-heading" className="text-xl font-semibold">
            Limitations &amp; Disclaimers
          </h2>
        </div>
        <ul className="space-y-4">
          {LIMITATIONS.map((lim) => (
            <li key={lim.title} className="rounded-md border px-4 py-3">
              <p className="text-sm font-semibold">{lim.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{lim.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Technical Architecture */}
      <section aria-labelledby="architecture-heading">
        <div className="mb-6 flex items-center gap-2">
          <NetworkIcon className="size-5 text-purple-500" aria-hidden />
          <h2 id="architecture-heading" className="text-xl font-semibold">
            Technical Architecture
          </h2>
        </div>
        <Card>
          <CardContent className="space-y-4 pt-6 text-sm text-muted-foreground">
            <p>
              Cloud Cost Insights is a <strong className="text-foreground">frontend-only</strong> application.
              There is no backend server or database. All data fetching happens in the
              browser or at build time via Next.js Server Components.
            </p>
            <ul className="list-inside list-disc space-y-2">
              <li>
                <strong className="text-foreground">Next.js 15</strong> (App Router) –
                Server Components for data-fetching pages; Client Components only where
                interactivity requires browser state.
              </li>
              <li>
                <strong className="text-foreground">TanStack Query</strong> – client-side
                data caching, background refetching, and error handling for provider
                pricing APIs.
              </li>
              <li>
                <strong className="text-foreground">Zustand</strong> – lightweight
                client-side state for saved scenarios and user preferences.
              </li>
              <li>
                <strong className="text-foreground">Recharts</strong> – accessible SVG
                charts rendered entirely in the browser.
              </li>
              <li>
                <strong className="text-foreground">Zod</strong> – runtime validation of
                all external API responses before they reach UI components.
              </li>
            </ul>
            <p>
              All external API calls respect CORS restrictions. Where APIs do not
              support CORS, a lightweight Next.js Route Handler acts as a same-origin
              proxy at <code className="rounded bg-muted px-1">/api/proxy/*</code>.
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
