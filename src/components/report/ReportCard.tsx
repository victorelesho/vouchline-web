import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import { Box, Button, Typography } from '@mui/material';
import { formatCalendarDate, formatDateTime } from '../date-time';
import { RowMenu, type RowAction } from '../layout/DataView';
import { SectionCard } from '../layout/SectionCard';
import { StatusChip, type StatusTone } from '../layout/StatusChip';
import { formatVolume } from '../money';
import { useSession } from '../auth/SessionProvider';
import {
  FINDING_BASIS_LABEL,
  FindingBasis,
  ReportStatus,
  type Evidence,
  type ReportActor,
  type ReportVersion,
} from '../../entities/report/report.interface';
import type { Milestone } from '../../entities/schedule/schedule.interface';
import { formatFileSize } from './file-size';

const STATUS: Record<ReportStatus, { label: string; tone: StatusTone }> = {
  [ReportStatus.Draft]: { label: 'Draft', tone: 'neutral' },
  [ReportStatus.Verified]: { label: 'Verified, not published', tone: 'primary' },
  [ReportStatus.Published]: { label: 'Published', tone: 'success' },
};

function personName(actor: ReportActor): string {
  return [actor.firstName, actor.middleName, actor.lastName].filter(Boolean).join(' ');
}

function ActorLine({ label, actor }: { label: string; actor: ReportActor }) {
  const { session } = useSession();
  return (
    <Typography variant="body2" color="textSecondary">
      {label} {personName(actor)} · {formatDateTime(actor.occurredDateTime, session?.businessTimezone ?? 'UTC')}
    </Typography>
  );
}

interface Props {
  report: ReportVersion;
  /** The transaction's milestones, so a finding can name the ones it marks met. */
  milestones: Milestone[];
  onOpenEvidence: (evidence: Evidence) => void;
  /** What this person may do with the version: one shows as an icon, two or more in the three-dot menu. */
  actions?: RowAction[];
  /** The next step of the report's life (verify, publish), shown as a labelled button so it is not missed among the menu items. */
  nextStep?: RowAction;
  /** An action is running, so the menu waits. */
  busy?: boolean;
}

/** One version of a report: its findings with their basis, the evidence, and who did what and when (R9 to R14). */
export function ReportCard({ report, milestones, onOpenEvidence, actions, nextStep, busy }: Props) {
  const status = STATUS[report.status];
  const evidenceById = new Map(report.evidence.map((evidence) => [evidence._id, evidence]));
  const milestoneName = (id: string) => milestones.find((milestone) => milestone._id === id)?.name ?? 'A milestone';
  return (
    <SectionCard
      title={`Visit on ${formatCalendarDate(report.visitDate)}`}
      description={`Version ${report.versionNumber}${report.amendmentReason ? ` · Amended: ${report.amendmentReason}` : ''}`}
      action={
        <>
          <StatusChip {...status} />
          {report.status === ReportStatus.Published && !report.current ? <StatusChip label="Replaced by a later version" tone="neutral" /> : null}
          {nextStep ? (
            <Button size="small" variant="outlined" startIcon={nextStep.icon} disabled={busy} onClick={nextStep.onClick}>
              {nextStep.label}
            </Button>
          ) : null}
          {actions && actions.length > 0 ? <RowMenu actions={actions} busy={busy} /> : null}
        </>
      }
    >
      {report.summary ? <Typography sx={{ overflowWrap: 'anywhere' }}>{report.summary}</Typography> : null}

      {report.findings.length === 0 ? (
        <Typography color="textSecondary">No findings yet.</Typography>
      ) : (
        <Box component="ul" aria-label="Findings" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {report.findings.map((finding) => (
            <Box key={finding._id} component="li" sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <StatusChip label={FINDING_BASIS_LABEL[finding.basis]} tone={finding.basis === FindingBasis.Stated ? 'warning' : 'success'} />
                {finding.basis === FindingBasis.Stated ? <Typography variant="body2" color="textSecondary">Unconfirmed</Typography> : null}
              </Box>
              <Typography sx={{ overflowWrap: 'anywhere' }}>{finding.statement}</Typography>
              {finding.volume ? (
                <Typography variant="body2" color="textSecondary">
                  Volume: {formatVolume(finding.volume)}
                </Typography>
              ) : null}
              {finding.procurementComplete ? (
                <Typography variant="body2" color="textSecondary">
                  Says procurement is complete.
                </Typography>
              ) : null}
              {finding.milestoneIds.length > 0 ? (
                <Typography variant="body2" color="textSecondary">
                  Marks met: {finding.milestoneIds.map(milestoneName).join(', ')}
                </Typography>
              ) : null}
              {finding.evidenceIds.length > 0 ? (
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {finding.evidenceIds.map((id) => {
                    const evidence = evidenceById.get(id);
                    return evidence ? (
                      <Button key={id} size="small" startIcon={<AttachFileOutlinedIcon />} onClick={() => onOpenEvidence(evidence)}>
                        {evidence.fileName} ({formatFileSize(evidence.sizeBytes)})
                      </Button>
                    ) : null;
                  })}
                </Box>
              ) : null}
            </Box>
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
        <ActorLine label="Recorded by" actor={report.recordedBy} />
        {report.verifiedBy ? <ActorLine label="Verified by" actor={report.verifiedBy} /> : null}
        {report.publishedBy ? <ActorLine label="Published by" actor={report.publishedBy} /> : null}
        {report.returns.map((entry) => (
          <Typography key={`${entry.by.occurredDateTime}-${entry.reason}`} variant="body2" color="textSecondary">
            Returned to draft by {personName(entry.by)}: {entry.reason}
          </Typography>
        ))}
      </Box>
    </SectionCard>
  );
}
