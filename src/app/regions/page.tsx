/**
 * Regions page – browsable list of all cloud regions with filtering.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RegionList } from "@/features/regions/components/region-list";

export const metadata: Metadata = {
  title: "Regions – Cloud Cost Insights",
  description:
    "Browse and filter all available AWS, Azure, and GCP regions with availability and cost data.",
};

export default function RegionsPage() {
  return (
    <main className="container mx-auto space-y-8 px-4 py-8">
      <PageHeader
        title="Regions"
        description="Browse all cloud regions across AWS, Azure, and GCP. Filter by provider or search by name and country."
      />

      <RegionList />
    </main>
  );
}
