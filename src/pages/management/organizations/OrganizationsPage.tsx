import AddIcon from '@mui/icons-material/Add';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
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
import { ExternalDomain, type Organization } from '../../../entities/organization/organization.interface';
import { ORGANIZATION_PAGE_SIZE, organizationService } from '../../../entities/organization/organization.service';
import { MemberStatus } from '../../../entities/team/member-status.enum';
import { personName } from '../../../entities/team/person-name';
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

  const query = useInfiniteQuery({
    queryKey: ['organizations', filter],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      organizationService.list({ skip: pageParam, limit: ORGANIZATION_PAGE_SIZE, domain: filter === 'ALL' ? undefined : filter }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });
  const rows = query.data?.pages.flatMap((page) => page.items) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['organizations'] });

  const act = useMutation({
    mutationFn: async (run: { work: () => Promise<unknown>; done: string }) => ({ result: await run.work(), done: run.done }),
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
    { key: 'name', header: 'Organization', cell: (o) => o.name },
    { key: 'type', header: 'Type', cell: (o) => (o.domain === ExternalDomain.Investor ? 'Investor' : 'Investee') },
    {
      key: 'owner',
      header: 'Owner',
      cell: (o) => (o.owner ? `${personName(o.owner)} · ${o.owner.email}` : 'No owner yet'),
    },
    {
      key: 'status',
      header: 'Owner status',
      cell: (o) => (o.owner ? <StatusChip {...OWNER_STATUS[o.owner.status]} /> : <StatusChip label="None" tone="neutral" />),
    },
  ];

  const actions = (o: Organization) => {
    if (!o.owner) {
      return (
        <Button size="small" onClick={() => setInviteFor(o)}>
          Invite owner
        </Button>
      );
    }
    if (o.owner.status === MemberStatus.Invited) {
      return (
        <>
          <Button size="small" onClick={() => act.mutate({ work: () => organizationService.resendOwnerInvitation(o._id), done: 'Invitation sent again.' })}>
            Resend
          </Button>
          <Button size="small" color="error" onClick={() => setPending({ kind: 'cancel', organization: o })}>
            Cancel invitation
          </Button>
        </>
      );
    }
    if (o.owner.status === MemberStatus.Active) {
      return (
        <Button size="small" color="error" onClick={() => setPending({ kind: 'deactivate', organization: o })}>
          Deactivate owner
        </Button>
      );
    }
    return (
      <Button size="small" onClick={() => act.mutate({ work: () => organizationService.reactivateOwner(o._id), done: 'Owner reactivated.' })}>
        Reactivate owner
      </Button>
    );
  };

  return (
    <>
      <PageHeader
        title="Organizations"
        description="Investors and investees. Each has one owner, who manages their own people."
        action={
          <Button variant="contained" startIcon={<AddIcon color="inherit" />} onClick={() => setCreating(true)}>
            Create organization
          </Button>
        }
      />
      <FilterChips label="Filter by type" options={FILTERS} value={filter} onChange={setFilter} />
      {query.isError ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      {!query.isPending && !query.isError && rows.length === 0 ? (
        <EmptyState icon={<BusinessOutlinedIcon />} title="No organizations yet" text="Create the first investor or investee. Its owner gets an email to set a password." />
      ) : (
        <DataList label="Organizations" columns={columns} rows={rows} getKey={(o) => o._id} actions={actions} loading={query.isPending} />
      )}
      {rows.length > 0 ? (
        <LoadMore shown={rows.length} total={total} hasMore={Boolean(query.hasNextPage)} loading={query.isFetchingNextPage} onLoadMore={() => void query.fetchNextPage()} />
      ) : null}

      <CreateOrganizationDialog open={creating} onClose={() => setCreating(false)} onCreated={() => void refresh()} />
      <InviteOwnerDialog organization={inviteFor} onClose={() => setInviteFor(null)} onInvited={() => void refresh()} />
      <ConfirmDialog
        open={pending?.kind === 'cancel'}
        title="Cancel the owner's invitation?"
        text="The invitation link stops working. You can invite a new owner afterwards."
        confirmLabel="Cancel invitation"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ work: () => organizationService.cancelOwnerInvitation(pending.organization._id), done: 'Invitation cancelled.' })}
      />
      <ConfirmDialog
        open={pending?.kind === 'deactivate'}
        title="Deactivate this owner?"
        text="They are signed out everywhere and cannot sign in until you reactivate them."
        confirmLabel="Deactivate"
        busy={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && act.mutate({ work: () => organizationService.deactivateOwner(pending.organization._id), done: 'Owner deactivated.' })}
      />
    </>
  );
}
