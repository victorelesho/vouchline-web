import { alpha, Box } from '@mui/material';
import type { ReactNode } from 'react';
import { RowMenu, type RowAction } from './DataView';

interface RecordRowProps {
  /** The main fact, in the primary text color. */
  title: ReactNode;
  /** Supporting detail under the title. */
  detail?: ReactNode;
  /** Status chips or a figure, shown at the end of the row. */
  trailing?: ReactNode;
  actions?: RowAction[];
}

/** One record in a list inside a card: what it is, its status, and its actions. */
export function RecordRow({ title, detail, trailing, actions }: RecordRowProps) {
  return (
    <Box
      component="li"
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        py: 1.25,
        borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
        '&:first-of-type': { borderTop: 'none' },
        // On a phone each record is its own block, so the list reads as separate items, not one long run.
        [theme.breakpoints.down('sm')]: {
          px: 1.75,
          py: 1.5,
          border: `1px solid ${alpha(theme.palette.text.primary, 0.1)}`,
          borderRadius: 1.5,
          backgroundColor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.06 : 0.03),
        },
      })}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{title}</Box>
        {detail ? (
          <Box
            sx={{
              color: 'text.secondary',
              fontSize: '0.875rem',
              fontWeight: 400,
            }}
          >
            {detail}
          </Box>
        ) : null}
      </Box>
      {trailing ? (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >
          {trailing}
        </Box>
      ) : null}
      {actions && actions.length > 0 ? <RowMenu actions={actions} /> : null}
    </Box>
  );
}

/** The list that holds record rows. */
export function RecordList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.25, sm: 0 },
      }}
    >
      {children}
    </Box>
  );
}
