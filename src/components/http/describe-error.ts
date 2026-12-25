import { ApiError } from './api-error';

/** Plain-language messages for the codes the backend sends. Pages add their own with `overrides`. */
const MESSAGES: Record<string, string> = {
  RATE_LIMITED: 'Too many attempts. Please wait a few minutes and try again.',
  EMAIL_ALREADY_REGISTERED: 'That email address is already registered.',
  ORGANIZATION_NAME_TAKEN: 'An organization with that name already exists.',
  INVALID_STATE: 'That is no longer possible, because the record has changed. Refresh and try again.',
  OWNER_ACCOUNT_PROTECTED: 'The owner account cannot be changed this way.',
  RESOURCE_NOT_FOUND: 'That record could not be found. It may have been removed.',
  FORBIDDEN: 'You do not have access to this.',
};

/** Words to show a person for any failure; quotes the reference so support can find it. */
export function describeError(error: unknown, overrides: Record<string, string> = {}): string {
  if (!(error instanceof ApiError)) return 'Something went wrong. Please try again.';
  if (error.status === 0) return 'We could not reach Vouchline. Check your connection and try again.';
  const known = (error.code && (overrides[error.code] ?? MESSAGES[error.code])) || undefined;
  if (known) return known;
  if (error.status >= 500) {
    const reference = error.requestId ? ` Reference: ${error.requestId.slice(0, 8)}.` : '';
    return `Something went wrong on our side. Please try again.${reference}`;
  }
  return error.message || 'That did not work. Please check what you entered.';
}
