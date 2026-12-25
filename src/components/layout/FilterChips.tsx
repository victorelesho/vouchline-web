import { Box, Chip } from '@mui/material';

interface FilterOption<V extends string> {
  value: V;
  label: string;
  count?: number;
}

interface FilterChipsProps<V extends string> {
  label: string;
  options: FilterOption<V>[];
  value: V;
  onChange: (value: V) => void;
}

/** A row of pills that pick one filter. The chosen one is also marked with `aria-pressed` and a heavier weight. */
export function FilterChips<V extends string>({ label, options, value, onChange }: FilterChipsProps<V>) {
  return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Chip
            key={option.value}
            clickable
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            variant={selected ? 'filled' : 'outlined'}
            label={option.count === undefined ? option.label : `${option.label} ${option.count}`}
            sx={(theme) => ({
              minHeight: 36,
              borderRadius: 999,
              ...(selected
                ? {
                    color: 'primary.main',
                    backgroundColor: theme.palette.action.selected,
                    border: 1,
                    borderColor: 'primary.main',
                    '&:hover': { backgroundColor: theme.palette.action.selected },
                  }
                : { fontWeight: 500 }),
            })}
          />
        );
      })}
    </Box>
  );
}
