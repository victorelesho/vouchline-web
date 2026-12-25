import { Box, OutlinedInput } from '@mui/material';
import { useId } from 'react';
import { FieldLabel } from './FieldLabel';

interface DateFieldProps {
  label: string;
  /** A calendar date as an ISO 8601 instant at 00:00:00.000Z, or `undefined` when empty. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

/** The picker's text is `YYYY-MM-DD`; the day is read from its own parts, never through the device's zone. */
function toCalendarDate(picked: string): string | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(picked);
  if (!match) return undefined;
  const [, year, month, day] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toISOString();
}

/**
 * The one date picker (CLAUDE.md sec. 5.8). It builds a calendar date from the
 * picked year, month and day as UTC midnight, never from local midnight. It uses the
 * device's own date picker, which is also the native sheet on a phone.
 */
export function DateField({ label, value, onChange }: DateFieldProps) {
  const id = useId();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: { sm: 180 } }}>
      <FieldLabel htmlFor={id} label={label} />
      <OutlinedInput
        id={id}
        size="small"
        fullWidth
        type="date"
        value={value ? value.slice(0, 10) : ''}
        onChange={(event) => onChange(toCalendarDate(event.target.value))}
        inputProps={{ 'aria-label': label }}
      />
    </Box>
  );
}
