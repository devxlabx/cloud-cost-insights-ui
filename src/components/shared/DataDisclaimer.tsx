/**
 * Disclaimer banner for pages that display cost or pricing data.
 * @author Yassim BEN HADDOU
 */

import { InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DataDisclaimerProps {
  className?: string;
  message?: string;
}

export function DataDisclaimer({
  className,
  message = "Cost figures are estimates based on publicly available pricing data and may not reflect your actual cloud spend. Prices vary by commitment type, discount programs, and negotiated rates. Always verify with your cloud provider.",
}: DataDisclaimerProps) {
  return (
    <aside
      role="note"
      aria-label="Data disclaimer"
      className={cn(
        "flex gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300",
        className
      )}
    >
      <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </aside>
  );
}
