"use client";

/**
 * Interactive currency converter with static exchange rates.
 * @author Yassim BEN HADDOU
 */

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRightLeftIcon } from "lucide-react";

// Static rates relative to USD – refresh from an API in production
export const EXCHANGE_RATES: Record<string, { rate: number; symbol: string; name: string }> = {
  USD: { rate: 1.0,    symbol: "$",  name: "US Dollar" },
  EUR: { rate: 0.921,  symbol: "€",  name: "Euro" },
  GBP: { rate: 0.789,  symbol: "£",  name: "British Pound" },
  JPY: { rate: 149.8,  symbol: "¥",  name: "Japanese Yen" },
  CAD: { rate: 1.362,  symbol: "C$", name: "Canadian Dollar" },
  AUD: { rate: 1.531,  symbol: "A$", name: "Australian Dollar" },
  CHF: { rate: 0.906,  symbol: "Fr", name: "Swiss Franc" },
  CNY: { rate: 7.241,  symbol: "¥",  name: "Chinese Yuan" },
  INR: { rate: 83.1,   symbol: "₹",  name: "Indian Rupee" },
  BRL: { rate: 4.976,  symbol: "R$", name: "Brazilian Real" },
  SGD: { rate: 1.341,  symbol: "S$", name: "Singapore Dollar" },
  KRW: { rate: 1327.0, symbol: "₩",  name: "South Korean Won" },
};

const RATE_DATE = "2026-05-20";
const RATE_SOURCE = "Static reference rates (indicative only)";

export function CurrencyConverter() {
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");

  const converted = useMemo(() => {
    const num = parseFloat(amount);
    if (!Number.isFinite(num)) return null;
    const fromRate = EXCHANGE_RATES[from]?.rate ?? 1;
    const toRate = EXCHANGE_RATES[to]?.rate ?? 1;
    return (num / fromRate) * toRate;
  }, [amount, from, to]);

  function swap() {
    setFrom(to);
    setTo(from);
  }

  const toMeta = EXCHANGE_RATES[to];
  const fromMeta = EXCHANGE_RATES[from];

  const formatter = (currency: string) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: currency === "JPY" || currency === "KRW" ? 0 : 2,
    });

  return (
    <div className="space-y-8">
      {/* Converter card */}
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Currency Converter</CardTitle>
          <CardDescription>
            Convert cloud cost estimates between currencies.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col gap-1">
            <label htmlFor="conv-amount" className="text-xs text-muted-foreground">
              Amount
            </label>
            <Input
              id="conv-amount"
              type="number"
              min={0}
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount…"
            />
          </div>

          <div className="flex items-end gap-3">
            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor="conv-from" className="text-xs text-muted-foreground">
                From
              </label>
              <select
                id="conv-from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {Object.entries(EXCHANGE_RATES).map(([code, meta]) => (
                  <option key={code} value={code}>
                    {code} – {meta.name}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={swap}
              aria-label="Swap currencies"
              className="shrink-0"
            >
              <ArrowRightLeftIcon className="size-4" />
            </Button>

            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor="conv-to" className="text-xs text-muted-foreground">
                To
              </label>
              <select
                id="conv-to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {Object.entries(EXCHANGE_RATES).map(([code, meta]) => (
                  <option key={code} value={code}>
                    {code} – {meta.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {converted !== null && fromMeta && toMeta ? (
            <div className="rounded-md bg-muted px-4 py-3">
              <p className="text-xs text-muted-foreground">Result</p>
              <p className="text-2xl font-bold tabular-nums">
                {formatter(to).format(converted)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                1 {from} = {(EXCHANGE_RATES[to]!.rate / EXCHANGE_RATES[from]!.rate).toFixed(4)}{" "}
                {to}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Enter a valid amount above.</p>
          )}

          <p className="text-xs text-muted-foreground">
            Rates as of {RATE_DATE} &middot; {RATE_SOURCE}
          </p>
        </CardContent>
      </Card>

      {/* Exchange rates table */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Exchange Rates vs. USD</h2>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th scope="col" className="px-4 py-3 text-left font-medium">Currency</th>
                    <th scope="col" className="px-4 py-3 text-left font-medium">Code</th>
                    <th scope="col" className="px-4 py-3 text-left font-medium">Symbol</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Rate (1 USD =)</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(EXCHANGE_RATES).map(([code, meta]) => (
                    <tr
                      key={code}
                      className="border-b transition-colors hover:bg-muted/40 last:border-0"
                    >
                      <td className="px-4 py-3">{meta.name}</td>
                      <td className="px-4 py-3 font-mono font-medium">{code}</td>
                      <td className="px-4 py-3 text-muted-foreground">{meta.symbol}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {code === "USD" ? "1.0000" : meta.rate.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        <p className="mt-2 text-xs text-muted-foreground">
          Source: {RATE_SOURCE} &middot; Last updated: {RATE_DATE}
        </p>
      </div>
    </div>
  );
}
