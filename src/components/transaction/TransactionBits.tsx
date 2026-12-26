import { Box } from '@mui/material';
import { StatusChip, type StatusTone } from '../layout/StatusChip';
import { formatBasisPoints, formatVolume, useMoney } from '../money';
import { formatCalendarDate } from '../date-time';
import { LabelledValue } from '../layout/LabelledValue';
import { Secondary } from '../layout/Secondary';
import { StatTile } from '../layout/StatTile';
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
        <StatTile key={card.label} label={card.label} value={card.value ? format(card.value) : undefined} hint={card.hint} />
      ))}
      {showAlerts ? <StatTile label="Open alerts" value={openAlertCount} hint="Risks Vouchline is following" /> : null}
    </Box>
  );
}

/** What the transaction is: parties, commodity, expectations and prices (R15, R28). */
export function TransactionFacts({ transaction }: { transaction: TransactionSummary }) {
  const { format } = useMoney();
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5, columnGap: 3 }}>
      <LabelledValue label="Investee">{transaction.investeeName}</LabelledValue>
      <LabelledValue label="Commodity">{transaction.commodityName}</LabelledValue>
      <LabelledValue label="Activity">{transaction.activity}</LabelledValue>
      <LabelledValue label="Start date">{formatCalendarDate(transaction.startDate)}</LabelledValue>
      <LabelledValue label="Expected volume">{formatVolume(transaction.expectedVolume)}</LabelledValue>
      <LabelledValue label="Shortfall threshold">{formatBasisPoints(transaction.shortfallThresholdBasisPoints)}</LabelledValue>
      <LabelledValue label="Procurement price">
        {format(transaction.procurementPrice)} <Secondary>per tonne</Secondary>
      </LabelledValue>
      <LabelledValue label="Projected selling price">
        {format(transaction.projectedSellingPrice)} <Secondary>per tonne</Secondary>
      </LabelledValue>
      <LabelledValue label="Status">
        <TransactionStatusChip status={transaction.status} />
      </LabelledValue>
    </Box>
  );
}
