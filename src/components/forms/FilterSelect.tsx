import { Box, MenuItem, Select, useMediaQuery, useTheme } from '@mui/material';
import { useId } from 'react';
import { FieldLabel } from './FieldLabel';

interface FilterSelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

/** A labelled picker for list filters, outside any form. Native on a phone, a menu on a large screen. */
export function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const id = useId();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: { sm: 220 } }}>
      <FieldLabel htmlFor={id} label={label} />
      <Select id={id} size="small" fullWidth native={phone} value={value} onChange={(event) => onChange(String(event.target.value))}>
        {phone
          ? options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))
          : options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
      </Select>
    </Box>
  );
}
