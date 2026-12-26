import { Box } from '@mui/material';
import type { ReactNode } from 'react';

/**
 * The search box, the filter chips and the refresh button of a list, in that order.
 * On a large screen they share one line, the button at the right. On a phone the search box takes the
 * first line with the refresh button beside it, and the chips get a line of their own below.
 */
export function ToolbarRow({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
        minWidth: 0,
        [theme.breakpoints.down('sm')]: {
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto',
          '& > :nth-child(1)': { gridColumn: 1, gridRow: 1 },
          '& > :nth-child(2)': { gridColumn: '1 / -1', gridRow: 2 },
          '& > :nth-child(3)': { gridColumn: 2, gridRow: 1 },
        },
      })}
    >
      {children}
    </Box>
  );
}
