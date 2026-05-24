/**
 * Currency and exchange rate domain models.
 * @author Yassim BEN HADDOU
 */

import { type CurrencyCode } from "../../lib/config/constants";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export interface ExchangeRate {
  base: CurrencyCode;
  date: string;
  rates: Record<string, number>;
  isFallback: boolean;
  fetchedAt: string; // ISO timestamp
}

export interface CurrencyConversion {
  from: CurrencyCode;
  to: CurrencyCode;
  rate: number;
  amount: number;
  converted: number;
}
