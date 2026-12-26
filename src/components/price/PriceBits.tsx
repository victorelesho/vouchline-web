import { alpha, Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { PriceKind, PriceStatus, type CrossCheck, type MarketPrice, type Rate } from '../../entities/price/price.interface';
import { formatCalendarDate, formatDateTime } from '../date-time';
import { LabelledValue } from '../layout/LabelledValue';
import { StatusChip, type StatusTone } from '../layout/StatusChip';
import { useSession } from '../auth/SessionProvider';
import { useMoney } from '../money';
import { formatBasisPoints } from '../money/amounts';
import { CardSection } from '../layout/CardSection';
import { PriceHistoryChart } from './PriceHistoryChart';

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
      <Typography variant="body2" color="textSecondary">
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

/**
 * One price, laid out in two zones: on the left the figure and the facts behind it (where it comes from, which
 * period, when it was renewed, the exchange rate), on the right its history. A phone stacks them (R29 to R31).
 * The price per tonne carries a naira estimate with its rate when the source quotes another currency.
 */
export function PriceBody({ price }: { price: MarketPrice }) {
  const { format } = useMoney();
  const { session } = useSession();
  if (!price.price) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography color="textSecondary">Unavailable: no price has been received yet.</Typography>
        <PriceHistoryChart price={price} />
      </Box>
    );
  }
  const timeZone = session?.businessTimezone ?? 'UTC';
  // With no chart beside them, the facts use the full width in three columns instead of a narrow stack.
  const solo = price.history.length <= 1;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: solo ? 'minmax(0, 1fr)' : 'minmax(260px, 320px) minmax(0, 1fr)' }, gap: { xs: 3, md: 4 }, alignItems: 'start' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
            {format(price.price)} per tonne
            {price.estimate ? ' (benchmark)' : ''}
          </Typography>
          {price.estimate ? (
            <Typography color="textSecondary" sx={{ mt: 0.5 }}>
              About {format(price.estimate.price)} per tonne, an estimate at the exchange rate shown here.
            </Typography>
          ) : null}
        </Box>
        <Box
          component="dl"
          sx={(theme) => ({
            m: 0,
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: solo ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))' },
            gap: 2,
            pt: 2,
            borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
          })}
        >
          <LabelledValue label="Source">{price.sourceName}</LabelledValue>
          {price.observedDate ? <LabelledValue label="For">{formatCalendarDate(price.observedDate)}</LabelledValue> : null}
          <LabelledValue label="Basis" wide={!solo}>{price.basis}</LabelledValue>
          {price.updatedDateTime ? <LabelledValue label="Updated">{formatDateTime(price.updatedDateTime, timeZone)}</LabelledValue> : null}
          {price.estimate ? (
            <LabelledValue label="Exchange rate" wide={!solo}>
              <RateText rate={price.estimate.rate} />
            </LabelledValue>
          ) : null}
        </Box>
        {price.crossCheck ? <CrossCheckNote crossCheck={price.crossCheck} /> : null}
      </Box>
      <PriceHistoryChart price={price} />
    </Box>
  );
}

/** A second source beside the price in use, worded plainly: its figure, its month, and how far it is from the price above. */
function CrossCheckNote({ crossCheck }: { crossCheck: CrossCheck }) {
  const { format } = useMoney();
  const { difference } = crossCheck;
  const gap = !difference
    ? null
    : difference.direction === 'NONE'
      ? 'the same as the price above'
      : `${format(difference.amount)} (${formatBasisPoints(difference.basisPoints)}) ${difference.direction === 'DOWN' ? 'lower' : 'higher'} than the price above`;
  return (
    <CardSection title="Second source">
      <Typography>
        {crossCheck.sourceName}: <strong>{format(crossCheck.price)}</strong> per tonne for {formatCalendarDate(crossCheck.observedDate)}
        {gap ? `, ${gap}` : ''}.{crossCheck.status === PriceStatus.Outdated ? ' This figure is outdated.' : ''}
      </Typography>
      <Typography color="textSecondary">For comparison only. Margins and alerts use the price above.</Typography>
    </CardSection>
  );
}
