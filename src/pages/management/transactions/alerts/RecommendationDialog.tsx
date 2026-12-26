import { object, string, type InferType } from 'yup';
import { FormDateField, FormTextField, requiredText, useForm, yupResolver } from '../../../../components/forms';
import { FormDialog } from '../../../../components/layout/FormDialog';
import type { Recommendation } from '../../../../entities/alert/alert.interface';
import { alertService } from '../../../../entities/alert/alert.service';
import { useSubmit } from '../use-submit';

const schema = object({
  text: requiredText('Say what is being asked for.', 2000),
  dueDate: string().default(''),
});
type Values = InferType<typeof schema>;

interface Props {
  /** `true` writes a new one, a recommendation edits it, `null` keeps the dialog closed. */
  target: Recommendation | true | null;
  transactionId: string;
  onClose: () => void;
}

export function RecommendationDialog(props: Props) {
  return props.target ? <Form {...props} target={props.target} /> : null;
}

function Form({ target, transactionId, onClose }: Props & { target: Recommendation | true }) {
  const existing = target === true ? null : target;
  const { control, handleSubmit } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { text: existing?.text ?? '', dueDate: existing?.dueDate ?? '' },
  });
  const action = useSubmit(
    (values: Values) =>
      existing
        ? alertService.updateRecommendation(transactionId, existing._id, { version: existing.version, text: values.text.trim(), dueDate: values.dueDate || null })
        : alertService.createRecommendation(transactionId, { text: values.text.trim(), ...(values.dueDate ? { dueDate: values.dueDate } : {}) }),
    { done: existing ? 'Recommendation saved.' : 'Recommendation added.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={existing ? 'Edit recommendation' : 'New recommendation'}
      description="The investee and every investor in this transaction can read this, and the due date is optional. Do not name or give the size of any investor's position."
      descriptionTone="instruction"
      submitLabel="Save"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormTextField control={control} name="text" label="What is being asked for" required multiline />
      <FormDateField control={control} name="dueDate" label="Due date" />
    </FormDialog>
  );
}
