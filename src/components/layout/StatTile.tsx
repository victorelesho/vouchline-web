import { Card, Skeleton, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';

interface StatTileProps {
  label: string;
  /** The figure. Leave it undefined while it loads. */
  value: ReactNode | undefined;
  hint: string;
  /** Makes the tile a link into the area it counts. */
  to?: string;
}

/**
 * One figure with what it counts: a quiet label, the figure as the sharpest text, and a quiet hint under it.
 * The dashboards, the transaction totals and the portals all use it, so every figure reads the same way.
 */
export function StatTile({ label, value, hint, to }: StatTileProps) {
  return (
    <Card
      {...(to ? { component: RouterLink, to } : {})}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 0.75, ...(to ? { textDecoration: 'none', color: 'inherit', '&:hover': { backgroundColor: 'action.hover' } } : {}) }}
    >
      <Typography color="textSecondary" sx={{ fontSize: '0.8125rem', fontWeight: 500, letterSpacing: '0.01em' }}>
        {label}
      </Typography>
      {value === undefined ? (
        <Skeleton width={160} height={40} />
      ) : (
        <Typography sx={{ fontSize: '1.625rem', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.015em', fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
      )}
      <Typography color="textSecondary" sx={{ fontSize: '0.8125rem' }}>
        {hint}
      </Typography>
    </Card>
  );
}
