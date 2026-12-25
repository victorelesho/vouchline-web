import { Box, FormHelperText } from '@mui/material';
import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { FieldLabel } from './FieldLabel';
import { SelectInput, type SelectOption } from './SelectInput';

interface FormSelectFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: SelectOption[];
  required?: boolean;
  help?: string;
}

export function FormSelectField<T extends FieldValues>({ control, name, label, options, required, help }: FormSelectFieldProps<T>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <FieldLabel htmlFor={id} label={label} required={required} help={help} />
      <SelectInput id={id} value={field.value ?? ''} options={options} onChange={field.onChange} onBlur={field.onBlur} inputRef={field.ref} error={Boolean(error)} />
      {error ? (
        <FormHelperText error role="alert" sx={{ mx: 0 }}>
          {error}
        </FormHelperText>
      ) : null}
    </Box>
  );
}
