import { alpha, Box, Typography } from '@mui/material';
import { formatCalendarDate } from '../date-time';
import { RowMenu, type RowAction } from '../layout/DataView';
import { StatusChip } from '../layout/StatusChip';
import { RecommendationStatus, type Recommendation } from '../../entities/alert/alert.interface';

interface Props {
  items: Recommendation[];
  actions?: (item: Recommendation) => RowAction[];
  /** An action is running, so the menus wait. */
  busy?: boolean;
}

/** What Vouchline has asked for, with its due date and whether it is done (R35). */
export function RecommendationList({ items, actions, busy }: Props) {
  return (
    <Box
      component="ul"
      aria-label="Recommendations"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.25, sm: 0 },
      }}
    >
      {items.map((item) => {
        const done = item.status === RecommendationStatus.Done;
        return (
          <Box
            key={item._id}
            component="li"
            sx={(theme) => ({
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
              py: 2,
              borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
              '&:first-of-type': { borderTop: 'none', pt: 0 },
              '&:last-of-type': { pb: 0 },
              [theme.breakpoints.down('sm')]: {
                px: 1.75,
                py: 1.5,
                '&:first-of-type, &:last-of-type': { py: 1.5 },
                border: `1px solid ${alpha(theme.palette.text.primary, 0.1)}`,
                borderRadius: 1.5,
                backgroundColor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.06 : 0.03),
              },
            })}
          >
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                flexWrap: 'wrap',
              }}
            >
              <StatusChip label={done ? 'Done' : 'Open'} tone={done ? 'success' : 'neutral'} />
              {item.dueDate ? (
                <Typography variant="body2" color="textSecondary">
                  Due {formatCalendarDate(item.dueDate)}
                </Typography>
              ) : null}
              {actions && actions(item).length > 0 ? (
                <Box sx={{ ml: 'auto' }}>
                  <RowMenu actions={actions(item)} busy={busy} />
                </Box>
              ) : null}
            </Box>
            <Typography sx={{ overflowWrap: 'anywhere' }}>{item.text}</Typography>
          </Box>
        );
      })}
    </Box>
  );
}
