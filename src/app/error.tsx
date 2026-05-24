"use client";

/**
 * Global error boundary – catches unhandled errors in the React tree.
 * Must be a Client Component per Next.js requirements.
 * @author Yassim BEN HADDOU
 */

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log to an observability service in production
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center"
      aria-labelledby="error-heading"
    >
      <div className="flex flex-col gap-2">
        <p className="text-5xl font-extrabold text-destructive">!</p>
        <h1 id="error-heading" className="text-2xl font-bold tracking-tight">
          Something went wrong
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          An unexpected error occurred while rendering this page. You can try
          again or navigate back to the dashboard.
        </p>
        {error.digest && (
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Error ID: {error.digest}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <a href="/dashboard">Go to Dashboard</a>
        </Button>
      </div>
    </main>
  );
}
