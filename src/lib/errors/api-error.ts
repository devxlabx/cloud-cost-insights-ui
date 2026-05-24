/**
 * Custom API error class for structured error handling.
 * @author Yassim BEN HADDOU
 */

export type ApiErrorCode =
  | "FETCH_FAILED"
  | "PARSE_FAILED"
  | "VALIDATION_FAILED"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "UNAUTHORIZED"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "UNKNOWN";

export interface ApiErrorOptions {
  code: ApiErrorCode;
  status?: number;
  url?: string;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number | undefined;
  readonly url: string | undefined;
  readonly cause: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.code = options.code;
    this.status = options.status;
    this.url = options.url;
    this.cause = options.cause;

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  isRetryable(): boolean {
    return (
      this.code === "NETWORK_ERROR" ||
      this.code === "TIMEOUT" ||
      (this.status !== undefined && this.status >= 500)
    );
  }

  isRateLimited(): boolean {
    return this.code === "RATE_LIMITED" || this.status === 429;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      status: this.status,
      url: this.url,
    };
  }
}
