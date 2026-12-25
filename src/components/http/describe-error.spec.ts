import { describe, expect, it } from 'vitest';
import { ApiError } from './api-error';
import { describeError } from './describe-error';

describe('error messages people read', () => {
  it('uses the page override before the shared message', () => {
    const error = new ApiError(409, 'EMAIL_ALREADY_REGISTERED', 'raw', undefined);
    expect(describeError(error, { EMAIL_ALREADY_REGISTERED: 'Custom.' })).toBe('Custom.');
    expect(describeError(error)).toContain('already registered');
  });

  it('quotes a short request reference on a server failure and never the raw message', () => {
    const error = new ApiError(500, 'INTERNAL_ERROR', 'stack secrets', '12345678-aaaa-bbbb');
    const text = describeError(error);
    expect(text).toContain('Reference: 12345678.');
    expect(text).not.toContain('secrets');
  });

  it('says so when the network is down', () => {
    expect(describeError(new ApiError(0, undefined, 'x', undefined))).toContain('could not reach');
  });

  it('is generic for an unknown failure', () => {
    expect(describeError(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});
