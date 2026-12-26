import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Alert, Box, Button, Card, Skeleton, Typography } from '@mui/material';
import { useState } from 'react';
import { useIsOwner } from '../../../components/auth/useCan';
import { describeError } from '../../../components/http';
import { PageHeader } from '../../../components/layout/PageHeader';
import { SectionCard } from '../../../components/layout/SectionCard';
import { PriceHistoryChart } from '../../../components/price/PriceHistoryChart';
import { PriceFigures, PriceLabel, PriceStatusChip, RateText } from '../../../components/price/PriceBits';
import { useQuery } from '../../../components/query';
import type { MarketPrice } from '../../../entities/price/price.interface';
import { priceService } from '../../../entities/price/price.service';
import { MANAGEMENT_KEY } from '../transactions/use-submit';
import { SetPriceDialog } from './SetPriceDialog';

/** Every commodity's price and where it stands (README sec. 5). The owner sets the prices that have no live source. */
export function PricesPage() {
  const owner = useIsOwner();
  const query = useQuery({ queryKey: [MANAGEMENT_KEY, 'prices'], queryFn: priceService.list });
  const [editing, setEditing] = useState<MarketPrice | null>(null);
  const data = query.data;

  return (
    <>
      <PageHeader
        title="Prices"
        description="Market prices are benchmarks, not contract or local prices. Each one shows where it comes from, and a price that could not be renewed stays visible, marked outdated."
      />
      {query.error ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      {!data && !query.error ? <Skeleton variant="rounded" height={140} /> : null}
      {data?.prices.map((price) => (
        <Card key={price.commodity} sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h2" component="h2">
                {price.commodityName}
              </Typography>
              <PriceLabel price={price} />
              <PriceStatusChip status={price.status} />
            </Box>
            {owner && price.settable ? (
              <Button variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => setEditing(price)} aria-label={`Set the ${price.commodityName.toLowerCase()} price`}>
                Set price
              </Button>
            ) : null}
          </Box>
          <PriceFigures price={price} />
          <PriceHistoryChart price={price} />
          {!price.settable ? (
            <Typography variant="body2" color="text.secondary">
              This price comes from a live source and cannot be entered by hand.
            </Typography>
          ) : null}
        </Card>
      ))}
      {data ? (
        <SectionCard title="Exchange rate" description="Used to estimate naira values of prices quoted in US dollars. Rates by ExchangeRate-API (exchangerate-api.com).">
          {data.rate ? (
            <Typography>
              <RateText rate={data.rate} />
            </Typography>
          ) : (
            <Typography>Unavailable: no exchange rate has been received yet.</Typography>
          )}
        </SectionCard>
      ) : null}
      <SetPriceDialog target={editing} onClose={() => setEditing(null)} />
    </>
  );
}
