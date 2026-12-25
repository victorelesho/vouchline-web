import { Box, Card, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  text: string;
  actions?: ReactNode;
}

/** The same calm empty page everywhere, so a blank list never looks broken. */
export function EmptyState({ icon, title, text, actions }: EmptyStateProps) {
  return (
    <Card sx={{ p: { xs: 3, sm: 5 }, display: 'flex', flexDirection: 'column', gap: 1.25, alignItems: 'center', textAlign: 'center' }}>
      <Box
        sx={(theme) => ({
          width: 44,
          height: 44,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: theme.palette.action.selected,
        })}
      >
        {icon}
      </Box>
      <Typography variant="h2" component="h2">
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
        {text}
      </Typography>
      {actions ? <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center', mt: 0.5 }}>{actions}</Box> : null}
    </Card>
  );
}
