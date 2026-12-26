import { Box, Typography } from '@mui/material';
import { Direction, type Difference, type MarketView } from '../../entities/price/price.interface';
import { SectionCard } from '../layout/SectionCard';
import { formatBasisPoints, useMoney } from '../money';
import { PriceHistoryChart } from './PriceHistoryChart';
import { Fact, PriceFigures, PriceLabel, PriceStatusChip } from './PriceBits';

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
      <PriceFigures price={price} />
      <PriceHistoryChart price={price} />
      {market.marketVsProjectedBasisPoints !== null || market.estimatedMargin || market.priceExposure ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
          {market.marketVsProjectedBasisPoints !== null ? (
            <Fact label="Market against projected selling price">{formatBasisPoints(market.marketVsProjectedBasisPoints)}</Fact>
          ) : null}
          {market.estimatedMargin ? <Fact label="Estimated margin on verified volume">{words(market.estimatedMargin, 'gain', 'loss')}</Fact> : null}
          {market.priceExposure ? (
            <Fact label="Price exposure">
              {words(market.priceExposure.difference, 'above projection', 'below projection')}
              <Typography variant="body2" color="text.secondary" component="div">
                Market value {format(market.priceExposure.marketValue)} against {format(market.priceExposure.projectedValue)} projected
              </Typography>
            </Fact>
          ) : null}
        </Box>
      ) : null}
    </SectionCard>
  );
}
