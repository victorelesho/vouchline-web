/** What the backend sends for a refused request (its `code` is machine-readable). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
    message: string,
    /** The id to quote when reporting a problem; it also appears in the server logs. */
    readonly requestId: string | undefined,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Codes every client handles (backend auth.constants.ts). */
export const SessionCode = {
  Unauthenticated: 'UNAUTHENTICATED',
  SignedInElsewhere: 'SESSION_SIGNED_IN_ELSEWHERE',
  SessionEnded: 'SESSION_ENDED',
} as const;
