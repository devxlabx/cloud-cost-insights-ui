/**
 * Interactive widget to convert amounts between EUR / USD / GBP.
 * @author Yassim BEN HADDOU
 */

"use client";

import { useState } from "react";
import { ArrowLeftRight, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useExchangeRates } from "../hooks/use-exchange-rates";
import {
  SUPPORTED_CURRENCIES,
  CURRENCY_SYMBOLS,
  type SupportedCurrency,
} from "../store/currency-store";

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CurrencyConverter() {
  const { convert, rates, isLoading, isFallback } = useExchangeRates();

  const [amount, setAmount] = useState<string>("1000");
  const [from, setFrom] = useState<SupportedCurrency>("USD");
  const [to, setTo] = useState<SupportedCurrency>("EUR");

  const numericAmount = parseFloat(amount) || 0;
  const converted = convert(numericAmount, from, to);

  const fmtFrom = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: from,
    minimumFractionDigits: 2,
  }).format(numericAmount);

  const fmtTo = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: to,
    minimumFractionDigits: 2,
  }).format(converted);

  const rate = to !== from ? (rates.rates[to] ?? 1) / (rates.rates[from] ?? 1) : 1;

  function swapCurrencies() {
    setFrom(to);
    setTo(from);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Currency Converter</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isFallback && (
          <div
            className="flex items-center gap-2 rounded-md bg-muted p-2 text-xs text-muted-foreground"
            role="status"
          >
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Using estimated exchange rates (live rates unavailable)
          </div>
        )}

        {/* Amount input */}
        <div>
          <label htmlFor="converter-amount" className="mb-1 block text-sm font-medium">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              {CURRENCY_SYMBOLS[from]}
            </span>
            <input
              id="converter-amount"
              type="number"
              min={0}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-md border border-input bg-background py-2 pl-7 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Amount to convert"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Currency selectors with swap */}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label htmlFor="converter-from" className="mb-1 block text-xs text-muted-foreground">
              From
            </label>
            <select
              id="converter-from"
              value={from}
              onChange={(e) => setFrom(e.target.value as SupportedCurrency)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={isLoading}
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={swapCurrencies}
            className="mt-5 shrink-0"
            aria-label="Swap currencies"
            disabled={isLoading}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          <div className="flex-1">
            <label htmlFor="converter-to" className="mb-1 block text-xs text-muted-foreground">
              To
            </label>
            <select
              id="converter-to"
              value={to}
              onChange={(e) => setTo(e.target.value as SupportedCurrency)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={isLoading}
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Result */}
        <div
          className="rounded-lg bg-muted/50 p-4 text-center"
          aria-live="polite"
          aria-label={`${fmtFrom} equals ${fmtTo}`}
        >
          <p className="text-lg font-bold">{fmtTo}</p>
          {from !== to && (
            <p className="mt-1 text-xs text-muted-foreground">
              1 {from} = {rate.toFixed(4)} {to}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
