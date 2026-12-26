import { object, string, type InferType } from 'yup';
import { FormDateField, FormSelectField, FormTextField, requiredText, useForm, yupResolver } from '../../../components/forms';
import { FormDialog } from '../../../components/layout/FormDialog';
import { canonicalDecimal, FormAmountField, positiveNumberSchema, useMoney } from '../../../components/money';
import { MilestoneKind, type Instalment, type Milestone, type MonitoringDate } from '../../../entities/schedule/schedule.interface';
import type { Position } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { useSubmit } from './use-submit';

const KIND_OPTIONS = [
  { value: MilestoneKind.Procurement, label: 'Procurement' },
  { value: MilestoneKind.Sale, label: 'Sale' },
  { value: MilestoneKind.Other, label: 'Other' },
];

const milestoneSchema = object({
  name: requiredText('Name the milestone.', 200),
  kind: string().required('Choose a kind.'),
  dueDate: string().required('Choose the due date.'),
});
type MilestoneValues = InferType<typeof milestoneSchema>;

interface MilestoneProps {
  transactionId: string;
  /** `true` opens an empty form to add one; a milestone opens it to edit; `null` is closed. */
  target: Milestone | true | null;
  onClose: () => void;
}

/** A dated step in the plan. A transaction has at most one procurement and one sale milestone. */
export function MilestoneDialog(props: MilestoneProps) {
  return props.target ? <MilestoneForm {...props} target={props.target} /> : null;
}

function MilestoneForm({ transactionId, target, onClose }: MilestoneProps & { target: Milestone | true }) {
  const milestone = target === true ? null : target;
  const { control, handleSubmit } = useForm<MilestoneValues>({
    resolver: yupResolver(milestoneSchema),
    defaultValues: { name: milestone?.name ?? '', kind: milestone?.kind ?? '', dueDate: milestone?.dueDate ?? '' },
  });
  const action = useSubmit(
    (values: MilestoneValues) =>
      milestone
        ? transactionService.updateMilestone(transactionId, milestone._id, { version: milestone.version, name: values.name.trim(), dueDate: values.dueDate })
        : transactionService.addMilestone(transactionId, { name: values.name.trim(), kind: values.kind as MilestoneKind, dueDate: values.dueDate }),
    { done: milestone ? 'Milestone saved.' : 'Milestone added.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={milestone ? 'Edit milestone' : 'Add milestone'}
      description="Whether it is met comes from a published report, never from here."
      submitLabel={milestone ? 'Save' : 'Add milestone'}
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormTextField control={control} name="name" label="Name" required />
      {milestone ? null : <FormSelectField control={control} name="kind" label="Kind" required options={KIND_OPTIONS} />}
      <FormDateField control={control} name="dueDate" label="Due date" required />
    </FormDialog>
  );
}

const dateSchema = object({ scheduledDate: string().required('Choose the date.') });
type DateValues = InferType<typeof dateSchema>;

interface DateProps {
  transactionId: string;
  target: MonitoringDate | true | null;
  onClose: () => void;
}

/** A planned monitoring visit. Explicit dates only; there is no recurrence. */
export function MonitoringDateDialog(props: DateProps) {
  return props.target ? <MonitoringDateForm {...props} target={props.target} /> : null;
}

function MonitoringDateForm({ transactionId, target, onClose }: DateProps & { target: MonitoringDate | true }) {
  const visit = target === true ? null : target;
  const { control, handleSubmit } = useForm<DateValues>({ resolver: yupResolver(dateSchema), defaultValues: { scheduledDate: visit?.scheduledDate ?? '' } });
  const action = useSubmit(
    (values: DateValues) =>
      visit
        ? transactionService.updateMonitoringDate(transactionId, visit._id, { version: visit.version, scheduledDate: values.scheduledDate })
        : transactionService.addMonitoringDate(transactionId, values.scheduledDate),
    { done: visit ? 'Visit moved.' : 'Visit scheduled.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={visit ? 'Move monitoring visit' : 'Schedule monitoring visit'}
      submitLabel={visit ? 'Save' : 'Schedule visit'}
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormDateField control={control} name="scheduledDate" label="Visit date" required />
    </FormDialog>
  );
}

const instalmentSchema = object({
  dueDate: string().required('Choose the due date.'),
  amountInput: positiveNumberSchema('Enter the amount due.'),
});
type InstalmentValues = InferType<typeof instalmentSchema>;

interface InstalmentProps {
  position: Position | null;
  /** An instalment opens the form to edit it; leave out to add one. */
  instalment?: Instalment;
  onClose: () => void;
}

/** R23: an amount one position is due back on a date. Together they never exceed the position's capital. */
export function InstalmentDialog({ position, instalment, onClose }: InstalmentProps) {
  return position ? <InstalmentForm position={position} instalment={instalment} onClose={onClose} /> : null;
}

function InstalmentForm({ position, instalment, onClose }: { position: Position; instalment?: Instalment; onClose: () => void }) {
  const { toInput, format } = useMoney();
  const { control, handleSubmit } = useForm<InstalmentValues>({
    resolver: yupResolver(instalmentSchema),
    defaultValues: { dueDate: instalment?.dueDate ?? '', amountInput: instalment ? toInput(instalment.amount) : '' },
  });
  const action = useSubmit(
    (values: InstalmentValues) =>
      instalment
        ? transactionService.updateInstalment(position._transactionId, position._id, instalment._id, {
            version: instalment.version,
            dueDate: values.dueDate,
            amountInput: canonicalDecimal(values.amountInput),
          })
        : transactionService.addInstalment(position._transactionId, position._id, { dueDate: values.dueDate, amountInput: canonicalDecimal(values.amountInput) }),
    { done: instalment ? 'Instalment saved.' : 'Instalment added.', onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={`${instalment ? 'Edit' : 'Add'} instalment for ${position.investorName}`}
      description={`Instalments cannot add up to more than the capital of ${format(position.capital)}.`}
      submitLabel={instalment ? 'Save' : 'Add instalment'}
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormDateField control={control} name="dueDate" label="Due date" required />
      <FormAmountField control={control} name="amountInput" label="Amount due" required />
    </FormDialog>
  );
}
