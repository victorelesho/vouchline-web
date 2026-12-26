import { Alert } from '@mui/material';
import { describeError } from '../../components/http';
import { PageHeader } from '../../components/layout/PageHeader';
import { useQuery } from '../../components/query';
import { TotalsCards } from '../../components/transaction/TransactionBits';
import { TransactionList } from '../../components/transaction/TransactionList';
import { myTransactionsService } from '../../entities/portal/portal.service';

/** R2: the investee's own transactions, with the totals across every investor position in them. */
export function InvesteeHomePage() {
  const summary = useQuery({ queryKey: ['my-transactions', 'summary'], queryFn: myTransactionsService.summary });
  return (
    <>
      <PageHeader title="Your transactions" description="A read-only view of your own transactions, how they are performing against milestones, and what is due." />
      {summary.isError ? <Alert severity="error">{describeError(summary.error)}</Alert> : null}
      <TotalsCards totals={summary.data?.totals} openAlertCount={summary.data?.openAlertCount} />
      <TransactionList
        label="Your transactions"
        basePath="/investee/transactions"
        queryKey={['my-transactions', 'list']}
        fetchPage={myTransactionsService.list}
        showInvestee={false}
        emptyText="No transactions yet. Your transactions appear here once Vouchline adds them to your account."
      />
    </>
  );
}
