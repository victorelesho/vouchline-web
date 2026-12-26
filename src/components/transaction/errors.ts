import { ApiError, describeError } from '../http';

/**
 * Words for a failed change to a transaction. The backend's own message says which rule was broken
 * (for example "A repayment cannot be more than the outstanding amount."), so those are shown as sent.
 */
export function describeChangeError(error: unknown): string {
  if (error instanceof ApiError && (error.code === 'INVALID_STATE' || error.code === 'INVALID_INPUT' || error.code === 'SELF_REVIEW') && error.message) {
    return error.message;
  }
  return describeError(error, {
    STALE_RECORD: 'Someone else changed this just now. It has been reloaded, so please check it and try again.',
  });
}
