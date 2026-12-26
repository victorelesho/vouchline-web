import PersonAddOutlinedIcon from '@mui/icons-material/Add';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import ForwardToInboxOutlinedIcon from '@mui/icons-material/ForwardToInboxOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import PersonOffOutlinedIcon from '@mui/icons-material/PersonOffOutlined';
import { Alert, Button } from '@mui/material';
import { useState } from 'react';
import { describeError } from '../../../components/http';
import { ConfirmDialog } from '../../../components/layout/ConfirmDialog';
import { DataView, type Column, type RowAction } from '../../../components/layout/DataView';
import { SearchBox, useListControls } from '../../../components/layout/list-controls';
import { RefreshButton } from '../../../components/layout/RefreshButton';
import { ToolbarRow } from '../../../components/layout/ToolbarRow';
import { FilterChips } from '../../../components/layout/FilterChips';
import { PageHeader } from '../../../components/layout/PageHeader';
import { StatusChip, type StatusTone } from '../../../components/layout/StatusChip';
import { useInfiniteQuery, useMutation, useQueryClient } from '../../../components/query';
import { notify } from '../../../components/toast';
import type { Member } from '../../../entities/team/member.interface';
import { MemberStatus } from '../../../entities/team/member-status.enum';
import { personName } from '../../../entities/team/person-name';
import { teamService } from '../../../entities/team/team.service';
import { Secondary } from '../../../components/layout/Secondary';
import { ChangeRoleDialog } from './ChangeRoleDialog';
import { InviteMemberDialog } from './InviteMemberDialog';

type Filter = 'ALL' | MemberStatus;

const FILTERS = [
  { value: 'ALL' as Filter, label: 'All' },
  { value: MemberStatus.Active as Filter, label: 'Active', tone: 'success' as const },
  { value: MemberStatus.Invited as Filter, label: 'Invited', tone: 'warning' as const },
  { value: MemberStatus.Deactivated as Filter, label: 'Deactivated', tone: 'neutral' as const },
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
  const [pageSize, setPageSize] = useState(25);
  const controls = useListControls();

  const query = useInfiniteQuery({
    queryKey: ['team', filter, pageSize, controls.key],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      teamService.list({ skip: pageParam, limit: pageSize, status: filter === 'ALL' ? undefined : filter, ...controls.params }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });

  const pages = query.data?.pages.map((page) => page.items) ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['team'] });

  const act = useMutation({
    mutationFn: async (run: { rowKey: string; work: () => Promise<unknown>; done: string }) => {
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
      key: 'name', sortKey: 'name', flex: 1.4, minWidth: 240,
      header: 'Name',
      cell: (m) => (
        <>
          {personName(m)}
          {m.isOwner ? ' (owner)' : ''}
        </>
      ),
    },
    { key: 'email', sortKey: 'email', header: 'Email', flex: 1.8, minWidth: 280, cell: (m) => <Secondary>{m.email}</Secondary> },
    { key: 'role', header: 'Role', flex: 0.8, cell: (m) => m.roleName ?? (m.isOwner ? 'Owner' : '—') },
    { key: 'status', sortKey: 'status', header: 'Status', flex: 0.8, cell: (m) => <StatusChip {...STATUS[m.status]} /> },
  ];

  const actions = (m: Member): RowAction[] => {
    if (m.isOwner) return [];
    if (m.status === MemberStatus.Invited) {
      return [
        { label: 'Resend invitation', icon: <ForwardToInboxOutlinedIcon />, onClick: () => act.mutate({ rowKey: m._id, work: () => teamService.resend(m._id), done: 'Invitation sent again.' }) },
        { label: 'Cancel invitation', icon: <CancelOutlinedIcon color="error" />, danger: true, onClick: () => setPending({ kind: 'cancel', member: m }) },
      ];
    }
    if (m.status === MemberStatus.Active) {
      return [
        { label: 'Change role', icon: <ManageAccountsOutlinedIcon />, onClick: () => setRoleFor(m) },
        { label: 'Deactivate', icon: <PersonOffOutlinedIcon color="error" />, danger: true, onClick: () => setPending({ kind: 'deactivate', member: m }) },
      ];
    }
    return [{ label: 'Reactivate', icon: <HowToRegOutlinedIcon />, onClick: () => act.mutate({ rowKey: m._id, work: () => teamService.reactivate(m._id), done: 'Access restored.' }) }];
  };

  return (
    <>
      <PageHeader
        title="Team"
        icon={<PeopleOutlinedIcon />}
        description="Vouchline staff who monitor and verify. Each person holds one role, which decides what they can do."
        action={
          <Button variant="contained" startIcon={<PersonAddOutlinedIcon color="inherit" />} onClick={() => setInviting(true)}>
            Invite team member
          </Button>
        }
      />
      {query.isError ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      <DataView
        label="Team members"
        columns={columns}
        getKey={(m) => m._id}
        actions={actions}
        busyKey={act.isPending ? act.variables?.rowKey : undefined}
        pages={pages}
        total={query.data?.pages[0]?.total}
        hasNextPage={Boolean(query.hasNextPage)}
        loading={query.isPending}
        fetchingNext={query.isFetchingNextPage}
        onLoadNext={() => void query.fetchNextPage()}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        resetKey={`${filter}-${pageSize}-${controls.key}`}
        sort={controls.sort}
        onSortChange={controls.setSort}
        toolbar={
          <ToolbarRow>
            <SearchBox label="Search team" value={controls.typed} onChange={controls.setTyped} />
            <FilterChips label="Filter by status" options={FILTERS} value={filter} onChange={setFilter} />
            <RefreshButton onClick={() => void query.refetch()} busy={query.isFetching} />
          </ToolbarRow>
        }
        emptyText={filter === 'ALL' ? 'No team members yet. Invite your first staff member.' : 'No team members have this status.'}
      />

      <InviteMemberDialog open={inviting} onClose={() => setInviting(false)} onInvited={() => void refresh()} />
      <ChangeRoleDialog member={roleFor} onClose={() => setRoleFor(null)} onChanged={() => void refresh()} />
      <ConfirmDialog
        open={pending?.kind === 'cancel'}
        title="Cancel this invitation?"
        text={pending ? `The link for ${personName(pending.member)} stops working. You can invite them again later.` : ''}
        confirmLabel="Cancel invitation"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ rowKey: pending.member._id, work: () => teamService.cancelInvitation(pending.member._id), done: 'Invitation cancelled.' })}
      />
      <ConfirmDialog
        open={pending?.kind === 'deactivate'}
        title="Deactivate this person?"
        text={pending ? `${personName(pending.member)} is signed out everywhere and cannot sign in until reactivated.` : ''}
        confirmLabel="Deactivate"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ rowKey: pending.member._id, work: () => teamService.deactivate(pending.member._id), done: 'Person deactivated.' })}
      />
    </>
  );
}
