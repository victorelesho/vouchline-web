import { object, string, type InferType } from 'yup';
import { FormDateField, FormSelectField, FormTextField, requiredText, useForm, yupResolver } from '../../../components/forms';
import { FormDialog } from '../../../components/layout/FormDialog';
import {
  basisPointsToPercentInput,
  canonicalDecimal,
  FormAmountField,
  FormPercentField,
  FormVolumeField,
  percentSchema,
  percentToBasisPoints,
  positiveNumberSchema,
  useMoney,
  volumeToTonnesInput,
} from '../../../components/money';
import { useQuery } from '../../../components/query';
import { VolumeInputUnit } from '../../../entities/money/money.interface';
import { COMMODITY_OPTIONS, type Commodity } from '../../../entities/transaction/commodity.enum';
import type { TransactionDetail, UpdateTransaction } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { MANAGEMENT_KEY, useSubmit } from './use-submit';

const schema = object({
  _investeeOrganizationId: string().default(''),
  commodity: string().required('Choose a commodity.'),
  activity: requiredText('Describe the commercial activity.', 200),
  startDate: string().required('Choose the start date.'),
  expectedVolumeInput: positiveNumberSchema('Enter the expected volume.'),
  expectedVolumeUnit: string().required(),
  procurementPriceInput: positiveNumberSchema('Enter the procurement price per tonne.'),
  projectedSellingPriceInput: positiveNumberSchema('Enter the projected selling price per tonne.'),
  shortfallThreshold: percentSchema('Enter the shortfall threshold.'),
});
type Values = InferType<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  /** Leave out to create a transaction. */
  transaction?: TransactionDetail;
  onSaved?: (id: string) => void;
}

/** R15, R28: the trade, its investee, commodity, expectations and prices. The investee never changes once chosen. */
export function TransactionDialog(props: Props) {
  return props.open ? <TransactionForm {...props} /> : null;
}

function TransactionForm({ onClose, transaction, onSaved }: Props) {
  const { toInput } = useMoney();
  const editing = Boolean(transaction);
  const initial: Values = transaction
    ? {
        _investeeOrganizationId: transaction._investeeOrganizationId,
        commodity: transaction.commodity,
        activity: transaction.activity,
        startDate: transaction.startDate,
        expectedVolumeInput: volumeToTonnesInput(transaction.expectedVolume),
        expectedVolumeUnit: VolumeInputUnit.Tonne,
        procurementPriceInput: toInput(transaction.procurementPrice),
        projectedSellingPriceInput: toInput(transaction.projectedSellingPrice),
        shortfallThreshold: basisPointsToPercentInput(transaction.shortfallThresholdBasisPoints),
      }
    : {
        _investeeOrganizationId: '',
        commodity: '',
        activity: '',
        startDate: '',
        expectedVolumeInput: '',
        expectedVolumeUnit: VolumeInputUnit.Tonne,
        procurementPriceInput: '',
        projectedSellingPriceInput: '',
        shortfallThreshold: '10',
      };
  const { control, handleSubmit, setError } = useForm<Values>({ resolver: yupResolver(schema), defaultValues: initial });
  const investees = useQuery({
    queryKey: [MANAGEMENT_KEY, 'options', 'INVESTEE'],
    queryFn: () => transactionService.organizationOptions('INVESTEE'),
    enabled: !editing,
  });

  const action = useSubmit(
    async (values: Values) => {
      const threshold = percentToBasisPoints(values.shortfallThreshold) ?? 0;
      const volume = { expectedVolumeInput: canonicalDecimal(values.expectedVolumeInput), expectedVolumeUnit: values.expectedVolumeUnit as VolumeInputUnit };
      const procurementPriceInput = canonicalDecimal(values.procurementPriceInput);
      const projectedSellingPriceInput = canonicalDecimal(values.projectedSellingPriceInput);
      if (!transaction) {
        const created = await transactionService.create({
          _investeeOrganizationId: values._investeeOrganizationId,
          activity: values.activity.trim(),
          commodity: values.commodity as Commodity,
          startDate: values.startDate,
          ...volume,
          procurementPriceInput,
          projectedSellingPriceInput,
          shortfallThresholdBasisPoints: threshold,
        });
        onSaved?.(created._id);
        return created;
      }
      // Only what changed is sent, so saving without a change leaves no entry in the history.
      const changes: UpdateTransaction = { version: transaction.version };
      if (values.activity.trim() !== initial.activity) changes.activity = values.activity.trim();
      if (values.commodity !== initial.commodity) changes.commodity = values.commodity as Commodity;
      if (values.startDate !== initial.startDate) changes.startDate = values.startDate;
      if (canonicalDecimal(values.expectedVolumeInput) !== initial.expectedVolumeInput || values.expectedVolumeUnit !== initial.expectedVolumeUnit) {
        Object.assign(changes, volume);
      }
      if (procurementPriceInput !== initial.procurementPriceInput) changes.procurementPriceInput = procurementPriceInput;
      if (projectedSellingPriceInput !== initial.projectedSellingPriceInput) changes.projectedSellingPriceInput = projectedSellingPriceInput;
      if (threshold !== percentToBasisPoints(initial.shortfallThreshold)) changes.shortfallThresholdBasisPoints = threshold;
      if (Object.keys(changes).length === 1) return transaction;
      return transactionService.update(transaction._id, changes);
    },
    { done: editing ? 'Transaction saved.' : 'Transaction created.', onDone: onClose },
  );

  return (
    <FormDialog
      open
      onClose={onClose}
      title={editing ? 'Edit transaction' : 'New transaction'}
      description={editing ? 'The investee cannot be changed.' : 'Prices are per tonne, in naira.'}
      submitLabel={editing ? 'Save' : 'Create transaction'}
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit((values) => {
        if (!editing && !values._investeeOrganizationId) {
          setError('_investeeOrganizationId', { message: 'Choose the investee.' });
          return;
        }
        action.submit(values);
      })}
    >
      {editing ? null : (
        <FormSelectField
          control={control}
          name="_investeeOrganizationId"
          label="Investee"
          required
          options={(investees.data ?? []).map((option) => ({ value: option._id, label: option.name }))}
        />
      )}
      <FormSelectField control={control} name="commodity" label="Commodity" required options={COMMODITY_OPTIONS} />
      <FormTextField control={control} name="activity" label="Commercial activity" required placeholder="Sesame procurement and sale" />
      <FormDateField control={control} name="startDate" label="Start date" required />
      <FormVolumeField control={control} quantityName="expectedVolumeInput" unitName="expectedVolumeUnit" label="Expected volume" required />
      <FormAmountField control={control} name="procurementPriceInput" label="Procurement price per tonne" required />
      <FormAmountField control={control} name="projectedSellingPriceInput" label="Projected selling price per tonne" required />
      <FormPercentField
        control={control}
        name="shortfallThreshold"
        label="Shortfall threshold"
        required
        help="A verified volume this far below the expected volume raises an alert."
      />
    </FormDialog>
  );
}
