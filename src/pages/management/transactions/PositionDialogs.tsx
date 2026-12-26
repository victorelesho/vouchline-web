import { object, string, type InferType } from 'yup';
import { FormSelectField, useForm, yupResolver } from '../../../components/forms';
import { FormDialog } from '../../../components/layout/FormDialog';
import { canonicalDecimal, FormAmountField, positiveNumberSchema, useMoney } from '../../../components/money';
import { useQuery } from '../../../components/query';
import type { Position, TransactionDetail } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { MANAGEMENT_KEY, useSubmit } from './use-submit';

const addSchema = object({
  _investorOrganizationId: string().required('Choose the investor.'),
  capitalInput: positiveNumberSchema('Enter the capital.'),
});
type AddValues = InferType<typeof addSchema>;

interface AddProps {
  open: boolean;
  onClose: () => void;
  transaction: TransactionDetail;
}

/** R15: an investor's capital in the transaction. An investor holds one position in each transaction. */
export function AddPositionDialog(props: AddProps) {
  return props.open ? <AddPositionForm {...props} /> : null;
}

function AddPositionForm({ onClose, transaction }: AddProps) {
  const { control, handleSubmit } = useForm<AddValues>({ resolver: yupResolver(addSchema), defaultValues: { _investorOrganizationId: '', capitalInput: '' } });
  const investors = useQuery({ queryKey: [MANAGEMENT_KEY, 'options', 'INVESTOR'], queryFn: () => transactionService.organizationOptions('INVESTOR') });
  const taken = new Set(transaction.positions.map((position) => position._investorOrganizationId));
  const action = useSubmit(
    (values: AddValues) => transactionService.addPosition(transaction._id, { _investorOrganizationId: values._investorOrganizationId, capitalInput: canonicalDecimal(values.capitalInput) }),
    { done: 'Position added.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title="Add investor position"
      description="How much this investor has deployed in the transaction."
      submitLabel="Add position"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormSelectField
        control={control}
        name="_investorOrganizationId"
        label="Investor"
        required
        options={(investors.data ?? []).filter((option) => !taken.has(option._id)).map((option) => ({ value: option._id, label: option.name }))}
      />
      <FormAmountField control={control} name="capitalInput" label="Capital" required />
    </FormDialog>
  );
}

const capitalSchema = object({ capitalInput: positiveNumberSchema('Enter the capital.') });
type CapitalValues = InferType<typeof capitalSchema>;

interface EditProps {
  position: Position | null;
  onClose: () => void;
}

/** Capital can change until the first repayment is entered; after that the backend refuses it. */
export function EditCapitalDialog({ position, onClose }: EditProps) {
  return position ? <EditCapitalForm position={position} onClose={onClose} /> : null;
}

function EditCapitalForm({ position, onClose }: { position: Position; onClose: () => void }) {
  const { toInput } = useMoney();
  const { control, handleSubmit } = useForm<CapitalValues>({ resolver: yupResolver(capitalSchema), defaultValues: { capitalInput: toInput(position.capital) } });
  const action = useSubmit(
    (values: CapitalValues) => transactionService.updatePosition(position._transactionId, position._id, { version: position.version, capitalInput: canonicalDecimal(values.capitalInput) }),
    { done: 'Capital saved.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={`Edit capital for ${position.investorName}`}
      description="It cannot go below the instalments already scheduled, and is locked once a repayment is entered."
      submitLabel="Save"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormAmountField control={control} name="capitalInput" label="Capital" required />
    </FormDialog>
  );
}
