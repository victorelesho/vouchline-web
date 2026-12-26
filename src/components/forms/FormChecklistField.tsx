import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { FieldLabel } from './FieldLabel';

interface ChecklistOption {
  value: string;
  label: string;
}

interface FormChecklistFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: ChecklistOption[];
  /** What to say when there is nothing to choose from. */
  emptyText: string;
  disabled?: boolean;
  help?: string;
}

/** Choose any number of options. The stored value is the list of chosen values, in the order of the options. */
export function FormChecklistField<T extends FieldValues>({ control, name, label, options, emptyText, disabled, help }: FormChecklistFieldProps<T>) {
  const { field } = useController({ control, name });
  const chosen = new Set<string>((field.value as string[] | undefined) ?? []);
  const toggle = (value: string, on: boolean) => {
    const next = new Set(chosen);
    if (on) next.add(value);
    else next.delete(value);
    field.onChange(options.filter((option) => next.has(option.value)).map((option) => option.value));
  };
  return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
      <FieldLabel htmlFor="" label={label} help={help} />
      {options.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {emptyText}
        </Typography>
      ) : (
        options.map((option) => (
          <FormControlLabel
            key={option.value}
            sx={{ mr: 0, alignSelf: 'flex-start' }}
            label={option.label}
            control={<Checkbox checked={chosen.has(option.value)} disabled={disabled} onChange={(event) => toggle(option.value, event.target.checked)} />}
          />
        ))
      )}
    </Box>
  );
}
