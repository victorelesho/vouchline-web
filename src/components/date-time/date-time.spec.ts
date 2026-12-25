import { describe, expect, it } from 'vitest';
import { formatDateTime } from './index';

describe('time is shown in the business timezone the backend sent (sec. 5.8)', () => {
  it('moves a late-evening UTC instant into the next day in Lagos', () => {
    const text = formatDateTime('2026-01-15T23:30:00.000Z', 'Africa/Lagos');
    expect(text).toContain('16 Jan 2026');
    expect(text).toContain('00:30');
  });

  it('shows nothing for a bad value', () => {
    expect(formatDateTime('nope', 'UTC')).toBe('');
  });
});
