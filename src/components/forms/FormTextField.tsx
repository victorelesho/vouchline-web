import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Box, FormHelperText, IconButton, InputAdornment, OutlinedInput } from '@mui/material';
import { useId, useState } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { FieldLabel } from './FieldLabel';

export type TextKind = 'text' | 'email' | 'password' | 'tel';

interface FormTextFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** Email and password fields get their icon and keyboard from the kind, here and nowhere else. */
  kind?: TextKind;
  required?: boolean;
  help?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'email' | 'tel';
  /** Cleans what is typed before it is stored, such as keeping only the digits an amount may hold. */
  transform?: (typed: string) => string;
  /** A short unit shown at the end of the input, such as a currency code. It is text, not part of the value. */
  suffix?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  /** A longer text, shown in a box that grows with what is typed. */
  multiline?: boolean;
}

const KEYBOARD: Record<TextKind, 'text' | 'email' | 'tel'> = { text: 'text', email: 'email', password: 'text', tel: 'tel' };

/** The one text input every form uses (web.md 7.1c). */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  kind = 'text',
  required,
  help,
  placeholder,
  autoComplete,
  inputMode,
  transform,
  suffix,
  readOnly,
  autoFocus,
  multiline,
}: FormTextFieldProps<T>) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;
  const startIcon = kind === 'email' ? <MailOutlinedIcon /> : kind === 'password' ? <LockOutlinedIcon /> : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <FieldLabel htmlFor={id} label={label} required={required} help={help} />
      <OutlinedInput
        id={id}
        size="small"
        fullWidth
        type={kind === 'password' ? (revealed ? 'text' : 'password') : kind === 'email' ? 'email' : kind === 'tel' ? 'tel' : 'text'}
        name={field.name}
        value={field.value ?? ''}
        onChange={transform ? (event) => field.onChange(transform(event.target.value)) : field.onChange}
        onBlur={field.onBlur}
        inputRef={field.ref}
        error={Boolean(error)}
        placeholder={placeholder}
        readOnly={readOnly}
        autoFocus={autoFocus}
        multiline={multiline}
        minRows={multiline ? 3 : undefined}
        startAdornment={startIcon ? <InputAdornment position="start">{startIcon}</InputAdornment> : undefined}
        endAdornment={
          suffix ? (
            <InputAdornment position="end">{suffix}</InputAdornment>
          ) : kind === 'password' ? (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                size="small"
                aria-label={revealed ? 'Hide password' : 'Show password'}
                aria-pressed={revealed}
                onClick={() => setRevealed((value) => !value)}
                onMouseDown={(event) => event.preventDefault()}
              >
                {revealed ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
              </IconButton>
            </InputAdornment>
          ) : undefined
        }
        inputProps={{
          inputMode: inputMode ?? KEYBOARD[kind],
          autoComplete: autoComplete ?? (kind === 'email' ? 'email' : 'off'),
          'aria-invalid': Boolean(error),
          'aria-describedby': error ? `${id}-error` : undefined,
          autoCapitalize: kind === 'email' || kind === 'password' ? 'none' : undefined,
          spellCheck: kind === 'text' ? undefined : false,
        }}
      />
      {error ? (
        <FormHelperText id={`${id}-error`} error role="alert" sx={{ mx: 0 }}>
          {error}
        </FormHelperText>
      ) : null}
    </Box>
  );
}
