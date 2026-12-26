import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCan } from '../../../components/auth/useCan';
import { FilterSelect } from '../../../components/forms/FilterSelect';
import { PageHeader } from '../../../components/layout/PageHeader';
import { TransactionList } from '../../../components/transaction/TransactionList';
import { COMMODITY_OPTIONS, type Commodity } from '../../../entities/transaction/commodity.enum';
import { TransactionStatus } from '../../../entities/transaction/transaction-status.enum';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { TransactionDialog } from './TransactionDialog';
import { MANAGEMENT_KEY } from './use-submit';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: TransactionStatus.Active, label: 'Active' },
  { value: TransactionStatus.Closed, label: 'Closed' },
];
const COMMODITY_FILTER = [{ value: '', label: 'All commodities' }, ...COMMODITY_OPTIONS];

/** R15, R16: every transaction with what is deployed, repaid and outstanding. Any staff member reads; `transaction.manage` creates. */
export function TransactionsPage() {
  const canManage = useCan('transaction.manage');
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [commodity, setCommodity] = useState('');
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Each trade Vouchline monitors, with what investors have deployed, what has come back and what is still outstanding."
        action={
          canManage ? (
            <Button variant="contained" startIcon={<AddIcon color="inherit" />} onClick={() => setCreating(true)}>
              New transaction
            </Button>
          ) : undefined
        }
      />
      <TransactionList
        label="Transactions"
        basePath="/management/transactions"
        queryKey={[MANAGEMENT_KEY, 'list', status, commodity]}
        fetchPage={(page) =>
          transactionService.list({ ...page, ...(status ? { status: status as TransactionStatus } : {}), ...(commodity ? { commodity: commodity as Commodity } : {}) })
        }
        filters={
          <>
            <FilterSelect label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
            <FilterSelect label="Commodity" value={commodity} options={COMMODITY_FILTER} onChange={setCommodity} />
          </>
        }
        emptyText={canManage ? 'No transactions yet. Create the first one.' : 'No transactions yet.'}
      />
      <TransactionDialog open={creating} onClose={() => setCreating(false)} onSaved={(id) => void navigate(`/management/transactions/${id}`)} />
    </>
  );
}
