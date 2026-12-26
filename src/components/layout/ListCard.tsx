import { alpha, Box, Card } from '@mui/material';
import type { ReactNode } from 'react';

interface ListCardProps {
  /** Tabs and filters, shown at the top of the card above the grid. */
  toolbar?: ReactNode;
  children: ReactNode;
}

/**
 * The one card a list lives in: filters on top, then the grid, then the paging footer.
 * It fills the room it is given, so the grid scrolls inside it while the header and footer stay put.
 */
export function ListCard({ toolbar, children }: ListCardProps) {
  return (
    <Card
      sx={(theme) => ({
        // A fixed height: the page header and top bar take about 232px, the card takes the rest of the screen,
        // so rows scroll inside it and the header band and paging footer stay in view.
        flex: 'none',
        height: 'calc(100dvh - 232px)',
        minHeight: 420,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: 'none',
        borderRadius: '14px',
        border: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
      })}
    >
      {toolbar ? <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap', px: 2, py: 2 }}>{toolbar}</Box> : null}
      {children}
    </Card>
  );
}
