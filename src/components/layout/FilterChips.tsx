import { alpha, Box, ButtonBase } from '@mui/material';

type Tone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

interface FilterOption<V extends string> {
  value: V;
  label: string;
  /** The color the word takes, so a status reads at a glance. */
  tone?: Tone;
}

interface FilterChipsProps<V extends string> {
  label: string;
  options: FilterOption<V>[];
  value: V;
  onChange: (value: V) => void;
}

/** Tabs for one choice of filter. The chosen one sits on a soft wash and carries `aria-pressed`. */
export function FilterChips<V extends string>({ label, options, value, onChange }: FilterChipsProps<V>) {
  return (
    // On a phone the chips stay on one line and slide sideways if they do not fit, never wrapping onto several lines.
    <Box role="group" aria-label={label} sx={{ display: 'flex', gap: 0.5, flexWrap: { xs: 'nowrap', sm: 'wrap' }, overflowX: { xs: 'auto', sm: 'visible' }, minWidth: 0 }}>
      {options.map((option) => {
        const selected = option.value === value;
        const tone = option.tone ?? 'primary';
        return (
          <ButtonBase
            key={option.value}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            sx={(theme) => {
              const color = tone === 'neutral' ? theme.palette.text.secondary : theme.palette[tone].main;
              return {
                minHeight: { xs: 44, sm: 36 },
                flexShrink: 0,
                px: 1.75,
                borderRadius: 1,
                fontWeight: 600,
                fontSize: '0.8125rem',
                color,
                border: '1px solid transparent',
                ...(selected ? { backgroundColor: alpha(color, 0.12), borderColor: alpha(color, 0.35) } : { '&:hover': { backgroundColor: alpha(color, 0.08) } }),
              };
            }}
          >
            {option.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
