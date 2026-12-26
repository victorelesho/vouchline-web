import { Alert } from '@mui/material';
import { describeError } from '../../components/http';
import { PageHeader } from '../../components/layout/PageHeader';
import { useQuery } from '../../components/query';
import { TotalsCards } from '../../components/transaction/TransactionBits';
import { TransactionList } from '../../components/transaction/TransactionList';
import { portfolioService } from '../../entities/portal/portal.service';

/** R1, R16: what the investor has deployed, what has come back and what is still outstanding, across its own positions. */
export function InvestorHomePage() {
  const summary = useQuery({ queryKey: ['portfolio', 'summary'], queryFn: portfolioService.summary });
  return (
    <>
      <PageHeader title="Portfolio" description="A read-only view of the transactions you hold a position in. You never see the positions of other investors." />
      {summary.isError ? <Alert severity="error">{describeError(summary.error)}</Alert> : null}
      <TotalsCards totals={summary.data?.totals} openAlertCount={summary.data?.openAlertCount} />
      <TransactionList
        label="Your transactions"
        basePath="/investor/transactions"
        queryKey={['portfolio', 'list']}
        fetchPage={portfolioService.list}
        emptyText="No transactions yet. Transactions you hold a position in appear here once Vouchline adds them to your account."
      />
    </>
  );
}
