import { Autocomplete, Select, TextField, useMediaQuery, useTheme } from '@mui/material';
import type { Ref } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectInputProps {
  id: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  onBlur?: () => void;
  inputRef?: Ref<unknown>;
  error?: boolean;
  placeholder?: string;
}

/**
 * The one drop-down. A large screen gets a smooth, searchable list; a phone gets the
 * device's own picker (web.md 7.1e). Both look and behave the same to the form around them.
 */
export function SelectInput({ id, value, options, onChange, onBlur, inputRef, error, placeholder = 'Select' }: SelectInputProps) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));

  if (phone) {
    return (
      <Select
        native
        id={id}
        size="small"
        fullWidth
        value={value}
        error={error}
        onBlur={onBlur}
        inputRef={inputRef}
        onChange={(event) => onChange(String(event.target.value))}
      >
        {value === '' && !options.some((option) => option.value === '') ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  }

  const selected = options.find((option) => option.value === value) ?? null;
  return (
    <Autocomplete<SelectOption, false, true>
      id={id}
      size="small"
      fullWidth
      disableClearable
      options={options}
      value={selected as SelectOption}
      isOptionEqualToValue={(a, b) => a.value === b.value}
      getOptionLabel={(option) => option?.label ?? ''}
      onChange={(_event, option) => onChange(option.value)}
      onBlur={onBlur}
      renderInput={(params) => <TextField {...params} inputRef={inputRef} error={error} placeholder={placeholder} />}
    />
  );
}
