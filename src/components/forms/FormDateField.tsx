import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { DateField } from './DateField';

interface FormDateFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
}

/** The one date picker, inside a form: the stored value is a calendar date (ISO 8601 at 00:00:00.000Z) or empty. */
export function FormDateField<T extends FieldValues>({ control, name, label, required }: FormDateFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  return (
    <DateField
      fullWidth
      label={label}
      required={required}
      value={(field.value as string | undefined) || undefined}
      onChange={(next) => field.onChange(next ?? '')}
      error={fieldState.error?.message}
    />
  );
}
