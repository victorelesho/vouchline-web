import { alpha, Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { LabelledValue } from './LabelledValue';

/**
 * One part of a card, set apart by a hairline and its own heading. The heading is the sharp text of the part; whatever
 * is inside follows the same pair everywhere: quiet labels and notes, bolder main text.
 */
export function CardSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section" sx={(theme) => ({ display: 'flex', flexDirection: 'column', gap: 1, pt: 2.5, borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}` })}>
      <Typography variant="h3" component="h3">
        {title}
      </Typography>
      {children}
    </Box>
  );
}

/** The key figures of a card on a softly tinted panel, each a quiet label over a bold value. */
export function FactsPanel({ facts }: { facts: { label: string; value: ReactNode }[] }) {
  return (
    <Box
      component="dl"
      sx={(theme) => ({
        m: 0,
        p: 2,
        borderRadius: 1.25,
        backgroundColor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.06),
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${facts.length}, minmax(0, 1fr))` },
        gap: 2,
      })}
    >
      {facts.map((fact) => (
        <LabelledValue key={fact.label} label={fact.label}>
          {fact.value}
        </LabelledValue>
      ))}
    </Box>
  );
}
