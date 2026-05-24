import React from "react";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface DataDisclaimerProps {
  className?: string;
  /** Override the default title */
  title?: string;
  /** Override the default description */
  description?: string;
  /** Show a compact single-line variant */
  compact?: boolean;
}

const DEFAULT_TITLE = "Estimated data";
const DEFAULT_DESCRIPTION =
  "The costs shown are estimates for illustrative purposes only. " +
  "Figures do not reflect official cloud provider pricing and should " +
  "not be used for billing or budgeting decisions.";

export function DataDisclaimer({
  className,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  compact = false,
}: DataDisclaimerProps) {
  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-md border border-amber-300/60 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20 px-3 py-2 text-xs text-amber-700 dark:text-amber-400",
          className
        )}
        role="note"
        aria-label={title}
      >
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          <strong>{title}:</strong> {description}
        </span>
      </div>
    );
  }

  return (
    <Alert variant="warning" className={className} role="note">
      <Info className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  );
}
