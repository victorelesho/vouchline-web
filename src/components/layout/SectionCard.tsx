import { Box, Card, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  /** What the section holds, in secondary text under the title. */
  description?: string;
  /** Buttons for the section, on the title's line (or under it on a phone). */
  action?: ReactNode;
  children: ReactNode;
}

/** A titled card that holds one part of a detail page. */
export function SectionCard({ title, description, action, children }: SectionCardProps) {
  return (
    <Card sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-start' }, gap: 1.5 }}>
        <Box>
          <Typography variant="h2" component="h2">
            {title}
          </Typography>
          {description ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          ) : null}
        </Box>
        {action ? <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{action}</Box> : null}
      </Box>
      {children}
    </Card>
  );
}
