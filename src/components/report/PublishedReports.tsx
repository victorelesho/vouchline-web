import { Skeleton, Typography } from '@mui/material';
import { useState } from 'react';
import { describeError } from '../http';
import { SectionCard } from '../layout/SectionCard';
import { useQuery } from '../query';
import type { Evidence, ReportVersion } from '../../entities/report/report.interface';
import type { Milestone } from '../../entities/schedule/schedule.interface';
import { EvidenceViewer } from './EvidenceViewer';
import { ReportCard } from './ReportCard';

interface Props {
  transactionId: string;
  /** Identifies who is reading, so each portal has its own cache. */
  scope: 'portfolio' | 'my';
  list: (transactionId: string) => Promise<ReportVersion[]>;
  evidenceFile: (transactionId: string, evidenceId: string) => Promise<Blob>;
  milestones: Milestone[];
}

/** The reports an investor or investee may read: published versions only, newest visit first, earlier versions kept (R12, R13). */
export function PublishedReports({ transactionId, scope, list, evidenceFile, milestones }: Props) {
  const [viewing, setViewing] = useState<Evidence | null>(null);
  const query = useQuery({ queryKey: [scope, 'reports', transactionId], queryFn: () => list(transactionId) });

  if (query.isPending) return <Skeleton variant="rounded" height={120} />;
  if (query.isError) {
    return (
      <SectionCard title="Reports">
        <Typography color="error">{describeError(query.error)}</Typography>
      </SectionCard>
    );
  }
  return (
    <>
      {query.data.length === 0 ? (
        <SectionCard title="Reports" description="Monitoring reports appear here once Vouchline has verified and published them.">
          <Typography color="text.secondary">No published reports yet.</Typography>
        </SectionCard>
      ) : (
        query.data.map((report) => <ReportCard key={report._id} report={report} milestones={milestones} onOpenEvidence={setViewing} />)
      )}
      <EvidenceViewer evidence={viewing} load={(evidence) => evidenceFile(transactionId, evidence._id)} onClose={() => setViewing(null)} />
    </>
  );
}
