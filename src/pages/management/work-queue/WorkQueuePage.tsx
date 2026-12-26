import ApartmentOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import { Alert, Box, Button, Card, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { AlertList } from '../../../components/alert/AlertList';
import { useSession } from '../../../components/auth/SessionProvider';
import { formatCalendarDate } from '../../../components/date-time';
import { describeError } from '../../../components/http';
import { EmptyState } from '../../../components/layout/EmptyState';
import { PageHeader } from '../../../components/layout/PageHeader';
import { SectionCard } from '../../../components/layout/SectionCard';
import { StatusChip } from '../../../components/layout/StatusChip';
import { useQuery } from '../../../components/query';
import { MoreButton, useMorePages } from './use-more-pages';
import { alertService } from '../../../entities/alert/alert.service';

function Count({ label, value, hint }: { label: string; value: number | undefined; hint: string }) {
  return (
    <Card sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      {value === undefined ? <Skeleton width={48} height={40} /> : <Typography sx={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.2 }}>{value}</Typography>}
      <Typography variant="body2" color="text.secondary">
        {hint}
      </Typography>
    </Card>
  );
}

/** The first page: what needs attention (README sec. 4): reports waiting for a reviewer, overdue monitoring and open alerts. */
export function WorkQueuePage() {
  const { session } = useSession();
  const tasks = useQuery({ queryKey: ['management-tasks'], queryFn: alertService.tasks });
  const data = tasks.data;
  const reports = useMorePages(data?.awaitingReview, alertService.moreTaskReports);
  const alerts = useMorePages(data?.openAlerts, alertService.moreTaskAlerts);
  const nothing = data && reports.items.length === 0 && alerts.items.length === 0;

  return (
    <>
      <PageHeader title="Tasks" description="What needs your attention first: reports to verify, overdue monitoring and open alerts." />
      {tasks.isError ? <Alert severity="error">{describeError(tasks.error)}</Alert> : null}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
        <Count label="Reports to verify" value={data?.counts.awaitingVerification} hint="Drafts waiting for a reviewer" />
        <Count label="Reports to publish" value={data?.counts.awaitingPublication} hint="Verified, not yet published" />
        <Count label="Overdue monitoring" value={data?.counts.overdueMonitoring} hint="Visits with no published report" />
        <Count label="Open alerts" value={data?.counts.openAlerts} hint={data ? `${data.counts.highAlerts} high severity` : 'Across all transactions'} />
      </Box>

      {tasks.isPending ? <Skeleton variant="rounded" height={120} /> : null}

      {nothing ? (
        <EmptyState
          icon={<InboxOutlinedIcon />}
          title="Nothing needs attention"
          text={session?.isOwner ? 'Reports waiting for review and open alerts appear here. To get started, invite your team and add your first organizations.' : 'Reports waiting for review and open alerts appear here.'}
          actions={
            session?.isOwner ? (
              <>
                <Button component={RouterLink} to="/management/team" variant="contained" startIcon={<PeopleOutlinedIcon color="inherit" />}>
                  Invite a team member
                </Button>
                <Button component={RouterLink} to="/management/organizations" variant="outlined" startIcon={<ApartmentOutlinedIcon />}>
                  Create an organization
                </Button>
              </>
            ) : undefined
          }
        />
      ) : null}

      {data && reports.items.length > 0 ? (
        <SectionCard title="Reports waiting for review" description="A report cannot be verified or published by anyone who wrote or changed it.">
          <Box component="ul" aria-label="Reports waiting for review" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {reports.items.map((task) => (
              <Box key={task._versionId} component="li" sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <StatusChip label={task.status === 'DRAFT' ? 'To verify' : 'To publish'} tone={task.status === 'DRAFT' ? 'neutral' : 'primary'} />
                <Typography component={RouterLink} to={`/management/transactions/${task._transactionId}?tab=reports`} color="primary" sx={{ textDecoration: 'none', fontWeight: 600 }}>
                  {task.investeeName} · {task.activity}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Visit {formatCalendarDate(task.visitDate)} · recorded by {task.recordedByName}
                </Typography>
              </Box>
            ))}
          </Box>
          <MoreButton page={reports} label="Show more reports" />
        </SectionCard>
      ) : null}

      {data && alerts.items.length > 0 ? (
        <SectionCard title="Open alerts" description="High severity first.">
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {alerts.items.map((task) => (
              <Box key={task.alert._id} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography component={RouterLink} to={`/management/transactions/${task._transactionId}?tab=alerts`} color="primary" variant="body2" sx={{ textDecoration: 'none', fontWeight: 600 }}>
                  {task.investeeName} · {task.activity}
                </Typography>
                <AlertList alerts={[task.alert]} />
              </Box>
            ))}
          </Box>
          <MoreButton page={alerts} label="Show more alerts" />
        </SectionCard>
      ) : null}
    </>
  );
}
