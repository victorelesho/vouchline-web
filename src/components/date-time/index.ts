/**
 * Shows an instant (an ISO date and time ending in Z) in the business timezone
 * the backend sent (CLAUDE.md sec. 5.8). The zone is never written in the app.
 */
export function formatDateTime(isoInstant: string, timeZone: string): string {
  const date = new Date(isoInstant);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Shows a calendar date (an ISO date at 00:00:00.000Z) as the day it names. These are always formatted in UTC,
 * never in a viewer's or the business zone, so the day cannot shift (CLAUDE.md sec. 5.8).
 */
export function formatCalendarDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
