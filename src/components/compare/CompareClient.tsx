"use client";

/**
 * Compare page client shell – wires the form to the comparison hook and
 * renders the result section once data is available.
 * @author Yassim BEN HADDOU
 */

import { ComparisonForm } from "@/features/comparison/components/comparison-form";
import { ComparisonResult } from "@/features/comparison/components/comparison-result";
import { useComparison } from "@/features/comparison/hooks/use-comparison";
import { Card, CardContent } from "@/components/ui/card";

export function CompareClient() {
  const { result, isLoading, error, compare } = useComparison();

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Form column */}
      <ComparisonForm onSubmit={compare} isLoading={isLoading} />

      {/* Results column */}
      <div className="space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <p className="font-medium">Estimation failed</p>
            <p className="mt-1 text-xs opacity-80">{error.message}</p>
          </div>
        )}

        {result ? (
          <ComparisonResult result={result} />
        ) : (
          !error && (
            <Card className="flex h-64 items-center justify-center text-center">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  Configure providers and resource settings on the left, then
                  click <strong>Compare Costs</strong> to see estimates.
                </p>
              </CardContent>
            </Card>
          )
        )}
      </div>
    </div>
  );
}
