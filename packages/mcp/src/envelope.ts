/**
 * MCP Response Envelope v1
 * Stable response contract for all MoonWitness MCP tools.
 */

export enum ErrorCode {
  /** Input validation failed - schema mismatch, missing required fields, invalid enum values. */
  VALIDATION_ERROR = "VALIDATION_ERROR",
  /** Requested resource not found - skin ID, DNA preset, component, etc. */
  NOT_FOUND = "NOT_FOUND",
  /** Internal server error - unexpected failure during processing. */
  INTERNAL_ERROR = "INTERNAL_ERROR",
  /** Operation not permitted - write/publish tools are not exposed. */
  PERMISSION_DENIED = "PERMISSION_DENIED",
  /** Token budget exceeded - response would exceed allocated token budget. */
  BUDGET_EXCEEDED = "BUDGET_EXCEEDED",
}

export interface McpError {
  readonly code: ErrorCode;
  readonly message: string;
  readonly path?: string;
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface TokenBudget {
  /** Estimated tokens consumed by this request/response cycle. */
  readonly used: number;
  /** Maximum tokens allocated for this operation. */
  readonly limit: number;
  /** Remaining tokens available for subsequent operations in the same session. */
  readonly remaining: number;
}

/**
 * Standard response envelope for all MCP tools.
 * @typeParam T - The shape of the successful response data.
 */
export interface McpResponse<T> {
  /** Whether the operation succeeded. */
  readonly ok: boolean;
  /** Response data when ok=true. */
  readonly data?: T;
  /** Error details when ok=false. */
  readonly error?: McpError;
  /** Token budget accounting for this operation. Always present. */
  readonly tokenBudget: TokenBudget;
  /** ISO-8601 timestamp of response generation. */
  readonly timestamp: string;
  /** Stable protocol version for client compatibility checks. */
  readonly protocolVersion: "1";
}

/**
 * Creates a successful MCP response with token budget tracking.
 */
export function createSuccessResponse<T>(
  data: T,
  tokenBudget: TokenBudget,
): McpResponse<T> {
  return {
    ok: true,
    data,
    tokenBudget,
    timestamp: new Date().toISOString(),
    protocolVersion: "1",
  };
}

/**
 * Creates a failed MCP response with token budget tracking.
 */
export function createErrorResponse(
  error: McpError,
  tokenBudget: TokenBudget,
): McpResponse<never> {
  return {
    ok: false,
    error,
    tokenBudget,
    timestamp: new Date().toISOString(),
    protocolVersion: "1",
  };
}

/**
 * Estimates token count for a JSON-serializable value.
 * Rough approximation: 1 token ≈ 4 characters for typical JSON.
 */
export function estimateTokens(value: unknown): number {
  const json = JSON.stringify(value);
  return Math.ceil(json.length / 4);
}

/**
 * Creates a token budget with default limits.
 */
export function createTokenBudget(
  used: number,
  limit: number = 8192,
): TokenBudget {
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}