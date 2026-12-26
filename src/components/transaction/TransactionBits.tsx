import { Box, Card, Skeleton, Typography } from '@mui/material';
import { StatusChip, type StatusTone } from '../layout/StatusChip';
import { formatBasisPoints, formatVolume, useMoney } from '../money';
import { formatCalendarDate } from '../date-time';
import { Secondary } from '../layout/Secondary';
import type { Exposure } from '../../entities/money/money.interface';
import { TransactionStatus } from '../../entities/transaction/transaction-status.enum';
import type { TransactionSummary } from '../../entities/transaction/transaction.interface';

const STATUS: Record<TransactionStatus, { label: string; tone: StatusTone }> = {
  [TransactionStatus.Active]: { label: 'Active', tone: 'success' },
  [TransactionStatus.Closed]: { label: 'Closed', tone: 'neutral' },
};

export function TransactionStatusChip({ status }: { status: TransactionStatus }) {
  return <StatusChip {...STATUS[status]} />;
}

/** The three figures every transaction, portfolio and investor shows. The backend calculates them (R16, R19). */
export function TotalsCards({ totals, openAlertCount }: { totals: Exposure | undefined; openAlertCount?: number }) {
  const { format } = useMoney();
  const cards = [
    { label: 'Deployed', hint: 'Capital invested', value: totals?.deployed },
    { label: 'Repaid', hint: 'Received back, net of reversals', value: totals?.repaid },
    { label: 'Outstanding', hint: 'Still to be repaid', value: totals?.outstanding },
  ];
  // The portals also show how many alerts are open; a count of zero is shown, but nothing is shown while it loads.
  const showAlerts = openAlertCount !== undefined;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${showAlerts ? 4 : 3}, 1fr)` }, gap: 2 }}>
      {cards.map((card) => (
        <Card key={card.label} sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            {card.label}
          </Typography>
          {card.value ? (
            <Typography sx={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.2 }}>{format(card.value)}</Typography>
          ) : (
            <Skeleton width={160} height={40} />
          )}
          <Typography variant="body2" color="text.secondary">
            {card.hint}
          </Typography>
        </Card>
      ))}
      {showAlerts ? (
        <Card sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            Open alerts
          </Typography>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.2 }}>{openAlertCount}</Typography>
          <Typography variant="body2" color="text.secondary">
            Risks Vouchline is following
          </Typography>
        </Card>
      ) : null}
    </Box>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ overflowWrap: 'anywhere' }}>{children}</Box>
    </Box>
  );
}

/** What the transaction is: parties, commodity, expectations and prices (R15, R28). */
export function TransactionFacts({ transaction }: { transaction: TransactionSummary }) {
  const { format } = useMoney();
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2 }}>
      <Fact label="Investee">{transaction.investeeName}</Fact>
      <Fact label="Commodity">{transaction.commodityName}</Fact>
      <Fact label="Activity">{transaction.activity}</Fact>
      <Fact label="Start date">{formatCalendarDate(transaction.startDate)}</Fact>
      <Fact label="Expected volume">{formatVolume(transaction.expectedVolume)}</Fact>
      <Fact label="Shortfall threshold">{formatBasisPoints(transaction.shortfallThresholdBasisPoints)}</Fact>
      <Fact label="Procurement price">
        {format(transaction.procurementPrice)} <Secondary>per tonne</Secondary>
      </Fact>
      <Fact label="Projected selling price">
        {format(transaction.projectedSellingPrice)} <Secondary>per tonne</Secondary>
      </Fact>
      <Fact label="Status">
        <TransactionStatusChip status={transaction.status} />
      </Fact>
    </Box>
  );
}
