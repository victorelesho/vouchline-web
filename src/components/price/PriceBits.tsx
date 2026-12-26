import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { PriceKind, PriceStatus, type MarketPrice, type Rate } from '../../entities/price/price.interface';
import { formatCalendarDate, formatDateTime } from '../date-time';
import { StatusChip, type StatusTone } from '../layout/StatusChip';
import { useSession } from '../auth/SessionProvider';
import { useMoney } from '../money';

const KIND_TONE: Record<PriceKind, StatusTone> = {
  [PriceKind.LiveSource]: 'success',
  [PriceKind.Manual]: 'primary',
  [PriceKind.Simulated]: 'neutral',
};

/** Words for the state, shown beside the label so a price is never silently stale (R30). */
export function PriceStatusChip({ status }: { status: PriceStatus }) {
  if (status === PriceStatus.Current) return null;
  return <StatusChip label={status === PriceStatus.Outdated ? 'Outdated' : 'Unavailable'} tone="warning" />;
}

/** `LIVE SOURCE`, `MANUAL` or `SIMULATED` wherever a price appears (R29). */
export function PriceLabel({ price }: { price: MarketPrice }) {
  if (!price.label || !price.kind) return null;
  return <StatusChip label={price.label} tone={KIND_TONE[price.kind]} />;
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ fontWeight: 600 }}>{children}</Box>
    </Box>
  );
}

/** "1 USD = 1520.31 NGN" as the source wrote it, so the figure is never reworked in the browser. */
export function RateText({ rate }: { rate: Rate }) {
  const { session } = useSession();
  return (
    <>
      1 {rate.from} = {rate.rateText} {rate.to} · {rate.sourceName} · {formatDateTime(rate.sourceUpdatedDateTime, session?.businessTimezone ?? 'UTC')}
      {rate.status === PriceStatus.Outdated ? ' · outdated' : ''}
    </>
  );
}

/** The price per tonne, with a naira estimate that carries its rate when the source quotes another currency (R31). */
export function PriceFigures({ price }: { price: MarketPrice }) {
  const { format } = useMoney();
  const { session } = useSession();
  if (!price.price) return <Typography>Unavailable: no price has been received yet.</Typography>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <Typography sx={{ fontWeight: 600 }}>
        {format(price.price)} per tonne
        {price.estimate ? ' (benchmark)' : ''}
      </Typography>
      {price.estimate ? (
        <Typography>
          About {format(price.estimate.price)} per tonne, an estimate at the exchange rate shown below.
        </Typography>
      ) : null}
      <Typography variant="body2" color="text.secondary">
        {price.basis} · {price.sourceName}
        {price.observedDate ? ` · for ${formatCalendarDate(price.observedDate)}` : ''}
        {price.updatedDateTime ? ` · updated ${formatDateTime(price.updatedDateTime, session?.businessTimezone ?? 'UTC')}` : ''}
      </Typography>
      {price.estimate ? (
        <Typography variant="body2" color="text.secondary">
          <RateText rate={price.estimate.rate} />
        </Typography>
      ) : null}
    </Box>
  );
}
