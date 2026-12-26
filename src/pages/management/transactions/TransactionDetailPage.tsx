import AddIcon from '@mui/icons-material/Add';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import UndoOutlinedIcon from '@mui/icons-material/UndoOutlined';
import { Box, Button, Tab, Tabs, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { useCan, useIsOwner } from '../../../components/auth/useCan';
import { formatCalendarDate } from '../../../components/date-time';
import type { RowAction } from '../../../components/layout/DataView';
import { BackLink } from '../../../components/layout/BackLink';
import { ConfirmDialog } from '../../../components/layout/ConfirmDialog';
import { PageHeader } from '../../../components/layout/PageHeader';
import { RecordList, RecordRow } from '../../../components/layout/RecordRow';
import { SectionCard } from '../../../components/layout/SectionCard';
import { useMutation, useQuery } from '../../../components/query';
import { notify } from '../../../components/toast';
import { DetailState } from '../../../components/transaction/DetailState';
import { PositionPanel } from '../../../components/transaction/PositionPanel';
import { ScheduleSections } from '../../../components/transaction/ScheduleSections';
import { TotalsCards, TransactionFacts } from '../../../components/transaction/TransactionBits';
import { describeChangeError } from '../../../components/transaction/errors';
import { RepaymentEntryType, type RepaymentEntry } from '../../../entities/repayment/repayment.interface';
import type { Instalment, Milestone, MonitoringDate } from '../../../entities/schedule/schedule.interface';
import { TransactionStatus } from '../../../entities/transaction/transaction-status.enum';
import type { Position } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import type { Agreement } from '../../../entities/agreement/agreement.interface';
import { MarketPriceCard } from '../../../components/price/MarketPriceCard';
import { VerificationSummary } from '../../../components/transaction/VerificationSummary';
import { AgreementDialog } from './AgreementDialog';
import { AlertsTab } from './alerts/AlertsTab';
import { ReportsTab } from './reports/ReportsTab';
import { AddPositionDialog, EditCapitalDialog } from './PositionDialogs';
import { RecordRepaymentDialog, ReverseRepaymentDialog } from './RepaymentDialogs';
import { InstalmentDialog, MilestoneDialog, MonitoringDateDialog } from './ScheduleDialogs';
import { TransactionDialog } from './TransactionDialog';
import { MANAGEMENT_KEY } from './use-submit';
import { useQueryClient } from '../../../components/query';

const TAB_KEYS = ['overview', 'positions', 'schedule', 'reports', 'alerts', 'access'] as const;
type TabKey = (typeof TAB_KEYS)[number];

/** What is being archived, with the call that does it, so one confirm dialog serves every kind of record. */
interface ArchiveTarget {
  title: string;
  text: string;
  done: string;
  run: () => Promise<unknown>;
  /** Archiving the whole transaction leaves the page. */
  leaves?: boolean;
}

/** The staff view of one transaction: overview, positions and repayments, schedule, and access (README sec. 4). */
export function TransactionDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canManage = useCan('transaction.manage');
  const canRepay = useCan('repayment.manage');
  const isOwner = useIsOwner();
  // The Tasks page links straight to a tab, for example ?tab=reports.
  const [params] = useSearchParams();
  const [tab, setTab] = useState<TabKey>(TAB_KEYS.find((key) => key === params.get('tab')) ?? 'overview');

  const [editing, setEditing] = useState(false);
  const [addingPosition, setAddingPosition] = useState(false);
  const [capitalOf, setCapitalOf] = useState<Position | null>(null);
  const [repaying, setRepaying] = useState<Position | null>(null);
  const [reversing, setReversing] = useState<{ position: Position; entry: RepaymentEntry } | null>(null);
  const [milestone, setMilestone] = useState<Milestone | true | null>(null);
  const [visit, setVisit] = useState<MonitoringDate | true | null>(null);
  const [instalment, setInstalment] = useState<{ position: Position; instalment?: Instalment } | null>(null);
  const [agreement, setAgreement] = useState<Agreement | true | null>(null);
  const [archive, setArchive] = useState<ArchiveTarget | null>(null);
  const [closing, setClosing] = useState(false);

  const query = useQuery({ queryKey: [MANAGEMENT_KEY, 'detail', id], queryFn: () => transactionService.get(id) });
  const agreements = useQuery({ queryKey: [MANAGEMENT_KEY, 'agreements', id], queryFn: () => transactionService.listAgreements(id) });
  const transaction = query.data;

  const refresh = () => queryClient.invalidateQueries({ queryKey: [MANAGEMENT_KEY] });
  const archiveMutation = useMutation({
    mutationFn: (target: ArchiveTarget) => target.run(),
    onSuccess: (_result, target) => {
      notify.success(target.done);
      setArchive(null);
      void refresh();
      if (target.leaves) void navigate('/management/transactions');
    },
    onError: (error) => {
      notify.error(describeChangeError(error));
      setArchive(null);
      void refresh();
    },
  });
  const closeMutation = useMutation({
    mutationFn: () => transactionService.close(id, transaction?.version ?? 0),
    onSuccess: () => {
      notify.success('Transaction closed.');
      setClosing(false);
      void refresh();
    },
    onError: (error) => {
      notify.error(describeChangeError(error));
      setClosing(false);
      void refresh();
    },
  });

  if (!transaction) return <DetailState error={query.error} backTo="/management/transactions" backLabel="Transactions" />;

  const tx = transaction;
  const hasMoved = (position: Position) => position.repaid.amount > 0 || position.repayments.length > 0;

  function positionActions(position: Position): React.ReactNode {
    return (
      <>
        {canRepay ? (
          <Button variant="contained" size="small" startIcon={<PaymentsOutlinedIcon color="inherit" />} onClick={() => setRepaying(position)} disabled={position.outstanding.amount === 0}>
            Record repayment
          </Button>
        ) : null}
        {canManage ? (
          <>
            <Button size="small" startIcon={<AddIcon />} onClick={() => setInstalment({ position })}>
              Add instalment
            </Button>
            <Tooltip title={hasMoved(position) ? 'Capital is locked once a repayment has been entered.' : ''}>
              <span>
                <Button size="small" startIcon={<EditOutlinedIcon />} disabled={hasMoved(position)} onClick={() => setCapitalOf(position)}>
                  Edit capital
                </Button>
              </span>
            </Tooltip>
            <Tooltip title={hasMoved(position) ? 'A position with repayments cannot be archived.' : ''}>
              <span>
                <Button
                  size="small"
                  color="error"
                  startIcon={<ArchiveOutlinedIcon color="inherit" />}
                  disabled={hasMoved(position)}
                  onClick={() =>
                    setArchive({
                      title: `Archive the position of ${position.investorName}?`,
                      text: 'It no longer counts towards the totals. Its agreement and history stay on record.',
                      done: 'Position archived.',
                      run: () => transactionService.archivePosition(tx._id, position._id, position.version),
                    })
                  }
                >
                  Archive position
                </Button>
              </span>
            </Tooltip>
          </>
        ) : null}
      </>
    );
  }

  const instalmentActions = (position: Position) => (item: Instalment): RowAction[] =>
    canManage
      ? [
          { label: 'Edit', icon: <EditOutlinedIcon />, onClick: () => setInstalment({ position, instalment: item }) },
          {
            label: 'Archive',
            icon: <ArchiveOutlinedIcon color="error" />,
            danger: true,
            onClick: () =>
              setArchive({
                title: 'Archive this instalment?',
                text: 'It is removed from the repayment schedule.',
                done: 'Instalment archived.',
                run: () => transactionService.archiveInstalment(tx._id, position._id, item._id, item.version),
              }),
          },
        ]
      : [];

  const ledgerActions = (position: Position) => (entry: RepaymentEntry): RowAction[] =>
    canRepay && entry.type === RepaymentEntryType.Repayment && !entry.reversed
      ? [{ label: 'Reverse', icon: <UndoOutlinedIcon />, onClick: () => setReversing({ position, entry }) }]
      : [];

  const milestoneActions = (item: Milestone): RowAction[] =>
    canManage
      ? [
          { label: 'Edit', icon: <EditOutlinedIcon />, onClick: () => setMilestone(item) },
          {
            label: 'Archive',
            icon: <ArchiveOutlinedIcon color="error" />,
            danger: true,
            onClick: () =>
              setArchive({ title: 'Archive this milestone?', text: 'It is removed from the plan.', done: 'Milestone archived.', run: () => transactionService.archiveMilestone(tx._id, item._id, item.version) }),
          },
        ]
      : [];

  const dateActions = (item: MonitoringDate): RowAction[] =>
    canManage
      ? [
          { label: 'Move', icon: <EditOutlinedIcon />, onClick: () => setVisit(item) },
          {
            label: 'Archive',
            icon: <ArchiveOutlinedIcon color="error" />,
            danger: true,
            onClick: () =>
              setArchive({ title: 'Archive this visit?', text: 'It is removed from the schedule.', done: 'Visit archived.', run: () => transactionService.archiveMonitoringDate(tx._id, item._id, item.version) }),
          },
        ]
      : [];

  const agreementActions = (item: Agreement): RowAction[] =>
    isOwner
      ? [
          { label: 'Edit', icon: <EditOutlinedIcon />, onClick: () => setAgreement(item) },
          {
            label: 'Archive',
            icon: <ArchiveOutlinedIcon color="error" />,
            danger: true,
            onClick: () =>
              setArchive({
                title: `Archive the agreement of ${item.investorName}?`,
                text: 'The investor can no longer read this transaction.',
                done: 'Agreement archived.',
                run: () => transactionService.archiveAgreement(tx._id, item._id, item.version),
              }),
          },
        ]
      : [];

  const closed = tx.status === TransactionStatus.Closed;
  const allRepaid = tx.positions.length > 0 && tx.positions.every((position) => position.outstanding.amount === 0);

  return (
    <>
      <BackLink to="/management/transactions" label="Transactions" />
      <PageHeader title={`${tx.commodityName} · ${tx.investeeName}`} description={tx.activity} />
      <Tabs value={tab} onChange={(_event, value: TabKey) => setTab(value)} variant="scrollable" scrollButtons="auto" aria-label="Transaction sections">
        <Tab value="overview" label="Overview" />
        <Tab value="positions" label="Positions and repayments" />
        <Tab value="schedule" label="Schedule" />
        <Tab value="reports" label="Reports" />
        <Tab value="alerts" label="Alerts" />
        <Tab value="access" label="Access" />
      </Tabs>

      {tab === 'overview' ? (
        <>
          <TotalsCards totals={tx.totals} />
          <VerificationSummary expectedVolume={tx.expectedVolume} verification={tx.verification} />
          <MarketPriceCard market={tx.market} />
          <SectionCard
            title="The transaction"
            action={
              <>
                {canManage ? (
                  <Button size="small" startIcon={<EditOutlinedIcon />} onClick={() => setEditing(true)}>
                    Edit
                  </Button>
                ) : null}
                {canManage ? (
                  <Tooltip title={tx.positions.some(hasMoved) ? 'A transaction with repayments cannot be archived.' : ''}>
                    <span>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<ArchiveOutlinedIcon color="inherit" />}
                        disabled={tx.positions.some(hasMoved)}
                        onClick={() =>
                          setArchive({
                            title: 'Archive this transaction?',
                            text: 'It leaves every list and portal. Its history stays on record.',
                            done: 'Transaction archived.',
                            leaves: true,
                            run: () => transactionService.archive(tx._id, tx.version),
                          })
                        }
                      >
                        Archive
                      </Button>
                    </span>
                  </Tooltip>
                ) : null}
                {isOwner && !closed ? (
                  <Tooltip title={allRepaid ? '' : 'Every investor position must be fully repaid before the transaction can close.'}>
                    <span>
                      <Button size="small" variant="outlined" disabled={!allRepaid} onClick={() => setClosing(true)}>
                        Close transaction
                      </Button>
                    </span>
                  </Tooltip>
                ) : null}
              </>
            }
          >
            <TransactionFacts transaction={tx} />
          </SectionCard>
        </>
      ) : null}

      {tab === 'positions' ? (
        <>
          {canManage ? (
            <Box>
              <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setAddingPosition(true)} disabled={closed}>
                Add investor position
              </Button>
            </Box>
          ) : null}
          {tx.positions.length === 0 ? (
            <SectionCard title="No investors yet">
              <Typography color="text.secondary">Add an investor position to record the capital deployed in this transaction.</Typography>
            </SectionCard>
          ) : null}
          {tx.positions.map((position) => (
            <PositionPanel
              key={position._id}
              position={position}
              action={positionActions(position)}
              instalmentActions={instalmentActions(position)}
              ledgerActions={ledgerActions(position)}
            />
          ))}
        </>
      ) : null}

      {tab === 'schedule' ? (
        <ScheduleSections
          milestones={tx.milestones}
          monitoringDates={tx.monitoringDates}
          milestoneActions={milestoneActions}
          dateActions={dateActions}
          milestoneAction={
            canManage ? (
              <Button size="small" startIcon={<AddIcon />} onClick={() => setMilestone(true)}>
                Add milestone
              </Button>
            ) : undefined
          }
          dateAction={
            canManage ? (
              <Button size="small" startIcon={<AddIcon />} onClick={() => setVisit(true)}>
                Schedule visit
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {tab === 'reports' ? <ReportsTab transaction={tx} /> : null}

      {tab === 'alerts' ? <AlertsTab transaction={tx} /> : null}

      {tab === 'access' ? (
        <SectionCard
          title="Access agreements"
          description="An investor reads this transaction only while it has an agreement. Only the Vouchline owner changes them."
          action={
            isOwner ? (
              <Button size="small" startIcon={<AddIcon />} onClick={() => setAgreement(true)}>
                Add agreement
              </Button>
            ) : undefined
          }
        >
          {(agreements.data ?? []).length === 0 ? (
            <Typography color="text.secondary">No investor has access yet.</Typography>
          ) : (
            <RecordList label="Access agreements">
              {(agreements.data ?? []).map((item) => (
                <RecordRow key={item._id} title={item.investorName} detail={`Reference ${item.reference} · from ${formatCalendarDate(item.startDate)}`} actions={agreementActions(item)} />
              ))}
            </RecordList>
          )}
        </SectionCard>
      ) : null}

      <TransactionDialog open={editing} onClose={() => setEditing(false)} transaction={tx} />
      <AddPositionDialog open={addingPosition} onClose={() => setAddingPosition(false)} transaction={tx} />
      <EditCapitalDialog position={capitalOf} onClose={() => setCapitalOf(null)} />
      <RecordRepaymentDialog position={repaying} onClose={() => setRepaying(null)} />
      <ReverseRepaymentDialog target={reversing} onClose={() => setReversing(null)} />
      <MilestoneDialog transactionId={tx._id} target={milestone} onClose={() => setMilestone(null)} />
      <MonitoringDateDialog transactionId={tx._id} target={visit} onClose={() => setVisit(null)} />
      <InstalmentDialog position={instalment?.position ?? null} instalment={instalment?.instalment} onClose={() => setInstalment(null)} />
      <AgreementDialog transaction={tx} agreements={agreements.data ?? []} target={agreement} onClose={() => setAgreement(null)} />
      <ConfirmDialog
        open={archive !== null}
        title={archive?.title ?? ''}
        text={archive?.text ?? ''}
        confirmLabel="Archive"
        busy={archiveMutation.isPending}
        onConfirm={() => archive && archiveMutation.mutate(archive)}
        onClose={() => setArchive(null)}
      />
      <ConfirmDialog
        open={closing}
        title="Close this transaction?"
        text="Every position is fully repaid. Closing marks the transaction finished. Reversing a repayment later reopens it."
        confirmLabel="Close transaction"
        busy={closeMutation.isPending}
        onConfirm={() => closeMutation.mutate()}
        onClose={() => setClosing(false)}
      />
    </>
  );
}
