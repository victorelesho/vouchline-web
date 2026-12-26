import { Checkbox, FormControlLabel } from '@mui/material';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

interface FormCheckboxFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  disabled?: boolean;
}

/** A single yes-or-no choice. The label sits beside the box, as for every checkbox. */
export function FormCheckboxField<T extends FieldValues>({ control, name, label, disabled }: FormCheckboxFieldProps<T>) {
  const { field } = useController({ control, name });
  return (
    <FormControlLabel
      control={<Checkbox checked={Boolean(field.value)} onChange={(event) => field.onChange(event.target.checked)} onBlur={field.onBlur} slotProps={{ input: { ref: field.ref } }} disabled={disabled} />}
      label={label}
      sx={{ alignSelf: 'flex-start', mr: 0 }}
    />
  );
}
