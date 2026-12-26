import { alpha, Box, Typography } from '@mui/material';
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

/** Alerts as a list: severity and state in words and shape as well as color, what it says, and how it ended. */
export function AlertList({ alerts, actions }: Props) {
  const { session } = useSession();
  const { format } = useMoney();
  const zone = session?.businessTimezone ?? 'UTC';
  return (
    <Box component="ul" aria-label="Alerts" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column' }}>
      {alerts.map((alert) => {
        const resolved = alert.status === AlertStatus.Resolved;
        return (
          <Box
            key={alert._id}
            component="li"
            sx={(theme) => ({ display: 'flex', flexDirection: 'column', gap: 0.75, py: 2, borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`, '&:first-of-type': { borderTop: 'none', pt: 0 }, '&:last-of-type': { pb: 0 } })}
          >
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 600 }}>{alert.title}</Typography>
              <StatusChip label={`${SEVERITY[alert.severity].label} severity`} tone={resolved ? 'neutral' : SEVERITY[alert.severity].tone} />
              {resolved ? <StatusChip label="Resolved" tone="success" /> : null}
              {!resolved && alert.readyToResolve ? <StatusChip label="Ready to resolve" tone="success" /> : null}
              {actions && !resolved && actions(alert).length > 0 ? (
                <Box sx={{ ml: 'auto' }}>
                  <RowMenu actions={actions(alert)} />
                </Box>
              ) : null}
            </Box>
            <Typography sx={{ overflowWrap: 'anywhere' }}>{alert.message}</Typography>
            <Typography variant="body2" color="textSecondary">
              {alert.dueDate ? `Due ${formatCalendarDate(alert.dueDate)} · ` : ''}
              {alert.unpaid ? `Unpaid ${format(alert.unpaid)} · ` : ''}
              Raised {formatDateTime(alert.raisedDateTime, zone)}
            </Typography>
            {resolved && alert.resolvedBy ? (
              <Typography variant="body2" color="textSecondary">
                Resolved by {alert.resolvedBy.firstName} {alert.resolvedBy.lastName} · {formatDateTime(alert.resolvedBy.occurredDateTime, zone)}: {alert.resolutionNote}
              </Typography>
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
}
