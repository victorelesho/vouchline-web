import { Box } from '@mui/material';
import type { ReactNode } from 'react';

/** Supporting detail beside a main fact: the main fact stays in the primary text color, this sits softer. */
export function Secondary({ children }: { children: ReactNode }) {
  return (
    <Box component="span" sx={{ color: 'text.secondary' }}>
      {children}
    </Box>
  );
}
