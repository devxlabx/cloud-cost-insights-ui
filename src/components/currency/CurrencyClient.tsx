"use client";

/**
 * Currency page client – converter widget + exchange rate table.
 * @author Yassim BEN HADDOU
 */

import { CurrencyConverter } from "@/features/currency/components/currency-converter";
import { CurrencySelector } from "@/features/currency/components/currency-selector";
import { useExchangeRates } from "@/features/currency/hooks/use-exchange-rates";
import {
  SUPPORTED_CURRENCIES,
  CURRENCY_LABELS,
  CURRENCY_SYMBOLS,
} from "@/features/currency/store/currency-store";
import { Card, CardContent } from "@/components/ui/card";

function ExchangeRateTable() {
  const { rates, isLoading, isFallback } = useExchangeRates();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Exchange Rates vs. USD</h2>
        <CurrencySelector />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Currency
                  </th>
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Code
                  </th>
                  <th scope="col" className="px-4 py-3 text-left font-medium">
                    Symbol
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Rate (1 USD =)
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td colSpan={4} className="px-4 py-3">
                          <div className="h-4 w-full animate-pulse rounded bg-muted" />
                        </td>
                      </tr>
                    ))
                  : SUPPORTED_CURRENCIES.map((code) => (
                      <tr
                        key={code}
                        className="border-b transition-colors hover:bg-muted/40 last:border-0"
                      >
                        <td className="px-4 py-3">{CURRENCY_LABELS[code]}</td>
                        <td className="px-4 py-3 font-mono font-medium">{code}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {CURRENCY_SYMBOLS[code]}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {code === "USD"
                            ? "1.0000"
                            : (rates.rates[code] ?? 1).toFixed(4)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <p className="mt-2 text-xs text-muted-foreground">
        {isFallback
          ? "Using cached reference rates — live API unavailable"
          : `Last updated: ${new Date(rates.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`}
      </p>
    </div>
  );
}

export function CurrencyClient() {
  return (
    <div className="space-y-10">
      <div className="max-w-sm">
        <CurrencyConverter />
      </div>
      <ExchangeRateTable />
    </div>
  );
}
