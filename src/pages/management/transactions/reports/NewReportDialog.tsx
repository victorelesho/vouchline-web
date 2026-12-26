import { object, string, type InferType } from 'yup';
import { FormDateField, FormSelectField, FormTextField, useForm, yupResolver } from '../../../../components/forms';
import { FormDialog } from '../../../../components/layout/FormDialog';
import { formatCalendarDate } from '../../../../components/date-time';
import type { TransactionDetail } from '../../../../entities/transaction/transaction.interface';
import { reportService } from '../../../../entities/report/report.service';
import { useSubmit } from '../use-submit';

const schema = object({
  visitDate: string().required('Choose the day of the visit.'),
  monitoringDateId: string().default(''),
  summary: string().trim().max(4000, 'Use at most 4,000 characters.').default(''),
});
type Values = InferType<typeof schema>;

interface Props {
  open: boolean;
  transaction: TransactionDetail;
  onClose: () => void;
  /** Called with the new draft's id, so the editor can open on it. */
  onCreated: (versionId: string) => void;
}

/** Starts a report for one visit. Findings and evidence are added in the editor that opens next. */
export function NewReportDialog(props: Props) {
  return props.open ? <NewReportForm {...props} /> : null;
}

function NewReportForm({ transaction, onClose, onCreated }: Props) {
  const { control, handleSubmit } = useForm<Values>({ resolver: yupResolver(schema), defaultValues: { visitDate: '', monitoringDateId: '', summary: '' } });
  const action = useSubmit(
    async (values: Values) => {
      const created = await reportService.create(transaction._id, {
        visitDate: values.visitDate,
        ...(values.monitoringDateId ? { monitoringDateId: values.monitoringDateId } : {}),
        ...(values.summary ? { summary: values.summary } : {}),
      });
      onCreated(created._id);
      return created;
    },
    { done: 'Draft report started.', onDone: onClose },
  );
  const visits = transaction.monitoringDates.filter((date) => !date.done);
  return (
    <FormDialog
      open
      onClose={onClose}
      title="New monitoring report"
      description="It stays a draft that only Vouchline staff see until it is verified and published."
      submitLabel="Start report"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormDateField control={control} name="visitDate" label="Visit date" required />
      <FormSelectField
        control={control}
        name="monitoringDateId"
        label="Scheduled visit"
        help="Choose the scheduled visit this report answers, so the visit counts as done once it is published."
        options={[{ value: '', label: 'Not linked to a scheduled visit' }, ...visits.map((date) => ({ value: date._id, label: `Scheduled for ${formatCalendarDate(date.scheduledDate)}` }))]}
      />
      <FormTextField control={control} name="summary" label="Summary" multiline />
    </FormDialog>
  );
}
