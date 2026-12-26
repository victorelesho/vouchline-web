import AddIcon from '@mui/icons-material/Add';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import ForwardToInboxOutlinedIcon from '@mui/icons-material/ForwardToInboxOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import PersonOffOutlinedIcon from '@mui/icons-material/PersonOffOutlined';
import { Alert, Button } from '@mui/material';
import { useState } from 'react';
import { describeError } from '../../../components/http';
import { ConfirmDialog } from '../../../components/layout/ConfirmDialog';
import { DataView, type Column, type RowAction } from '../../../components/layout/DataView';
import { RefreshButton } from '../../../components/layout/RefreshButton';
import { SearchBox, useListControls } from '../../../components/layout/list-controls';
import { ToolbarRow } from '../../../components/layout/ToolbarRow';
import { FilterChips } from '../../../components/layout/FilterChips';
import { PageHeader } from '../../../components/layout/PageHeader';
import { StatusChip, type StatusTone } from '../../../components/layout/StatusChip';
import { useInfiniteQuery, useMutation, useQueryClient } from '../../../components/query';
import { notify } from '../../../components/toast';
import { ExternalDomain, type Organization } from '../../../entities/organization/organization.interface';
import { organizationService } from '../../../entities/organization/organization.service';
import { MemberStatus } from '../../../entities/team/member-status.enum';
import { personName } from '../../../entities/team/person-name';
import { Secondary } from '../../../components/layout/Secondary';
import { CreateOrganizationDialog } from './CreateOrganizationDialog';
import { InviteOwnerDialog } from './InviteOwnerDialog';

type Filter = 'ALL' | ExternalDomain;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: ExternalDomain.Investor, label: 'Investors' },
  { value: ExternalDomain.Investee, label: 'Investees' },
];

const OWNER_STATUS: Record<MemberStatus, { label: string; tone: StatusTone }> = {
  [MemberStatus.Active]: { label: 'Active', tone: 'success' },
  [MemberStatus.Invited]: { label: 'Invited', tone: 'warning' },
  [MemberStatus.Deactivated]: { label: 'Deactivated', tone: 'neutral' },
};

type Pending = { kind: 'cancel' | 'deactivate'; organization: Organization } | null;

/** R3, R43: Vouchline creates the investor and investee organizations and invites each one's owner. */
export function OrganizationsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>('ALL');
  const [creating, setCreating] = useState(false);
  const [inviteFor, setInviteFor] = useState<Organization | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [pageSize, setPageSize] = useState(25);
  const controls = useListControls();

  const query = useInfiniteQuery({
    queryKey: ['organizations', filter, pageSize, controls.key],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      organizationService.list({ skip: pageParam, limit: pageSize, domain: filter === 'ALL' ? undefined : filter, ...controls.params }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });
  const pages = query.data?.pages.map((page) => page.items) ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['organizations'] });

  const act = useMutation({
    mutationFn: async (run: { rowKey: string; work: () => Promise<unknown>; done: string }) => ({ result: await run.work(), done: run.done }),
    onSuccess: ({ result, done }) => {
      if ((result as { invitationEmailSent?: boolean } | undefined)?.invitationEmailSent === false) {
        notify.error('The email could not be sent. Try Resend in a moment.');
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

  const columns: Column<Organization>[] = [
    { key: 'name', sortKey: 'name', header: 'Organization', cell: (o) => o.name },
    { key: 'type', sortKey: 'type', header: 'Type', cell: (o) => <Secondary>{o.domain === ExternalDomain.Investor ? 'Investor' : 'Investee'}</Secondary> },
    {
      key: 'owner',
      header: 'Owner', flex: 2.2, minWidth: 320,
      cell: (o) => (o.owner ? <>{personName(o.owner)} <Secondary>· {o.owner.email}</Secondary></> : <Secondary>No owner yet</Secondary>),
    },
    {
      key: 'status',
      header: 'Owner status',
      cell: (o) => (o.owner ? <StatusChip {...OWNER_STATUS[o.owner.status]} /> : <StatusChip label="None" tone="neutral" />),
    },
  ];

  const actions = (o: Organization): RowAction[] => {
    if (!o.owner) return [{ label: 'Invite owner', icon: <PersonAddAltOutlinedIcon />, onClick: () => setInviteFor(o) }];
    if (o.owner.status === MemberStatus.Invited) {
      return [
        { label: 'Resend invitation', icon: <ForwardToInboxOutlinedIcon />, onClick: () => act.mutate({ rowKey: o._id, work: () => organizationService.resendOwnerInvitation(o._id), done: 'Invitation sent again.' }) },
        { label: 'Cancel invitation', icon: <CancelOutlinedIcon color="error" />, danger: true, onClick: () => setPending({ kind: 'cancel', organization: o }) },
      ];
    }
    if (o.owner.status === MemberStatus.Active) return [{ label: 'Deactivate owner', icon: <PersonOffOutlinedIcon color="error" />, danger: true, onClick: () => setPending({ kind: 'deactivate', organization: o }) }];
    return [{ label: 'Reactivate owner', icon: <HowToRegOutlinedIcon />, onClick: () => act.mutate({ rowKey: o._id, work: () => organizationService.reactivateOwner(o._id), done: 'Owner reactivated.' }) }];
  };

  return (
    <>
      <PageHeader
        title="Organizations"
        icon={<BusinessOutlinedIcon />}
        description="Investors and investees. Each has one owner, who manages their own people."
        action={
          <Button variant="contained" startIcon={<AddIcon color="inherit" />} onClick={() => setCreating(true)}>
            Create organization
          </Button>
        }
      />
      {query.isError ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      <DataView
        label="Organizations"
        columns={columns}
        getKey={(o) => o._id}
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
            <SearchBox label="Search organizations" value={controls.typed} onChange={controls.setTyped} />
            <FilterChips label="Filter by type" options={FILTERS} value={filter} onChange={setFilter} />
            <RefreshButton onClick={() => void query.refetch()} busy={query.isFetching} />
          </ToolbarRow>
        }
        emptyText={filter === 'ALL' ? 'No organizations yet. Create the first investor or investee.' : 'No organizations of this type.'}
      />

      <CreateOrganizationDialog open={creating} onClose={() => setCreating(false)} onCreated={() => void refresh()} />
      <InviteOwnerDialog organization={inviteFor} onClose={() => setInviteFor(null)} onInvited={() => void refresh()} />
      <ConfirmDialog
        open={pending?.kind === 'cancel'}
        title="Cancel the owner's invitation?"
        text="The link stops working. You can invite a new owner afterwards."
        confirmLabel="Cancel invitation"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ rowKey: pending.organization._id, work: () => organizationService.cancelOwnerInvitation(pending.organization._id), done: 'Invitation cancelled.' })}
      />
      <ConfirmDialog
        open={pending?.kind === 'deactivate'}
        title="Deactivate this owner?"
        text="They are signed out everywhere and cannot sign in until reactivated."
        confirmLabel="Deactivate"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ rowKey: pending.organization._id, work: () => organizationService.deactivateOwner(pending.organization._id), done: 'Owner deactivated.' })}
      />
    </>
  );
}
