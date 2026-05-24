/**
 * Custom 404 – Not Found page.
 * @author Yassim BEN HADDOU
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found – Cloud Cost Insights",
  description: "The page you requested could not be found.",
};

export default function NotFound() {
  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center"
      aria-labelledby="not-found-heading"
    >
      <div className="flex flex-col gap-2">
        <p className="text-6xl font-extrabold tabular-nums text-muted-foreground">
          404
        </p>
        <h1
          id="not-found-heading"
          className="text-2xl font-bold tracking-tight"
        >
          Page not found
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Check the URL or navigate back to the dashboard.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/dashboard">Go to Dashboard</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Home</Link>
        </Button>
      </div>
    </main>
  );
}
