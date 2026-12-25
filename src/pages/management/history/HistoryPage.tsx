import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import { Alert, Box } from '@mui/material';
import { useState } from 'react';
import { useSession } from '../../../components/auth/SessionProvider';
import { formatDateTime } from '../../../components/date-time';
import { DateField } from '../../../components/forms';
import { FilterSelect } from '../../../components/forms/FilterSelect';
import { describeError } from '../../../components/http';
import { DataList, type Column } from '../../../components/layout/DataList';
import { EmptyState } from '../../../components/layout/EmptyState';
import { LoadMore } from '../../../components/layout/LoadMore';
import { PageHeader } from '../../../components/layout/PageHeader';
import { useInfiniteQuery, useQuery } from '../../../components/query';
import { ACTIVITY_ACTION_LABEL, ActivityAction } from '../../../entities/activity/activity-action.enum';
import type { ActivityEntry, PersonRef } from '../../../entities/activity/activity.interface';
import { ACTIVITY_PAGE_SIZE, activityService } from '../../../entities/activity/activity.service';
import { personName } from '../../../entities/team/person-name';
import { teamService } from '../../../entities/team/team.service';

const ALL = 'ALL';
const PEOPLE_LIMIT = 100;

const person = (ref: PersonRef | null) => (ref ? personName(ref) : '—');

/** R52: what each person did and when. Times follow the business timezone the backend sent. */
export function HistoryPage() {
  const { session } = useSession();
  const [personId, setPersonId] = useState(ALL);
  const [action, setAction] = useState(ALL);
  const [fromDate, setFromDate] = useState<string | undefined>();
  const [toDate, setToDate] = useState<string | undefined>();
  const rangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);
  const timeZone = session?.businessTimezone ?? 'UTC';

  const people = useQuery({
    queryKey: ['team', 'people-for-filter'],
    queryFn: () => teamService.list({ skip: 0, limit: PEOPLE_LIMIT }),
  });

  const query = useInfiniteQuery({
    queryKey: ['activity', personId, action, fromDate, toDate],
    enabled: !rangeInvalid,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      activityService.list({
        cursor: pageParam,
        limit: ACTIVITY_PAGE_SIZE,
        _userId: personId === ALL ? undefined : personId,
        action: action === ALL ? undefined : (action as ActivityAction),
        fromDate,
        toDate,
      }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const rows = query.data?.pages.flatMap((page) => page.items) ?? [];

  const columns: Column<ActivityEntry>[] = [
    { key: 'what', header: 'What', cell: (e) => ACTIVITY_ACTION_LABEL[e.action] ?? e.action },
    { key: 'actor', header: 'By', cell: (e) => person(e.actor) },
    {
      key: 'target',
      header: 'About',
      // A removed invitation has no person left to name (R52).
      cell: (e) => (e.target ? person(e.target) : e.action === ActivityAction.InvitationCancelled ? 'Removed invitation' : e.targetOrganization?.name ?? '—'),
    },
    { key: 'org', header: 'Organization', cell: (e) => e.targetOrganization?.name ?? e.organization?.name ?? '—' },
    { key: 'when', header: 'When', cell: (e) => formatDateTime(e.occurredDateTime, timeZone) },
  ];

  return (
    <>
      <PageHeader title="History" description="A record of who did what, and when." />
      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap' }}>
        <FilterSelect
          label="Person"
          value={personId}
          onChange={setPersonId}
          options={[{ value: ALL, label: 'Everyone' }, ...(people.data?.items ?? []).map((m) => ({ value: m._id, label: personName(m) }))]}
        />
        <FilterSelect
          label="Action"
          value={action}
          onChange={setAction}
          options={[{ value: ALL, label: 'Any action' }, ...Object.values(ActivityAction).map((a) => ({ value: a, label: ACTIVITY_ACTION_LABEL[a] }))]}
        />
        <DateField label="From" value={fromDate} onChange={setFromDate} />
        <DateField label="To" value={toDate} onChange={setToDate} />
      </Box>
      {rangeInvalid ? <Alert severity="warning">The start date is after the end date.</Alert> : null}
      {query.isError ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      {!query.isPending && !query.isError && rows.length === 0 ? (
        <EmptyState icon={<HistoryOutlinedIcon />} title="Nothing here yet" text="Activity appears here as people sign in and as invitations, roles and access change." />
      ) : (
        <DataList label="Activity" columns={columns} rows={rows} getKey={(e) => e._id} loading={query.isPending} />
      )}
      {rows.length > 0 ? (
        <LoadMore shown={rows.length} hasMore={Boolean(query.hasNextPage)} loading={query.isFetchingNextPage} onLoadMore={() => void query.fetchNextPage()} />
      ) : null}
    </>
  );
}
