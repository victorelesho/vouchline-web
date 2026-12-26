import { alpha, Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useSession } from '../auth/SessionProvider';
import { formatCalendarDate, formatDateTime } from '../date-time';
import { RowMenu, type RowAction } from '../layout/DataView';
import { StatusChip, type StatusTone } from '../layout/StatusChip';
import { useMoney } from '../money';
import { AlertSeverity, AlertStatus, type AlertItem } from '../../entities/alert/alert.interface';

const SEVERITY: Record<AlertSeverity, { label: string; tone: StatusTone }> = {
  [AlertSeverity.High]: { label: 'High', tone: 'warning' },
  [AlertSeverity.Medium]: { label: 'Medium', tone: 'primary' },
};

interface Props {
  alerts: AlertItem[];
  /** What may be done with one alert, such as Resolve (staff with `alert.resolve`). */
  actions?: (alert: AlertItem) => RowAction[];
}

interface EntryProps {
  alert: AlertItem;
  actions?: (alert: AlertItem) => RowAction[];
  /** Where the alert belongs, shown first as a small line above it (the Tasks page names the transaction). */
  context?: ReactNode;
}

/** One alert: where it is (optional), its title and state, what it says, and how it ended. */
export function AlertEntry({ alert, actions, context }: EntryProps) {
  const { session } = useSession();
  const { format } = useMoney();
  const zone = session?.businessTimezone ?? 'UTC';
  const resolved = alert.status === AlertStatus.Resolved;
  const rowActions = actions && !resolved ? actions(alert) : [];
  return (
    <Box
      component="li"
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        py: 2,
        borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
        '&:first-of-type': { borderTop: 'none', pt: 0 },
        '&:last-of-type': { pb: 0 },
        // On a phone each alert is its own block, so the list reads as separate items, not one long run.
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
      {context ? <Box sx={{ fontSize: '0.8125rem', fontWeight: 500 }}>{context}</Box> : null}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography sx={{ fontWeight: 600 }}>{alert.title}</Typography>
        <StatusChip label={`${SEVERITY[alert.severity].label} severity`} tone={resolved ? 'neutral' : SEVERITY[alert.severity].tone} />
        {resolved ? <StatusChip label="Resolved" tone="success" /> : null}
        {!resolved && alert.readyToResolve ? <StatusChip label="Ready to resolve" tone="success" /> : null}
        {rowActions.length > 0 ? (
          <Box sx={{ ml: 'auto' }}>
            <RowMenu actions={rowActions} />
          </Box>
        ) : null}
      </Box>
      <Typography sx={{ overflowWrap: 'anywhere' }}>{alert.message}</Typography>
      <Typography color="textSecondary" sx={{ fontSize: '0.8125rem', mt: 0.25 }}>
        {alert.dueDate ? `Due ${formatCalendarDate(alert.dueDate)} · ` : ''}
        {alert.unpaid ? `Unpaid ${format(alert.unpaid)} · ` : ''}
        Raised {formatDateTime(alert.raisedDateTime, zone)}
      </Typography>
      {resolved && alert.resolvedBy ? (
        <Typography color="textSecondary" sx={{ fontSize: '0.8125rem' }}>
          Resolved by {alert.resolvedBy.firstName} {alert.resolvedBy.lastName} · {formatDateTime(alert.resolvedBy.occurredDateTime, zone)}:{' '}
          {alert.resolutionNote}
        </Typography>
      ) : null}
    </Box>
  );
}

/** Alerts as a list: severity and state in words and shape as well as color, what it says, and how it ended. */
export function AlertList({ alerts, actions }: Props) {
  return (
    <Box
      component="ul"
      aria-label="Alerts"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.25, sm: 0 },
      }}
    >
      {alerts.map((alert) => (
        <AlertEntry key={alert._id} alert={alert} actions={actions} />
      ))}
    </Box>
  );
}
