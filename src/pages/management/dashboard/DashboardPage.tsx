import { Box, Card, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useSession } from '../../../components/auth/SessionProvider';
import { formatDateTime } from '../../../components/date-time';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Secondary } from '../../../components/layout/Secondary';
import { useQuery } from '../../../components/query';
import { ACTIVITY_ACTION_LABEL } from '../../../entities/activity/activity-action.enum';
import { alertService } from '../../../entities/alert/alert.service';
import { activityService } from '../../../entities/activity/activity.service';
import { ExternalDomain } from '../../../entities/organization/organization.interface';
import { organizationService } from '../../../entities/organization/organization.service';
import { MemberStatus } from '../../../entities/team/member-status.enum';
import { personName } from '../../../entities/team/person-name';
import { teamService } from '../../../entities/team/team.service';

interface StatCardProps {
  label: string;
  value: number | undefined;
  hint: string;
  to: string;
}

/** One number, what it counts, and where to go for more. A dash means it could not be loaded. */
function StatCard({ label, value, hint, to }: StatCardProps) {
  return (
    <Card component={RouterLink} to={to} sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5, textDecoration: 'none', color: 'inherit', '&:hover': { backgroundColor: 'action.hover' } }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      {value === undefined ? (
        <Skeleton width={48} height={40} />
      ) : (
        <Typography sx={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.2 }}>{value < 0 ? '—' : value}</Typography>
      )}
      <Typography variant="body2" color="text.secondary">
        {hint}
      </Typography>
    </Card>
  );
}

/** A count, or -1 when the request failed, so one failure never blanks the whole page. */
const count = (promise: Promise<{ total: number }>) => promise.then((page) => page.total, () => -1);

/** The landing page: where the platform stands at a glance (owner), with a way into each area. */
export function DashboardPage() {
  const { session } = useSession();
  const isOwner = Boolean(session?.isOwner);
  const timeZone = session?.businessTimezone ?? 'UTC';

  const staff = useQuery({ queryKey: ['dashboard', 'staff'], enabled: isOwner, queryFn: () => count(teamService.list({ skip: 0, limit: 1, status: MemberStatus.Active })) });
  const invited = useQuery({ queryKey: ['dashboard', 'invited'], enabled: isOwner, queryFn: () => count(teamService.list({ skip: 0, limit: 1, status: MemberStatus.Invited })) });
  const investors = useQuery({ queryKey: ['dashboard', 'investors'], enabled: isOwner, queryFn: () => count(organizationService.list({ skip: 0, limit: 1, domain: ExternalDomain.Investor })) });
  const investees = useQuery({ queryKey: ['dashboard', 'investees'], enabled: isOwner, queryFn: () => count(organizationService.list({ skip: 0, limit: 1, domain: ExternalDomain.Investee })) });
  const recent = useQuery({ queryKey: ['dashboard', 'recent'], enabled: isOwner, queryFn: () => activityService.list({ limit: 6 }) });

  const tasks = useQuery({ queryKey: ['management-tasks'], queryFn: alertService.tasks });
  const attention = (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
      <StatCard label="Open alerts" value={tasks.data?.counts.openAlerts} hint={tasks.data ? `${tasks.data.counts.highAlerts} high severity` : 'Across all transactions'} to="/management/work-queue" />
      <StatCard label="Reports to verify" value={tasks.data?.counts.awaitingVerification} hint="Drafts waiting for a reviewer" to="/management/work-queue" />
      <StatCard label="Reports to publish" value={tasks.data?.counts.awaitingPublication} hint="Verified, not yet published" to="/management/work-queue" />
      <StatCard label="Overdue monitoring" value={tasks.data?.counts.overdueMonitoring} hint="Visits with no published report" to="/management/work-queue" />
    </Box>
  );

  return (
    <>
      <PageHeader title={`Welcome, ${session?.firstName ?? ''}`} description="Where the platform stands at a glance." />
      {attention}
      {isOwner ? (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
            <StatCard label="Team members" value={staff.data} hint="Active staff" to="/management/team" />
            <StatCard label="Pending team invitations" value={invited.data} hint="Waiting to be accepted" to="/management/team" />
            <StatCard label="Investors" value={investors.data} hint="Organizations" to="/management/organizations" />
            <StatCard label="Investees" value={investees.data} hint="Organizations" to="/management/organizations" />
          </Box>
          <Card sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography variant="h2" component="h2">
                Recent activity
              </Typography>
              <Typography component={RouterLink} to="/management/history" variant="body2" color="primary" sx={{ textDecoration: 'none' }}>
                View all
              </Typography>
            </Box>
            {recent.isPending ? (
              <Skeleton variant="rounded" height={96} />
            ) : recent.data && recent.data.items.length > 0 ? (
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                {recent.data.items.map((entry) => (
                  <Box component="li" key={entry._id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <span>
                      {ACTIVITY_ACTION_LABEL[entry.action] ?? entry.action}
                      {entry.actor ? <Secondary> · {personName(entry.actor)}</Secondary> : null}
                    </span>
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {formatDateTime(entry.occurredDateTime, timeZone)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography color="text.secondary">Activity appears here as people sign in and access changes.</Typography>
            )}
          </Card>
        </>
      ) : null}
    </>
  );
}
