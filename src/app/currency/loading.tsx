/**
 * Currency page loading skeleton.
 * @author Yassim BEN HADDOU
 */

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function CurrencyLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading currency page"
      className="container mx-auto space-y-8 px-4 py-8"
    >
      {/* Header */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-80" />
      </div>

      {/* Disclaimer */}
      <Skeleton className="h-16 w-full rounded-md" />

      {/* Converter card */}
      <div className="max-w-lg space-y-4">
        <Card>
          <CardContent className="space-y-5 pt-6">
            <Skeleton className="h-10 w-full" />
            <div className="flex items-end gap-3">
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="size-10 shrink-0 rounded-md" />
              <Skeleton className="h-10 flex-1" />
            </div>
            <Skeleton className="h-20 w-full rounded-md" />
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-56" />
        <Card>
          <CardContent className="p-0">
            <div className="border-b bg-muted/40 px-4 py-3">
              <Skeleton className="h-4 w-full" />
            </div>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="border-b px-4 py-3 last:border-0">
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
