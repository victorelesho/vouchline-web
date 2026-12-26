import { Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { formatCalendarDate } from '../../components/date-time';
import { BackLink } from '../../components/layout/BackLink';
import { PageHeader } from '../../components/layout/PageHeader';
import { RecordList, RecordRow } from '../../components/layout/RecordRow';
import { SectionCard } from '../../components/layout/SectionCard';
import { useQuery } from '../../components/query';
import { PortalRisks } from '../../components/alert/PortalRisks';
import { PublishedReports } from '../../components/report/PublishedReports';
import { MarketPriceCard } from '../../components/price/MarketPriceCard';
import { VerificationSummary } from '../../components/transaction/VerificationSummary';
import { DetailState } from '../../components/transaction/DetailState';
import { PositionPanel } from '../../components/transaction/PositionPanel';
import { ScheduleSections } from '../../components/transaction/ScheduleSections';
import { TotalsCards, TransactionFacts } from '../../components/transaction/TransactionBits';
import { myReportService, myRiskService } from '../../entities/portal/portal-report.service';
import { myTransactionsService } from '../../entities/portal/portal.service';

/** R2, R3: one of the investee's own transactions, with every investor position and who has access to the records. */
export function InvesteeTransactionPage() {
  const { id = '' } = useParams();
  const query = useQuery({ queryKey: ['my-transactions', 'transaction', id], queryFn: () => myTransactionsService.get(id) });
  const transaction = query.data;
  if (!transaction) return <DetailState error={query.error} backTo="/investee" backLabel="Your transactions" />;

  return (
    <>
      <BackLink to="/investee" label="Your transactions" />
      <PageHeader title={`${transaction.commodityName} · ${transaction.activity}`} description="What is outstanding, what is due, and who can see these records." />
      <TotalsCards totals={transaction.totals} />
      <SectionCard title="The transaction">
        <TransactionFacts transaction={transaction} />
      </SectionCard>
      <VerificationSummary expectedVolume={transaction.expectedVolume} verification={transaction.verification} />
      <MarketPriceCard market={transaction.market} />
      {transaction.positions.map((position) => (
        <PositionPanel key={position._id} position={position} />
      ))}
      <ScheduleSections milestones={transaction.milestones} monitoringDates={transaction.monitoringDates} />
      <PortalRisks transactionId={transaction._id} scope="my" alerts={myRiskService.alerts} recommendations={myRiskService.recommendations} />
      <PublishedReports
        transactionId={transaction._id}
        scope="my"
        list={myReportService.list}
        evidenceFile={myReportService.evidenceFile}
        milestones={transaction.milestones}
      />
      <SectionCard title="Investors with access" description="Investors who can read the records of this transaction.">
        {transaction.investorsWithAccess.length === 0 ? (
          <Typography color="text.secondary">No investors have access to your records yet.</Typography>
        ) : (
          <RecordList label="Investors with access">
            {transaction.investorsWithAccess.map((investor) => (
              <RecordRow key={investor._investorOrganizationId} title={investor.investorName} detail={`Access from ${formatCalendarDate(investor.startDate)}`} />
            ))}
          </RecordList>
        )}
      </SectionCard>
    </>
  );
}
