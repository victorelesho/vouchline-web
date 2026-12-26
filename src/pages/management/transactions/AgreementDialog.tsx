import { object, string, type InferType } from 'yup';
import { FormDateField, FormSelectField, FormTextField, requiredText, useForm, yupResolver } from '../../../components/forms';
import { FormDialog } from '../../../components/layout/FormDialog';
import type { Agreement } from '../../../entities/agreement/agreement.interface';
import type { TransactionDetail } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { useSubmit } from './use-submit';

const schema = object({
  _investorOrganizationId: string().required('Choose the investor.'),
  reference: requiredText('Enter the agreement reference.', 100),
  startDate: string().required('Choose the start date.'),
});
type Values = InferType<typeof schema>;

interface Props {
  transaction: TransactionDetail;
  /** The agreements already on the transaction, so an investor is offered only once. */
  agreements: Agreement[];
  target: Agreement | true | null;
  onClose: () => void;
}

/** R4: an agreement is what lets an investor read the transaction. Only the Vouchline owner writes one. */
export function AgreementDialog(props: Props) {
  return props.target ? <AgreementForm {...props} target={props.target} /> : null;
}

function AgreementForm({ transaction, agreements, target, onClose }: Props & { target: Agreement | true }) {
  const agreement = target === true ? null : target;
  const { control, handleSubmit } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { _investorOrganizationId: agreement?._investorOrganizationId ?? '', reference: agreement?.reference ?? '', startDate: agreement?.startDate ?? '' },
  });
  const covered = new Set(agreements.map((item) => item._investorOrganizationId));
  const options = transaction.positions
    .filter((position) => !covered.has(position._investorOrganizationId))
    .map((position) => ({ value: position._investorOrganizationId, label: position.investorName }));
  const action = useSubmit(
    (values: Values) =>
      agreement
        ? transactionService.updateAgreement(transaction._id, agreement._id, { version: agreement.version, reference: values.reference.trim(), startDate: values.startDate })
        : transactionService.addAgreement(transaction._id, { _investorOrganizationId: values._investorOrganizationId, reference: values.reference.trim(), startDate: values.startDate }),
    { done: agreement ? 'Agreement saved.' : 'Agreement added. The investor can now read this transaction.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={agreement ? `Edit agreement for ${agreement.investorName}` : 'Add access agreement'}
      description={agreement ? undefined : 'The investor must already hold a position in this transaction.'}
      submitLabel={agreement ? 'Save' : 'Add agreement'}
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      {agreement ? null : <FormSelectField control={control} name="_investorOrganizationId" label="Investor" required options={options} />}
      <FormTextField control={control} name="reference" label="Agreement reference" required />
      <FormDateField control={control} name="startDate" label="Access from" required />
    </FormDialog>
  );
}
