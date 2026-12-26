import { Autocomplete, Box, FormHelperText, TextField } from '@mui/material';
import { useEffect, useId, useState } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import type { OrganizationOption } from '../../entities/transaction/transaction.interface';
import { useQuery } from '../query';
import { FieldLabel } from './FieldLabel';

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  /** Looks organizations up by the typed text, so the list never has to hold them all. */
  search: (text: string) => Promise<OrganizationOption[]>;
  /** Identifies the lookup in the cache (the kind of organization being looked up). */
  cacheKey: readonly unknown[];
  /** Organizations that cannot be chosen again, such as investors already holding a position. */
  exclude?: ReadonlySet<string>;
}

const TYPING_DELAY_MS = 300;

/** A type-to-search organization picker: the server finds matches as you type, so a long list never gets cut off. */
export function FormOrganizationField<T extends FieldValues>({ control, name, label, required, search, cacheKey, exclude }: Props<T>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;
  const [typed, setTyped] = useState('');
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<OrganizationOption | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setText(typed.trim()), TYPING_DELAY_MS);
    return () => clearTimeout(timer);
  }, [typed]);
  const found = useQuery({ queryKey: [...cacheKey, 'search', text], queryFn: () => search(text), placeholderData: (previous) => previous });
  const options = (found.data ?? []).filter((option) => !exclude?.has(option._id));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <FieldLabel htmlFor={id} label={label} required={required} />
      <Autocomplete<OrganizationOption, false, false, false>
        id={id}
        size="small"
        fullWidth
        options={chosen && !options.some((option) => option._id === chosen._id) ? [chosen, ...options] : options}
        value={field.value ? (chosen?._id === field.value ? chosen : null) : null}
        // The server already matched the text, so the list is not filtered again here.
        filterOptions={(all) => all}
        loading={found.isFetching}
        isOptionEqualToValue={(a, b) => a._id === b._id}
        getOptionLabel={(option) => option.name}
        onInputChange={(_event, value, reason) => {
          if (reason === 'input') setTyped(value);
          if (reason === 'clear') setTyped('');
        }}
        onChange={(_event, option) => {
          setChosen(option);
          field.onChange(option?._id ?? '');
        }}
        onBlur={field.onBlur}
        noOptionsText={text ? 'No organization matches.' : 'No organizations yet.'}
        renderInput={(params) => <TextField {...params} inputRef={field.ref} error={Boolean(error)} placeholder="Type to search" />}
      />
      {error ? (
        <FormHelperText error role="alert" sx={{ mx: 0 }}>
          {error}
        </FormHelperText>
      ) : null}
    </Box>
  );
}
