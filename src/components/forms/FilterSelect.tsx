import { Box } from '@mui/material';
import { useId } from 'react';
import { FieldLabel } from './FieldLabel';
import { SelectInput, type SelectOption } from './SelectInput';

interface FilterSelectProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

/** A labelled drop-down for list filters, outside any form. */
export function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const id = useId();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: { sm: 220 } }}>
      <FieldLabel htmlFor={id} label={label} />
      <SelectInput id={id} value={value} options={options} onChange={onChange} />
    </Box>
  );
}
