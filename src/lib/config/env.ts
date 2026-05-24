/**
 * Environment variable accessors with type-safe defaults.
 * All NEXT_PUBLIC_ variables are available on both client and server.
 * @author Yassim BEN HADDOU
 */

function getEnv(key: string, defaultValue: string): string {
  const value =
    typeof process !== "undefined" ? process.env[key] : undefined;
  return value ?? defaultValue;
}

function getBoolEnv(key: string, defaultValue: boolean): boolean {
  const raw = getEnv(key, String(defaultValue));
  return raw === "true" || raw === "1";
}

export const env = {
  /** Display name for the application */
  appName: getEnv("NEXT_PUBLIC_APP_NAME", "Cloud Cost Insights"),

  /** Default currency code */
  defaultCurrency: getEnv("NEXT_PUBLIC_DEFAULT_CURRENCY", "EUR"),

  /** Whether to call real remote APIs (vs always using fallback data) */
  enableRemoteApis: getBoolEnv("NEXT_PUBLIC_ENABLE_REMOTE_APIS", true),

  /** Base URL for ExchangeRate.host */
  exchangeRateApiUrl: getEnv(
    "NEXT_PUBLIC_EXCHANGE_RATE_API_URL",
    "https://api.exchangerate.host"
  ),

  /** Base URL for REST Countries */
  restCountriesApiUrl: getEnv(
    "NEXT_PUBLIC_REST_COUNTRIES_API_URL",
    "https://restcountries.com/v3.1"
  ),

  /** Default request timeout in milliseconds */
  requestTimeoutMs: 8_000,

  /** Node environment */
  nodeEnv: getEnv("NODE_ENV", "development"),

  isDevelopment(): boolean {
    return this.nodeEnv === "development";
  },

  isProduction(): boolean {
    return this.nodeEnv === "production";
  },
} as const;
