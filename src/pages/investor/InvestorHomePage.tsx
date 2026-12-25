import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { EmptyState } from '../../components/layout/EmptyState';
import { PageHeader } from '../../components/layout/PageHeader';

/** Slice 1: the portal opens and is read-only. Transactions arrive in the next slices. */
export function InvestorHomePage() {
  return (
    <>
      <PageHeader title="Portfolio" description="A read-only view of the transactions you hold a position in. You never see the positions of other investors." />
      <EmptyState
        icon={<InboxOutlinedIcon />}
        title="No transactions yet"
        text="Transactions you hold a position in, with their published reports and evidence, appear here once Vouchline adds them to your account."
      />
    </>
  );
}
