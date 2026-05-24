import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface ErrorMessageProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  /** "inline" renders a compact alert; "page" renders a centred full-section state */
  variant?: "inline" | "page";
}

export function ErrorMessage({
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  onRetry,
  retryLabel = "Try again",
  className,
  variant = "inline",
}: ErrorMessageProps) {
  if (variant === "page") {
    return (
      <div
        className={cn(
          "flex min-h-[40vh] flex-col items-center justify-center gap-4 text-center px-4",
          className
        )}
        role="alert"
        aria-live="assertive"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle
            className="h-7 w-7 text-destructive"
            aria-hidden="true"
          />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground max-w-sm">{message}</p>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {retryLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Alert
      variant="destructive"
      className={cn("flex items-start gap-3", className)}
      role="alert"
      aria-live="assertive"
    >
      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        {message && (
          <p className="text-sm opacity-90 mt-0.5">{message}</p>
        )}
      </div>
      {onRetry && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onRetry}
          className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label={retryLabel}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only sm:ml-1">{retryLabel}</span>
        </Button>
      )}
    </Alert>
  );
}
