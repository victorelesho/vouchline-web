import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Card, Chip, Typography } from '@mui/material';
import { EmptyState } from '../../components/layout/EmptyState';
import { PageHeader } from '../../components/layout/PageHeader';

/** Slice 1: the portal opens and is read-only. Transactions and investor access arrive in the next slices (R3). */
export function InvesteeHomePage() {
  return (
    <>
      <PageHeader
        title="Your transactions"
        description="A read-only view of your own transactions, how they are performing against milestones, and what is due."
        action={<Chip color="primary" variant="outlined" label="Read-only portal" />}
      />
      <EmptyState
        icon={<InboxOutlinedIcon />}
        title="No transactions yet"
        text="Your transactions, published reports and evidence appear here once Vouchline adds them to your account."
      />
      <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant="h2" component="h2">
          Investors with access
        </Typography>
        <Typography color="text.secondary">No investors have access to your records yet.</Typography>
      </Card>
    </>
  );
}
