import { Card, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { formatCalendarDate } from '../../components/date-time';
import { BackLink } from '../../components/layout/BackLink';
import { PageHeader } from '../../components/layout/PageHeader';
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
import { portfolioReportService, portfolioRiskService } from '../../entities/portal/portal-report.service';
import { portfolioService } from '../../entities/portal/portal.service';

/** R1, R4: one transaction as the investor sees it: its own position and totals, its own instalments, and its agreement. */
export function InvestorTransactionPage() {
  const { id = '' } = useParams();
  const query = useQuery({ queryKey: ['portfolio', 'transaction', id], queryFn: () => portfolioService.get(id) });
  const transaction = query.data;
  if (!transaction) return <DetailState error={query.error} backTo="/investor" backLabel="Portfolio" />;
  const [position] = transaction.positions;

  return (
    <>
      <BackLink to="/investor" label="Portfolio" />
      <PageHeader title={`${transaction.commodityName} · ${transaction.investeeName}`} description={transaction.activity} />
      <TotalsCards totals={transaction.totals} />
      <SectionCard title="The transaction">
        <TransactionFacts transaction={transaction} />
      </SectionCard>
      <VerificationSummary expectedVolume={transaction.expectedVolume} verification={transaction.verification} />
      <MarketPriceCard market={transaction.market} />
      {position ? <PositionPanel position={position} title="Your position" /> : null}
      <Card sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant="h2" component="h2">
          Your agreement
        </Typography>
        <Typography color="text.secondary">
          Reference {transaction.agreement.reference} · from {formatCalendarDate(transaction.agreement.startDate)}
        </Typography>
      </Card>
      <ScheduleSections milestones={transaction.milestones} monitoringDates={transaction.monitoringDates} />
      <PortalRisks transactionId={transaction._id} scope="portfolio" alerts={portfolioRiskService.alerts} recommendations={portfolioRiskService.recommendations} />
      <PublishedReports
        transactionId={transaction._id}
        scope="portfolio"
        list={portfolioReportService.list}
        evidenceFile={portfolioReportService.evidenceFile}
        milestones={transaction.milestones}
      />
    </>
  );
}
