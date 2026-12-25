import { alpha, Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** A small icon for the page, shown in a tile before the title. */
  icon?: ReactNode;
  /** The main action, such as "Invite team member". On a phone it sits under the title. */
  action?: ReactNode;
}

export function PageHeader({ title, description, icon, action }: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', sm: 'flex-end' },
        gap: 2,
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {icon ? (
            <Box
              aria-hidden="true"
              sx={(theme) => ({
                width: 48,
                height: 48,
                flex: 'none',
                display: 'grid',
                placeItems: 'center',
                borderRadius: 1,
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${alpha(theme.palette.text.primary, 0.1)}`,
              })}
            >
              {icon}
            </Box>
          ) : null}
          <Typography variant="h1" component="h1">
            {title}
          </Typography>
        </Box>
        {description ? (
          <Typography color="text.secondary" sx={{ mt: 0.75, maxWidth: 680 }}>
            {description}
          </Typography>
        ) : null}
      </Box>
      {action}
    </Box>
  );
}
