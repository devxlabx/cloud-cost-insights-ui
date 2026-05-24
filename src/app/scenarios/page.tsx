/**
 * Scenarios page – saved cost comparison scenarios.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ScenarioList } from "@/features/saved-scenarios/components/scenario-list";

export const metadata: Metadata = {
  title: "Saved Scenarios – Cloud Cost Insights",
  description:
    "View and manage your saved cloud cost comparison scenarios.",
};

export default function ScenariosPage() {
  return (
    <main className="container mx-auto space-y-8 px-4 py-8">
      <PageHeader
        title="Saved Scenarios"
        description="Review and manage your previously saved cost comparison scenarios."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/compare">New comparison</Link>
          </Button>
        }
      />

      <ScenarioList />
    </main>
  );
}
