import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import { Button, Skeleton, Typography } from '@mui/material';
import { useState } from 'react';
import { useCan } from '../../../../components/auth/useCan';
import { AlertList } from '../../../../components/alert/AlertList';
import { RecommendationList } from '../../../../components/alert/RecommendationList';
import { describeError } from '../../../../components/http';
import { ConfirmDialog } from '../../../../components/layout/ConfirmDialog';
import type { RowAction } from '../../../../components/layout/DataView';
import { SectionCard } from '../../../../components/layout/SectionCard';
import { useMutation, useQuery, useQueryClient } from '../../../../components/query';
import { notify } from '../../../../components/toast';
import { describeChangeError } from '../../../../components/transaction/errors';
import { AlertStatus, RecommendationStatus, type Recommendation } from '../../../../entities/alert/alert.interface';
import { alertService } from '../../../../entities/alert/alert.service';
import { TransactionStatus } from '../../../../entities/transaction/transaction-status.enum';
import type { TransactionDetail } from '../../../../entities/transaction/transaction.interface';
import { ReasonDialog } from '../reports/ReasonDialog';
import { MANAGEMENT_KEY } from '../use-submit';
import { RecommendationDialog } from './RecommendationDialog';

/**
 * Risks and recommendations for Vouchline staff. Resolving an alert and marking a recommendation done need
 * `alert.resolve`; writing recommendations needs `monitoring.record` (README sec. 3).
 */
export function AlertsTab({ transaction }: { transaction: TransactionDetail }) {
  const queryClient = useQueryClient();
  const canResolve = useCan('alert.resolve');
  const canWrite = useCan('monitoring.record');
  const open = transaction.status === TransactionStatus.Active;
  const [resolving, setResolving] = useState<string | null>(null);
  const [writing, setWriting] = useState<Recommendation | true | null>(null);
  const [removing, setRemoving] = useState<Recommendation | null>(null);

  const alerts = useQuery({ queryKey: [MANAGEMENT_KEY, 'alerts', transaction._id], queryFn: () => alertService.list(transaction._id) });
  const recommendations = useQuery({ queryKey: [MANAGEMENT_KEY, 'recommendations', transaction._id], queryFn: () => alertService.recommendations(transaction._id) });
  const openAlerts = alerts.data?.filter((alert) => alert.status === AlertStatus.Open) ?? [];
  const resolvedAlerts = alerts.data?.filter((alert) => alert.status === AlertStatus.Resolved) ?? [];

  const refresh = () => queryClient.invalidateQueries({ queryKey: [MANAGEMENT_KEY] });
  const step = useMutation({
    mutationFn: ({ run }: { run: () => Promise<unknown>; done: string }) => run(),
    onSuccess: (_result, { done }) => {
      notify.success(done);
      void refresh();
    },
    onError: (failure) => {
      notify.error(describeChangeError(failure));
      void refresh();
    },
  });
  const archive = useMutation({
    mutationFn: (item: Recommendation) => alertService.archiveRecommendation(transaction._id, item._id, item.version),
    onSuccess: () => {
      notify.success('Recommendation removed.');
      setRemoving(null);
      void refresh();
    },
    onError: (failure) => {
      notify.error(describeChangeError(failure));
      setRemoving(null);
      void refresh();
    },
  });

  return (
    <>
      <SectionCard title="Alerts" description="Raised by the rules in the README and checked again every day. Resolving one needs a note, and it stays in history.">
        {alerts.isPending ? <Skeleton variant="rounded" height={80} /> : null}
        {alerts.isError ? <Typography color="error">{describeError(alerts.error)}</Typography> : null}
        {alerts.isSuccess && openAlerts.length === 0 ? <Typography color="textSecondary">No open alerts.</Typography> : null}
        {openAlerts.length > 0 ? (
          <AlertList
            alerts={openAlerts}
            actions={(alert) => (canResolve ? [{ label: 'Resolve', icon: <TaskAltIcon />, onClick: () => setResolving(alert._id) }] : [])}
          />
        ) : null}
        {resolvedAlerts.length > 0 ? (
          <>
            <Typography variant="h3" component="h3">
              Resolved
            </Typography>
            <AlertList alerts={resolvedAlerts} />
          </>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Recommendations"
        description="What the investee is asked to do. The investee and the investors in this transaction read these."
        action={
          canWrite && open ? (
            <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={() => setWriting(true)}>
              New recommendation
            </Button>
          ) : null
        }
      >
        {recommendations.isPending ? <Skeleton variant="rounded" height={60} /> : null}
        {recommendations.isError ? <Typography color="error">{describeError(recommendations.error)}</Typography> : null}
        {recommendations.isSuccess && recommendations.data.length === 0 ? <Typography color="textSecondary">No recommendations yet.</Typography> : null}
        {recommendations.data && recommendations.data.length > 0 ? (
          <RecommendationList
            items={recommendations.data}
            busy={step.isPending}
            actions={(item) => {
              if (!open) return [];
              const actions: RowAction[] = [];
              if (item.status === RecommendationStatus.Open && canWrite) actions.push({ label: 'Edit', icon: <EditOutlinedIcon />, onClick: () => setWriting(item) });
              if (item.status === RecommendationStatus.Open && canResolve) {
                actions.push({ label: 'Mark done', icon: <TaskAltIcon />, onClick: () => step.mutate({ run: () => alertService.markDone(transaction._id, item._id, item.version), done: 'Marked done.' }) });
              }
              if (item.status === RecommendationStatus.Done && canResolve) {
                actions.push({ label: 'Reopen', icon: <ReplayIcon />, onClick: () => step.mutate({ run: () => alertService.reopen(transaction._id, item._id, item.version), done: 'Reopened.' }) });
              }
              if (canWrite) actions.push({ label: 'Remove', icon: <DeleteOutlineOutlinedIcon />, onClick: () => setRemoving(item), danger: true });
              return actions;
            }}
          />
        ) : null}
      </SectionCard>

      <ReasonDialog
        open={resolving !== null}
        title="Resolve this alert?"
        description="Say what was done or found. The note is kept with the alert. If the risk is still real, the next check raises a new alert."
        submitLabel="Resolve"
        fieldLabel="Note"
        doneMessage="Alert resolved."
        onClose={() => setResolving(null)}
        run={(note) => alertService.resolve(transaction._id, resolving!, note)}
      />
      <RecommendationDialog target={writing} transactionId={transaction._id} onClose={() => setWriting(null)} />
      <ConfirmDialog
        open={removing !== null}
        title="Remove this recommendation?"
        text="It is no longer shown to the investee or investors. It stays on record."
        confirmLabel="Remove"
        busy={archive.isPending}
        onConfirm={() => removing && archive.mutate(removing)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
