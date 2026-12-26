import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Direction, type Difference, type MarketView } from '../../entities/price/price.interface';
import { CardSection, FactsPanel } from '../layout/CardSection';
import { SectionCard } from '../layout/SectionCard';
import { formatBasisPoints, useMoney } from '../money';
import { PriceBody, PriceLabel, PriceStatusChip } from './PriceBits';

function useDirectionText() {
  const { format } = useMoney();
  return (difference: Difference, up: string, down: string) => {
    if (difference.direction === Direction.None) return 'No difference';
    return `${format(difference.amount)} ${difference.direction === Direction.Up ? up : down}`;
  };
}

/**
 * The commodity's market price on a transaction (README sec. 5, R28 to R31): labelled, with its state, and what
 * it means against the projected selling price. Every figure comes from the backend.
 */
export function MarketPriceCard({ market }: { market: MarketView }) {
  const { format } = useMoney();
  const words = useDirectionText();
  const { price } = market;
  const comparison: { label: string; value: ReactNode }[] = [];
  if (market.marketVsProjectedBasisPoints !== null) {
    comparison.push({ label: 'Market against projected selling price', value: formatBasisPoints(market.marketVsProjectedBasisPoints) });
  }
  if (market.estimatedMargin) comparison.push({ label: 'Estimated margin on verified volume', value: words(market.estimatedMargin, 'gain', 'loss') });
  if (market.priceExposure) {
    comparison.push({
      label: 'Price exposure',
      value: (
        <>
          {words(market.priceExposure.difference, 'above projection', 'below projection')}
          <Typography component="div" color="textSecondary" sx={{ fontSize: '0.8125rem', fontWeight: 400 }}>
            Market value {format(market.priceExposure.marketValue)} against {format(market.priceExposure.projectedValue)} projected
          </Typography>
        </>
      ),
    });
  }
  return (
    <SectionCard
      title={`${price.commodityName} market price`}
      description="A benchmark, not a contract or local price. It is used only as a comparison."
      action={
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <PriceLabel price={price} />
          <PriceStatusChip status={price.status} />
        </Box>
      }
    >
      <PriceBody price={price} />
      {comparison.length > 0 ? (
        <CardSection title="Against the transaction">
          <FactsPanel facts={comparison} />
        </CardSection>
      ) : null}
    </SectionCard>
  );
}
