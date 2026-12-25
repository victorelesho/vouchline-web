import dayjs, { type Dayjs } from 'dayjs';

/**
 * Calendar dates (CLAUDE.md sec. 5.8) travel as ISO instants at 00:00:00.000Z. The picker works
 * with a day on the screen, so a value goes in as that same year, month and day, and comes out
 * read from its own parts: never converted through the device's zone.
 */
export function toPickerDay(value: string | undefined): Dayjs | null {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value) : null;
  if (!match) return null;
  return dayjs(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

export function fromPickerDay(picked: Dayjs | null): string | undefined {
  if (!picked || !picked.isValid()) return undefined;
  return new Date(Date.UTC(picked.year(), picked.month(), picked.date())).toISOString();
}
