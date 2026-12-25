import { Box, FormHelperText, MenuItem, Select, useMediaQuery, useTheme } from '@mui/material';
import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { FieldLabel } from './FieldLabel';

interface Option {
  value: string;
  label: string;
}

interface FormSelectFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: Option[];
  required?: boolean;
  help?: string;
}

/** On a phone the device's own picker opens (a native sheet); on a large screen, MUI's menu. */
export function FormSelectField<T extends FieldValues>({ control, name, label, options, required, help }: FormSelectFieldProps<T>) {
  const id = useId();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <FieldLabel htmlFor={id} label={label} required={required} help={help} />
      <Select
        id={id}
        size="small"
        fullWidth
        native={phone}
        name={field.name}
        value={field.value ?? ''}
        onChange={field.onChange}
        onBlur={field.onBlur}
        inputRef={field.ref}
        error={Boolean(error)}
        displayEmpty
      >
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
      {error ? (
        <FormHelperText error role="alert" sx={{ mx: 0 }}>
          {error}
        </FormHelperText>
      ) : null}
    </Box>
  );
}
