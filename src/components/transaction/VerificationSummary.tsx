import { Box, LinearProgress, Typography } from '@mui/material';
import type { Volume } from '../../entities/money/money.interface';
import type { Verification } from '../../entities/report/report.interface';
import { formatCalendarDate } from '../date-time';
import { SectionCard } from '../layout/SectionCard';
import { StatusChip } from '../layout/StatusChip';
import { formatBasisPoints, formatVolume } from '../money';

const FULL_BAR = 10_000;

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ fontWeight: 600 }}>{children}</Box>
    </Box>
  );
}

interface Props {
  expectedVolume: Volume;
  verification: Verification;
}

/** Expected against verified (README sec. 4): only published, supported findings count (R12, R33). */
export function VerificationSummary({ expectedVolume, verification }: Props) {
  const { verifiedVolume, verifiedBasisPoints } = verification;
  return (
    <SectionCard
      title="Expected and verified"
      description="Verified figures come only from published reports. A stated finding is never counted."
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
        <Fact label="Expected volume">{formatVolume(expectedVolume)}</Fact>
        <Fact label="Verified volume">{verifiedVolume ? formatVolume(verifiedVolume) : 'Not verified yet'}</Fact>
        <Fact label="Last verified">{verification.lastVerifiedDate ? formatCalendarDate(verification.lastVerifiedDate) : '—'}</Fact>
      </Box>
      {verifiedBasisPoints !== null ? (
        <Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, verifiedBasisPoints / (FULL_BAR / 100))}
            aria-label="Verified as a share of expected"
            sx={{ height: 8, borderRadius: 4 }}
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            {formatBasisPoints(verifiedBasisPoints)} of the expected volume is verified.
          </Typography>
        </Box>
      ) : null}
      <Box>
        <StatusChip label={verification.procurementComplete ? 'Procurement complete' : 'Procurement not yet confirmed'} tone={verification.procurementComplete ? 'success' : 'neutral'} />
      </Box>
    </SectionCard>
  );
}
