import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Alert, Box, Button, Card, Skeleton, Typography } from '@mui/material';
import { useState } from 'react';
import { useIsOwner } from '../../../components/auth/useCan';
import { describeError } from '../../../components/http';
import { PageHeader } from '../../../components/layout/PageHeader';
import { SectionCard } from '../../../components/layout/SectionCard';
import { PriceBody, PriceLabel, PriceStatusChip, RateText } from '../../../components/price/PriceBits';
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
        <Card key={price.commodity} sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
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
          <PriceBody price={price} />
          {!price.settable ? (
            <Typography color="textSecondary">
              This price comes from a live source and cannot be entered by hand.
            </Typography>
          ) : null}
        </Card>
      ))}
      {data ? (
        <SectionCard title="Lithium ore" description="Why it stays a simulated price.">
          <Typography color="textSecondary">
            Refined lithium prices, such as the IMF's battery-grade series, are not prices for lithium ore. Lithium ore stays a clearly labelled simulated price until an ore benchmark is available.
          </Typography>
        </SectionCard>
      ) : null}
      {data ? (
        <SectionCard title="Exchange rate" description="Used to estimate naira values of prices quoted in US dollars. Rates by ExchangeRate-API (exchangerate-api.com).">
          {data.rate ? (
            <Typography color="textSecondary">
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
