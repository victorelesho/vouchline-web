import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

/** One fact (`wide` takes the full row of a grid): a small quiet label with its value under it, bolder and in the main text color, so the two are never mistaken. */
export function LabelledValue({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <Box sx={{ minWidth: 0, ...(wide ? { gridColumn: '1 / -1' } : {}) }}>
      <Typography component="dt" color="textSecondary" sx={{ fontSize: '0.75rem', fontWeight: 400, letterSpacing: '0.02em', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0, fontSize: '0.875rem', fontWeight: 600, color: 'text.primary', overflowWrap: 'anywhere' }}>
        {children}
      </Typography>
    </Box>
  );
}
