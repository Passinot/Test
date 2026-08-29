export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'TIMEOUT'
      | 'NETWORK'
      | 'INVALID_JSON'
      | 'EMPTY_RESPONSE'
      | 'PARTIAL_RESPONSE'
      | 'RANDOM_FAILURE'
      | 'SESSION_EXPIRED'
      | 'SLOT_CONFLICT'
      | 'SLOT_EXPIRED'
      | 'DOUBLE_BOOKING'
      | 'UNKNOWN',
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type ApiResult<T> =
  | { ok: true; data: T; fromCache?: boolean }
  | { ok: false; error: ApiError };
