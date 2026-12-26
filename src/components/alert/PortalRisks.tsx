import { Skeleton, Typography } from '@mui/material';
import { describeError } from '../http';
import { SectionCard } from '../layout/SectionCard';
import { useQuery } from '../query';
import { AlertStatus, type AlertItem, type Recommendation } from '../../entities/alert/alert.interface';
import { AlertList } from './AlertList';
import { RecommendationList } from './RecommendationList';

interface Props {
  transactionId: string;
  /** Keeps each portal's cached answers apart. */
  scope: 'portfolio' | 'my';
  alerts: (transactionId: string) => Promise<AlertItem[]>;
  recommendations: (transactionId: string) => Promise<Recommendation[]>;
}

/** Risks and recommendations as an investor or investee reads them (README sec. 4). Read only. */
export function PortalRisks({ transactionId, scope, alerts, recommendations }: Props) {
  const alertQuery = useQuery({ queryKey: [scope, 'alerts', transactionId], queryFn: () => alerts(transactionId) });
  const recommendationQuery = useQuery({ queryKey: [scope, 'recommendations', transactionId], queryFn: () => recommendations(transactionId) });
  const open = alertQuery.data?.filter((alert) => alert.status === AlertStatus.Open) ?? [];
  const resolved = alertQuery.data?.filter((alert) => alert.status === AlertStatus.Resolved) ?? [];
  return (
    <>
      <SectionCard title="Risks" description="Alerts raised on this transaction. Only Vouchline closes an alert, with a note.">
        {alertQuery.isPending ? <Skeleton variant="rounded" height={80} /> : null}
        {alertQuery.isError ? <Typography color="error">{describeError(alertQuery.error)}</Typography> : null}
        {alertQuery.isSuccess && open.length === 0 ? <Typography color="text.secondary">No open alerts.</Typography> : null}
        {open.length > 0 ? <AlertList alerts={open} /> : null}
        {resolved.length > 0 ? (
          <>
            <Typography variant="h3" component="h3">
              Resolved
            </Typography>
            <AlertList alerts={resolved} />
          </>
        ) : null}
      </SectionCard>
      <SectionCard title="Recommendations" description="What Vouchline has asked for, and by when.">
        {recommendationQuery.isPending ? <Skeleton variant="rounded" height={60} /> : null}
        {recommendationQuery.isError ? <Typography color="error">{describeError(recommendationQuery.error)}</Typography> : null}
        {recommendationQuery.isSuccess && recommendationQuery.data.length === 0 ? <Typography color="text.secondary">No recommendations.</Typography> : null}
        {recommendationQuery.data && recommendationQuery.data.length > 0 ? <RecommendationList items={recommendationQuery.data} /> : null}
      </SectionCard>
    </>
  );
}
