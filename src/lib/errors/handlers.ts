/**
 * Error handling utilities for API calls and data processing.
 * @author Yassim BEN HADDOU
 */

import { ApiError, ApiErrorCode } from "./api-error";

/**
 * Wraps an unknown thrown value into an ApiError.
 */
export function toApiError(error: unknown, url?: string): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof TypeError && error.message.includes("fetch")) {
    return new ApiError("Network request failed", {
      code: "NETWORK_ERROR",
      url,
      cause: error,
    });
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError("Request timed out", {
      code: "TIMEOUT",
      url,
      cause: error,
    });
  }

  if (error instanceof SyntaxError) {
    return new ApiError("Failed to parse response", {
      code: "PARSE_FAILED",
      url,
      cause: error,
    });
  }

  const message = error instanceof Error ? error.message : "Unknown error occurred";
  return new ApiError(message, {
    code: "UNKNOWN",
    url,
    cause: error,
  });
}

/**
 * Maps an HTTP status code to an ApiErrorCode.
 */
export function statusToErrorCode(status: number): ApiErrorCode {
  if (status === 401 || status === 403) return "UNAUTHORIZED";
  if (status === 404) return "NOT_FOUND";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 400 && status < 500) return "FETCH_FAILED";
  return "FETCH_FAILED";
}

/**
 * Returns a human-readable fallback message for a given ApiError.
 */
export function getFallbackMessage(error: ApiError): string {
  switch (error.code) {
    case "NETWORK_ERROR":
      return "Unable to connect. Using cached data.";
    case "TIMEOUT":
      return "Request timed out. Using cached data.";
    case "RATE_LIMITED":
      return "API rate limit reached. Using cached data.";
    case "NOT_FOUND":
      return "Resource not found. Using cached data.";
    case "UNAUTHORIZED":
      return "API access denied. Using cached data.";
    case "VALIDATION_FAILED":
      return "Unexpected data format. Using cached data.";
    default:
      return "An error occurred. Using cached data.";
  }
}

/**
 * Safely executes an async operation and returns [data, error].
 * Inspired by Go-style error handling – no try/catch at call site.
 */
export async function safeAsync<T>(
  fn: () => Promise<T>
): Promise<[T, null] | [null, ApiError]> {
  try {
    const data = await fn();
    return [data, null];
  } catch (err) {
    return [null, toApiError(err)];
  }
}

/**
 * Returns true if the error should trigger a fallback to local data.
 */
export function shouldUseFallback(error: unknown): boolean {
  if (error instanceof ApiError) {
    return true; // All API errors trigger fallback
  }
  return error instanceof Error;
}
