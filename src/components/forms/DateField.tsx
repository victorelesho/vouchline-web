import { Box } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useId } from 'react';
import { fromPickerDay, toPickerDay } from './calendar-day';
import { FieldLabel } from './FieldLabel';

interface DateFieldProps {
  label: string;
  /** A calendar date as an ISO 8601 instant at 00:00:00.000Z, or `undefined` when empty. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

/**
 * The one date picker (CLAUDE.md sec. 5.8): MUI's DatePicker, with the label above the input like
 * every other field. It builds a calendar date from the picked year, month and day as UTC
 * midnight, never from local midnight (see `calendar-day.ts`). On a phone MUI opens it as a
 * full-screen dialog.
 */
export function DateField({ label, value, onChange }: DateFieldProps) {
  const id = useId();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, width: { sm: 180 }, flex: 'none' }}>
      <FieldLabel htmlFor={id} label={label} />
      <DatePicker
        value={toPickerDay(value)}
        onChange={(picked) => onChange(fromPickerDay(picked))}
        format="DD/MM/YYYY"
        slotProps={{
          textField: { id, size: 'small', fullWidth: true },
          field: { clearable: true, onClear: () => onChange(undefined) },
        }}
      />
    </Box>
  );
}
