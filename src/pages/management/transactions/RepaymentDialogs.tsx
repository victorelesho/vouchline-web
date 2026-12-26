import { object, string, type InferType } from 'yup';
import { FormDateField, FormTextField, requiredText, useForm, yupResolver } from '../../../components/forms';
import { FormDialog } from '../../../components/layout/FormDialog';
import { canonicalDecimal, FormAmountField, positiveNumberSchema, useMoney } from '../../../components/money';
import { formatCalendarDate } from '../../../components/date-time';
import type { RepaymentEntry } from '../../../entities/repayment/repayment.interface';
import type { Position } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { useSubmit } from './use-submit';

const recordSchema = object({
  amountInput: positiveNumberSchema('Enter the amount repaid.'),
  repaymentDate: string().required('Choose the day the money came back.'),
});
type RecordValues = InferType<typeof recordSchema>;

/** R17: above zero and no more than what is outstanding. The backend checks it against the ledger. */
export function RecordRepaymentDialog({ position, onClose }: { position: Position | null; onClose: () => void }) {
  return position ? <RecordRepaymentForm position={position} onClose={onClose} /> : null;
}

function RecordRepaymentForm({ position, onClose }: { position: Position; onClose: () => void }) {
  const { format } = useMoney();
  const { control, handleSubmit } = useForm<RecordValues>({ resolver: yupResolver(recordSchema), defaultValues: { amountInput: '', repaymentDate: '' } });
  const action = useSubmit(
    (values: RecordValues) =>
      transactionService.recordRepayment(position._transactionId, position._id, { amountInput: canonicalDecimal(values.amountInput), repaymentDate: values.repaymentDate }),
    { done: 'Repayment recorded.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={`Record a repayment from ${position.investorName}`}
      description={`${format(position.outstanding)} is outstanding. A repayment cannot be more than that.`}
      submitLabel="Record repayment"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormAmountField control={control} name="amountInput" label="Amount repaid" required />
      <FormDateField control={control} name="repaymentDate" label="Date repaid" required />
    </FormDialog>
  );
}

const reverseSchema = object({ reason: requiredText('Say why this repayment is being reversed.', 500) });
type ReverseValues = InferType<typeof reverseSchema>;

interface ReverseTarget {
  position: Position;
  entry: RepaymentEntry;
}

/** R18: a wrong repayment is cancelled by a reversal with a reason. It is never edited or deleted. */
export function ReverseRepaymentDialog({ target, onClose }: { target: ReverseTarget | null; onClose: () => void }) {
  return target ? <ReverseRepaymentForm target={target} onClose={onClose} /> : null;
}

function ReverseRepaymentForm({ target, onClose }: { target: ReverseTarget; onClose: () => void }) {
  const { format } = useMoney();
  const { position, entry } = target;
  const { control, handleSubmit } = useForm<ReverseValues>({ resolver: yupResolver(reverseSchema), defaultValues: { reason: '' } });
  const action = useSubmit((values: ReverseValues) => transactionService.reverseRepayment(position._transactionId, position._id, entry._id, values.reason.trim()), {
    done: 'Repayment reversed.',
    onDone: onClose,
  });
  return (
    <FormDialog
      open
      onClose={onClose}
      title="Reverse this repayment?"
      description={`${format(entry.amount)} repaid by ${position.investorName} on ${formatCalendarDate(entry.repaymentDate)} is cancelled, and outstanding goes up by the same amount. Both entries stay in the history. A closed transaction is reopened.`}
      descriptionTone="instruction"
      submitLabel="Reverse repayment"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormTextField control={control} name="reason" label="Reason" required />
    </FormDialog>
  );
}
