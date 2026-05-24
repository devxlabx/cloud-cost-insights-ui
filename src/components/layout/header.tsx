"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const SUPPORTED_CURRENCIES = [
  { code: "EUR", label: "EUR €" },
  { code: "USD", label: "USD $" },
  { code: "GBP", label: "GBP £" },
] as const;

type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number]["code"];

interface HeaderProps {
  currency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  onMobileMenuToggle?: () => void;
  className?: string;
}

/** Reads / toggles the "dark" class on <html> directly to avoid next-themes dep. */
function useColorScheme() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = stored ? stored === "dark" : prefersDark;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return { isDark, toggle };
}

export function Header({
  currency = "EUR",
  onCurrencyChange,
  onMobileMenuToggle,
  className,
}: HeaderProps) {
  const { isDark, toggle } = useColorScheme();

  return (
    <header
      className={cn(
        "flex h-16 items-center justify-between border-b bg-background px-4 sm:px-6",
        className
      )}
    >
      {/* Left: mobile menu trigger */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMobileMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>
        <span className="text-sm text-muted-foreground hidden sm:block">
          Cloud Cost Insights
        </span>
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-2">
        {/* Currency selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="currency-select" className="sr-only">
            Display currency
          </label>
          <Select
            value={currency}
            onValueChange={(val) => onCurrencyChange?.(val as CurrencyCode)}
          >
            <SelectTrigger
              id="currency-select"
              className="w-28 h-9 text-sm"
              aria-label={`Current currency: ${currency}`}
            >
              <SelectValue placeholder="Currency" />
            </SelectTrigger>
            <SelectContent>
              {SUPPORTED_CURRENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </div>
    </header>
  );
}
