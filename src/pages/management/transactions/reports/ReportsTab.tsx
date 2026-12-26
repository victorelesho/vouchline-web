import AddIcon from '@mui/icons-material/Add';
import { Button, Skeleton, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { useCan } from '../../../../components/auth/useCan';
import { describeError } from '../../../../components/http';
import { SectionCard } from '../../../../components/layout/SectionCard';
import { ConfirmDialog } from '../../../../components/layout/ConfirmDialog';
import { useMutation, useQuery, useQueryClient } from '../../../../components/query';
import { EvidenceViewer } from '../../../../components/report/EvidenceViewer';
import { ReportCard } from '../../../../components/report/ReportCard';
import { notify } from '../../../../components/toast';
import { describeChangeError } from '../../../../components/transaction/errors';
import { ReportStatus, type Evidence, type ReportVersion } from '../../../../entities/report/report.interface';
import { reportService } from '../../../../entities/report/report.service';
import { TransactionStatus } from '../../../../entities/transaction/transaction-status.enum';
import type { TransactionDetail } from '../../../../entities/transaction/transaction.interface';
import { MANAGEMENT_KEY } from '../use-submit';
import { NewReportDialog } from './NewReportDialog';
import { ReasonDialog } from './ReasonDialog';
import { ReportEditorDialog } from './ReportEditorDialog';

type Reasoning = { kind: 'return' | 'amend'; report: ReportVersion };

/**
 * Reports for one transaction, for Vouchline staff: record and edit drafts (`monitoring.record`), then return,
 * verify and publish (`report.review`). Nobody verifies or publishes what they wrote or changed (R8): the
 * backend refuses it and the message is shown.
 */
export function ReportsTab({ transaction }: { transaction: TransactionDetail }) {
  const queryClient = useQueryClient();
  const canRecord = useCan('monitoring.record');
  const canReview = useCan('report.review');
  const open = transaction.status === TransactionStatus.Active;
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState<Reasoning | null>(null);
  const [archiving, setArchiving] = useState<ReportVersion | null>(null);
  const [viewing, setViewing] = useState<Evidence | null>(null);

  const query = useQuery({ queryKey: [MANAGEMENT_KEY, 'reports', transaction._id], queryFn: () => reportService.list(transaction._id) });
  const reports = query.data ?? [];
  const editing = reports.find((report) => report._id === editingId) ?? null;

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
    mutationFn: (report: ReportVersion) => reportService.archive(transaction._id, report._id, report.version),
    onSuccess: () => {
      notify.success('Draft archived.');
      setArchiving(null);
      void refresh();
    },
    onError: (failure) => {
      notify.error(describeChangeError(failure));
      setArchiving(null);
      void refresh();
    },
  });

  function actionsFor(report: ReportVersion) {
    if (!open) return null;
    const busy = step.isPending;
    return (
      <>
        {report.status === ReportStatus.Draft && canRecord ? (
          <Button size="small" onClick={() => setEditingId(report._id)}>
            Edit
          </Button>
        ) : null}
        {report.status === ReportStatus.Draft && canReview ? (
          <Button size="small" variant="contained" disabled={busy} onClick={() => step.mutate({ run: () => reportService.verify(transaction._id, report._id, report.version), done: 'Report verified.' })}>
            Verify
          </Button>
        ) : null}
        {report.status === ReportStatus.Draft && canRecord ? (
          <Button size="small" color="error" onClick={() => setArchiving(report)}>
            Archive
          </Button>
        ) : null}
        {report.status === ReportStatus.Verified && canReview ? (
          <>
            <Button size="small" onClick={() => setReasoning({ kind: 'return', report })}>
              Return to draft
            </Button>
            <Button size="small" variant="contained" disabled={busy} onClick={() => step.mutate({ run: () => reportService.publish(transaction._id, report._id, report.version), done: 'Report published.' })}>
              Publish
            </Button>
          </>
        ) : null}
        {report.status === ReportStatus.Published && report.current && canRecord ? (
          <Tooltip describeChild title="Correct a mistake in this report with a new version. A later visit is a new report.">
            <Button size="small" onClick={() => setReasoning({ kind: 'amend', report })}>
              Amend
            </Button>
          </Tooltip>
        ) : null}
      </>
    );
  }

  return (
    <>
      {canRecord && open ? (
        <div>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
            New report
          </Button>
        </div>
      ) : null}
      {query.isPending ? <Skeleton variant="rounded" height={160} /> : null}
      {query.isError ? <Typography color="error">{describeError(query.error)}</Typography> : null}
      {query.isSuccess && reports.length === 0 ? (
        <SectionCard title="No reports yet" description="Record a visit to start a report. Investors and investees see it only after it is verified and published.">
          <Typography color="text.secondary">Nothing recorded for this transaction.</Typography>
        </SectionCard>
      ) : null}
      {reports.map((report) => (
        <ReportCard key={report._id} report={report} milestones={transaction.milestones} onOpenEvidence={setViewing} actions={actionsFor(report)} />
      ))}

      <NewReportDialog open={creating} transaction={transaction} onClose={() => setCreating(false)} onCreated={setEditingId} />
      <ReportEditorDialog report={editing} transaction={transaction} onClose={() => setEditingId(null)} onOpenEvidence={setViewing} />
      <ReasonDialog
        open={reasoning?.kind === 'return'}
        title="Return this report to draft?"
        description="It goes back to the person who wrote it, with your reason, and is not visible to investors or investees."
        submitLabel="Return to draft"
        doneMessage="Report returned to draft."
        onClose={() => setReasoning(null)}
        run={(reason) => reportService.returnToDraft(transaction._id, reasoning!.report._id, reasoning!.report.version, reason)}
      />
      <ReasonDialog
        open={reasoning?.kind === 'amend'}
        title="Amend this published report?"
        description="This starts a new draft version with the same findings. The published version stays visible until the new one is verified and published."
        submitLabel="Start amendment"
        doneMessage="Amendment started."
        onClose={() => setReasoning(null)}
        run={(reason) => reportService.amend(transaction._id, reasoning!.report._id, reason)}
      />
      <ConfirmDialog
        open={archiving !== null}
        title="Archive this draft?"
        text="It is set aside and no longer listed. It stays on record."
        confirmLabel="Archive"
        busy={archive.isPending}
        onConfirm={() => archiving && archive.mutate(archiving)}
        onClose={() => setArchiving(null)}
      />
      <EvidenceViewer evidence={viewing} load={(evidence) => reportService.evidenceFile(transaction._id, evidence._id)} onClose={() => setViewing(null)} />
    </>
  );
}
