import { object, type InferType } from 'yup';
import { FormTextField, requiredText, useForm, yupResolver } from '../../../../components/forms';
import { FormDialog } from '../../../../components/layout/FormDialog';
import { useSubmit } from '../use-submit';

const schema = object({ reason: requiredText('This is needed.', 1000) });
type Values = InferType<typeof schema>;

interface Props {
  /** `null` keeps the dialog closed. */
  open: boolean;
  title: string;
  description: string;
  submitLabel: string;
  /** The field's label. A reason by default; resolving an alert asks for a note. */
  fieldLabel?: string;
  doneMessage: string;
  onClose: () => void;
  /** Does the change with the reason that was typed. */
  run: (reason: string) => Promise<unknown>;
}

/** Asks why: returning a report to draft (R7) and amending a published one (R13) both need a reason. */
export function ReasonDialog(props: Props) {
  return props.open ? <ReasonForm {...props} /> : null;
}

function ReasonForm({ title, description, submitLabel, fieldLabel = 'Reason', doneMessage, onClose, run }: Props) {
  const { control, handleSubmit } = useForm<Values>({ resolver: yupResolver(schema), defaultValues: { reason: '' } });
  const action = useSubmit((values: Values) => run(values.reason.trim()), { done: doneMessage, onDone: onClose });
  return (
    <FormDialog
      open
      onClose={onClose}
      title={title}
      description={description}
      descriptionTone="instruction"
      submitLabel={submitLabel}
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormTextField control={control} name="reason" label={fieldLabel} required multiline />
    </FormDialog>
  );
}
