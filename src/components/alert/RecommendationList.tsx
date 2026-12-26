import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { formatCalendarDate } from '../date-time';
import { StatusChip } from '../layout/StatusChip';
import { RecommendationStatus, type Recommendation } from '../../entities/alert/alert.interface';

interface Props {
  items: Recommendation[];
  actions?: (item: Recommendation) => ReactNode;
}

/** What Vouchline has asked for, with its due date and whether it is done (R35). */
export function RecommendationList({ items, actions }: Props) {
  return (
    <Box component="ul" aria-label="Recommendations" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {items.map((item) => {
        const done = item.status === RecommendationStatus.Done;
        return (
          <Box key={item._id} component="li" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusChip label={done ? 'Done' : 'Open'} tone={done ? 'success' : 'neutral'} />
              {item.dueDate ? (
                <Typography variant="body2" color="text.secondary">
                  Due {formatCalendarDate(item.dueDate)}
                </Typography>
              ) : null}
              {actions ? <Box sx={{ ml: { sm: 'auto' }, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>{actions(item)}</Box> : null}
            </Box>
            <Typography sx={{ overflowWrap: 'anywhere' }}>{item.text}</Typography>
          </Box>
        );
      })}
    </Box>
  );
}
