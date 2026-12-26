import { Box, Card, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  /** What the section holds, in secondary text under the title. */
  description?: string;
  /** Buttons or a menu for the section, on the title's line, at the right. */
  action?: ReactNode;
  children: ReactNode;
}

/** A titled card that holds one part of a detail page. */
// On a phone a card with a description puts its action under it, so the description gets the full width.
export function SectionCard({ title, description, action, children }: SectionCardProps) {
  return (
    <Card sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: description ? 'column' : 'row', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: description ? 'stretch' : 'center', sm: description ? 'flex-start' : 'center' }, gap: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h2" component="h2">
            {title}
          </Typography>
          {description ? (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          ) : null}
        </Box>
        {action ? <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: { xs: description ? 'flex-start' : 'flex-end', sm: 'flex-end' }, flexWrap: 'wrap', flexShrink: 0, maxWidth: { xs: description ? '100%' : '70%', sm: '70%' } }}>{action}</Box> : null}
      </Box>
      {children}
    </Card>
  );
}
