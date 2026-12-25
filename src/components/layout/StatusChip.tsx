import { alpha, Chip, type Theme } from '@mui/material';

export type StatusTone = 'success' | 'warning' | 'neutral' | 'primary';

interface StatusChipProps {
  label: string;
  tone: StatusTone;
}

function colorFor(theme: Theme, tone: StatusTone): string {
  if (tone === 'neutral') return theme.palette.text.secondary;
  const color = theme.palette[tone];
  // Readable text on a light wash: the dark shade in light mode, the light shade in dark mode.
  return theme.palette.mode === 'dark' ? color.light : color.dark;
}

/** A status in words, with a dot as a second marker, so color is never the only sign. */
export function StatusChip({ label, tone }: StatusChipProps) {
  return (
    <Chip
      size="small"
      label={label}
      sx={(theme) => ({
        color: colorFor(theme, tone),
        backgroundColor: alpha(colorFor(theme, tone), 0.1),
        height: 24,
        fontSize: '0.8125rem',
        '& .MuiChip-label': { paddingInline: '6px 10px' },
        '&::before': {
          content: '""',
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: 'currentColor',
          marginLeft: 1.25,
        },
      })}
    />
  );
}
