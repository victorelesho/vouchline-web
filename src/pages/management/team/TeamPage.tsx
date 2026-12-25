import PersonAddOutlinedIcon from '@mui/icons-material/Add';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import { Alert, Button } from '@mui/material';
import { useState } from 'react';
import { describeError } from '../../../components/http';
import { ConfirmDialog } from '../../../components/layout/ConfirmDialog';
import { DataList, type Column } from '../../../components/layout/DataList';
import { EmptyState } from '../../../components/layout/EmptyState';
import { FilterChips } from '../../../components/layout/FilterChips';
import { LoadMore } from '../../../components/layout/LoadMore';
import { PageHeader } from '../../../components/layout/PageHeader';
import { StatusChip, type StatusTone } from '../../../components/layout/StatusChip';
import { useInfiniteQuery, useMutation, useQueryClient } from '../../../components/query';
import { notify } from '../../../components/toast';
import type { Member } from '../../../entities/team/member.interface';
import { MemberStatus } from '../../../entities/team/member-status.enum';
import { personName } from '../../../entities/team/person-name';
import { TEAM_PAGE_SIZE, teamService } from '../../../entities/team/team.service';
import { ChangeRoleDialog } from './ChangeRoleDialog';
import { InviteMemberDialog } from './InviteMemberDialog';

type Filter = 'ALL' | MemberStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: MemberStatus.Active, label: 'Active' },
  { value: MemberStatus.Invited, label: 'Invited' },
  { value: MemberStatus.Deactivated, label: 'Deactivated' },
];

const STATUS: Record<MemberStatus, { label: string; tone: StatusTone }> = {
  [MemberStatus.Active]: { label: 'Active', tone: 'success' },
  [MemberStatus.Invited]: { label: 'Invited', tone: 'warning' },
  [MemberStatus.Deactivated]: { label: 'Deactivated', tone: 'neutral' },
};

type Pending =
  | { kind: 'cancel'; member: Member }
  | { kind: 'deactivate'; member: Member }
  | null;

/** R50 to R52: the Vouchline owner invites staff, gives each a role, and can pause or restore access. */
export function TeamPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>('ALL');
  const [inviting, setInviting] = useState(false);
  const [roleFor, setRoleFor] = useState<Member | null>(null);
  const [pending, setPending] = useState<Pending>(null);

  const query = useInfiniteQuery({
    queryKey: ['team', filter],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      teamService.list({ skip: pageParam, limit: TEAM_PAGE_SIZE, status: filter === 'ALL' ? undefined : filter }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

  const members = query.data?.pages.flatMap((page) => page.items) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['team'] });

  const act = useMutation({
    mutationFn: async (run: { work: () => Promise<unknown>; done: string }) => {
      const result = await run.work();
      return { result, done: run.done };
    },
    onSuccess: ({ result, done }) => {
      const sent = (result as { invitationEmailSent?: boolean } | undefined)?.invitationEmailSent;
      if (sent === false) {
        notify.error('Saved, but the email could not be sent. Try Resend in a moment.');
      } else {
        notify.success(done);
      }
      setPending(null);
      void refresh();
    },
    onError: (error) => {
      notify.error(describeError(error));
      setPending(null);
      void refresh();
    },
  });

  const columns: Column<Member>[] = [
    {
      key: 'name',
      header: 'Name',
      cell: (m) => (
        <>
          {personName(m)}
          {m.isOwner ? ' (owner)' : ''}
        </>
      ),
    },
    { key: 'email', header: 'Email', cell: (m) => m.email },
    { key: 'role', header: 'Role', cell: (m) => m.roleName ?? (m.isOwner ? 'Owner' : '—') },
    { key: 'status', header: 'Status', cell: (m) => <StatusChip {...STATUS[m.status]} /> },
  ];

  const actions = (m: Member) => {
    if (m.isOwner) return null;
    if (m.status === MemberStatus.Invited) {
      return (
        <>
          <Button size="small" onClick={() => act.mutate({ work: () => teamService.resend(m._id), done: 'Invitation sent again.' })}>
            Resend
          </Button>
          <Button size="small" color="error" onClick={() => setPending({ kind: 'cancel', member: m })}>
            Cancel invitation
          </Button>
        </>
      );
    }
    if (m.status === MemberStatus.Active) {
      return (
        <>
          <Button size="small" onClick={() => setRoleFor(m)}>
            Change role
          </Button>
          <Button size="small" color="error" onClick={() => setPending({ kind: 'deactivate', member: m })}>
            Deactivate
          </Button>
        </>
      );
    }
    return (
      <Button size="small" onClick={() => act.mutate({ work: () => teamService.reactivate(m._id), done: 'Access restored.' })}>
        Reactivate
      </Button>
    );
  };

  return (
    <>
      <PageHeader
        title="Team"
        description="The Vouchline staff who monitor and verify. Each person gets one role, which decides what they can do."
        action={
          <Button variant="contained" startIcon={<PersonAddOutlinedIcon color="inherit" />} onClick={() => setInviting(true)}>
            Invite team member
          </Button>
        }
      />
      <FilterChips label="Filter by status" options={FILTERS} value={filter} onChange={setFilter} />
      {query.isError ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      {!query.isPending && !query.isError && members.length === 0 ? (
        <EmptyState
          icon={<PeopleOutlinedIcon />}
          title={filter === 'ALL' ? 'No team members yet' : 'No one here'}
          text={filter === 'ALL' ? 'Invite your first staff member. They get an email to set their own password.' : 'No team members have this status.'}
        />
      ) : (
        <DataList label="Team members" columns={columns} rows={members} getKey={(m) => m._id} actions={actions} loading={query.isPending} />
      )}
      {members.length > 0 ? (
        <LoadMore shown={members.length} total={total} hasMore={Boolean(query.hasNextPage)} loading={query.isFetchingNextPage} onLoadMore={() => void query.fetchNextPage()} />
      ) : null}

      <InviteMemberDialog open={inviting} onClose={() => setInviting(false)} onInvited={() => void refresh()} />
      <ChangeRoleDialog member={roleFor} onClose={() => setRoleFor(null)} onChanged={() => void refresh()} />
      <ConfirmDialog
        open={pending?.kind === 'cancel'}
        title="Cancel this invitation?"
        text={pending ? `${personName(pending.member)} will no longer be able to use the invitation link. You can invite them again later.` : ''}
        confirmLabel="Cancel invitation"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ work: () => teamService.cancelInvitation(pending.member._id), done: 'Invitation cancelled.' })}
      />
      <ConfirmDialog
        open={pending?.kind === 'deactivate'}
        title="Deactivate this person?"
        text={pending ? `${personName(pending.member)} is signed out everywhere now and cannot sign in until you reactivate them.` : ''}
        confirmLabel="Deactivate"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ work: () => teamService.deactivate(pending.member._id), done: 'Person deactivated.' })}
      />
    </>
  );
}
