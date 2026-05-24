/**
 * Dropdown to select the global display currency.
 * Reads/writes from the Zustand currency store.
 * @author Yassim BEN HADDOU
 */

"use client";

import {
  SUPPORTED_CURRENCIES,
  CURRENCY_LABELS,
  useCurrencyStore,
  type SupportedCurrency,
} from "../store/currency-store";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CurrencySelectorProps {
  className?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CurrencySelector({ className }: CurrencySelectorProps) {
  const { currency, setCurrency } = useCurrencyStore();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setCurrency(e.target.value as SupportedCurrency);
  }

  return (
    <div className={className}>
      <label
        htmlFor="global-currency-selector"
        className="sr-only"
      >
        Display currency
      </label>
      <select
        id="global-currency-selector"
        value={currency}
        onChange={handleChange}
        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label="Select display currency"
      >
        {SUPPORTED_CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {CURRENCY_LABELS[c]}
          </option>
        ))}
      </select>
    </div>
  );
}
