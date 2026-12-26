import AddIcon from '@mui/icons-material/Add';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { Alert, Box, Button, Card, IconButton, Tooltip, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { useFieldArray } from 'react-hook-form';
import { array, boolean, object, string, type InferType } from 'yup';
import {
  FormCheckboxField,
  FormChecklistField,
  FormDateField,
  FormSelectField,
  FormTextField,
  requiredText,
  useForm,
  yupResolver,
} from '../../../../components/forms';
import { formatCalendarDate } from '../../../../components/date-time';
import { FormDialog } from '../../../../components/layout/FormDialog';
import { canonicalDecimal, FormVolumeField, volumeToTonnesInput } from '../../../../components/money';
import { useMutation, useQueryClient } from '../../../../components/query';
import { formatFileSize } from '../../../../components/report/file-size';
import { notify } from '../../../../components/toast';
import { describeChangeError } from '../../../../components/transaction/errors';
import { VolumeInputUnit } from '../../../../entities/money/money.interface';
import {
  FINDING_BASIS_LABEL,
  FindingBasis,
  type Evidence,
  type FindingInput,
  type ReportVersion,
} from '../../../../entities/report/report.interface';
import { reportService } from '../../../../entities/report/report.service';
import type { TransactionDetail } from '../../../../entities/transaction/transaction.interface';
import { MANAGEMENT_KEY, useSubmit } from '../use-submit';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPTED = 'application/pdf,image/jpeg,image/png';
const BASIS_OPTIONS = Object.values(FindingBasis).map((basis) => ({ value: basis, label: FINDING_BASIS_LABEL[basis] }));

const schema = object({
  visitDate: string().required('Choose the day of the visit.'),
  monitoringDateId: string().default(''),
  summary: string().trim().max(4000, 'Use at most 4,000 characters.').default(''),
  findings: array(
    object({
      statement: requiredText('Write what was found.', 2000),
      basis: string().required('Choose what this rests on.'),
      volumeInput: string().default(''),
      volumeUnit: string().required(),
      procurementComplete: boolean().default(false),
      milestoneIds: array(string().required()).default([]),
      evidenceIds: array(string().required()).default([]),
    }),
  ).default([]),
});
type Values = InferType<typeof schema>;

interface Props {
  /** The draft being edited; `null` keeps the editor closed. */
  report: ReportVersion | null;
  transaction: TransactionDetail;
  onClose: () => void;
  onOpenEvidence: (evidence: Evidence) => void;
}

/** Edits a draft: visit, summary, findings with their basis, and the evidence that supports them (R9 to R11). */
export function ReportEditorDialog(props: Props) {
  return props.report ? <EditorForm {...props} report={props.report} /> : null;
}

function EditorForm({ report, transaction, onClose, onOpenEvidence }: Props & { report: ReportVersion }) {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { control, handleSubmit, setValue, getValues, watch } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: {
      visitDate: report.visitDate,
      monitoringDateId: report._monitoringDateId ?? '',
      summary: report.summary,
      findings: report.findings.map((finding) => ({
        statement: finding.statement,
        basis: finding.basis,
        volumeInput: finding.volume ? volumeToTonnesInput(finding.volume) : '',
        volumeUnit: VolumeInputUnit.Tonne,
        procurementComplete: finding.procurementComplete,
        milestoneIds: finding.milestoneIds,
        evidenceIds: finding.evidenceIds,
      })),
    },
  });
  const findings = useFieldArray({ control, name: 'findings' });
  const watched = watch('findings');

  const refresh = () => queryClient.invalidateQueries({ queryKey: [MANAGEMENT_KEY] });
  const upload = useMutation({
    mutationFn: (file: File) => reportService.uploadEvidence(transaction._id, report._id, file),
    onSuccess: () => {
      notify.success('File added.');
      setUploadError(null);
      void refresh();
    },
    onError: (failure) => setUploadError(describeChangeError(failure)),
  });
  const remove = useMutation({
    mutationFn: (evidence: Evidence) => reportService.archiveEvidence(transaction._id, evidence._id),
    onSuccess: (_result, evidence) => {
      // The server has taken it out of the saved findings; take it out of what is typed here too.
      getValues('findings').forEach((finding, index) => {
        setValue(`findings.${index}.evidenceIds`, finding.evidenceIds.filter((id) => id !== evidence._id));
      });
      notify.success('File removed from the report.');
      void refresh();
    },
    onError: (failure) => notify.error(describeChangeError(failure)),
  });

  const action = useSubmit(
    (values: Values) => {
      const findingInputs: FindingInput[] = values.findings.map((finding) => {
        const stated = finding.basis === FindingBasis.Stated;
        const volume = canonicalDecimal(finding.volumeInput);
        return {
          statement: finding.statement.trim(),
          basis: finding.basis as FindingBasis,
          ...(volume ? { volumeInput: volume, volumeUnit: finding.volumeUnit as VolumeInputUnit } : {}),
          procurementComplete: stated ? false : finding.procurementComplete,
          milestoneIds: stated ? [] : finding.milestoneIds,
          evidenceIds: finding.evidenceIds,
        };
      });
      return reportService.update(transaction._id, report._id, {
        version: report.version,
        visitDate: values.visitDate,
        monitoringDateId: values.monitoringDateId || null,
        summary: values.summary,
        findings: findingInputs,
      });
    },
    { done: 'Report saved.', onDone: onClose },
  );

  const choose = (files: FileList | null) => {
    const file = files?.[0];
    if (fileInput.current) fileInput.current.value = '';
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('That file is larger than 10 MB.');
      return;
    }
    setUploadError(null);
    upload.mutate(file);
  };

  const evidenceOptions = report.evidence.filter((evidence) => !evidence.archived).map((evidence) => ({ value: evidence._id, label: `${evidence.fileName} (${formatFileSize(evidence.sizeBytes)})` }));
  const milestoneOptions = transaction.milestones.map((milestone) => ({ value: milestone._id, label: `${milestone.name} · due ${formatCalendarDate(milestone.dueDate)}` }));
  const visitOptions = transaction.monitoringDates.filter((date) => !date.done || date._id === report._monitoringDateId);

  return (
    <FormDialog
      open
      onClose={onClose}
      size="md"
      title={`Report for the visit on ${formatCalendarDate(report.visitDate)}`}
      description={`Version ${report.versionNumber}. A finding that gives a volume, says procurement is complete or marks a milestone met needs evidence, and cannot rest on the investee's word alone.`}
      submitLabel="Save report"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormDateField control={control} name="visitDate" label="Visit date" required />
      <FormSelectField
        control={control}
        name="monitoringDateId"
        label="Scheduled visit"
        options={[{ value: '', label: 'Not linked to a scheduled visit' }, ...visitOptions.map((date) => ({ value: date._id, label: `Scheduled for ${formatCalendarDate(date.scheduledDate)}` }))]}
      />
      <FormTextField control={control} name="summary" label="Summary" multiline />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="h3" component="h3">
            Evidence files
          </Typography>
          <Button size="small" startIcon={<UploadFileOutlinedIcon />} disabled={upload.isPending} onClick={() => fileInput.current?.click()}>
            {upload.isPending ? 'Uploading…' : 'Add a file'}
          </Button>
          <input ref={fileInput} type="file" accept={ACCEPTED} hidden aria-label="Add an evidence file" onChange={(event) => choose(event.target.files)} />
        </Box>
        <Typography variant="body2" color="text.secondary">
          PDF, JPEG or PNG, up to 10 MB each. Photos are shrunk to about 250 KB.
        </Typography>
        {uploadError ? <Alert severity="error">{uploadError}</Alert> : null}
        {evidenceOptions.length === 0 ? (
          <Typography color="text.secondary">No files yet.</Typography>
        ) : (
          report.evidence
            .filter((evidence) => !evidence.archived)
            .map((evidence) => (
              <Box key={evidence._id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Button size="small" startIcon={<AttachFileOutlinedIcon />} onClick={() => onOpenEvidence(evidence)} sx={{ justifyContent: 'flex-start', textAlign: 'left' }}>
                  {evidence.fileName} ({formatFileSize(evidence.sizeBytes)})
                </Button>
                <Tooltip title="Remove from the report">
                  <IconButton aria-label={`Remove ${evidence.fileName}`} disabled={remove.isPending} onClick={() => remove.mutate(evidence)}>
                    <DeleteOutlineOutlinedIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            ))
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h3" component="h3">
            Findings
          </Typography>
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={() => findings.append({ statement: '', basis: FindingBasis.Observed, volumeInput: '', volumeUnit: VolumeInputUnit.Tonne, procurementComplete: false, milestoneIds: [], evidenceIds: [] })}
          >
            Add a finding
          </Button>
        </Box>
        {findings.fields.length === 0 ? <Typography color="text.secondary">No findings yet. A report needs at least one before it can be verified.</Typography> : null}
        {findings.fields.map((field, index) => {
          const stated = watched?.[index]?.basis === FindingBasis.Stated;
          return (
            <Card key={field.id} variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <FormTextField control={control} name={`findings.${index}.statement`} label="What was found" required multiline />
              <FormSelectField
                control={control}
                name={`findings.${index}.basis`}
                label="Based on"
                required
                options={BASIS_OPTIONS}
                help="A stated finding is shown as unconfirmed and never changes a verified figure."
                onChange={(next) => {
                  if (next === FindingBasis.Stated) {
                    setValue(`findings.${index}.procurementComplete`, false);
                    setValue(`findings.${index}.milestoneIds`, []);
                  }
                }}
              />
              <FormVolumeField control={control} quantityName={`findings.${index}.volumeInput`} unitName={`findings.${index}.volumeUnit`} label="Volume this finding gives" />
              <FormCheckboxField control={control} name={`findings.${index}.procurementComplete`} label="This says procurement is complete" disabled={stated} />
              <FormChecklistField
                control={control}
                name={`findings.${index}.milestoneIds`}
                label="Milestones this marks met"
                options={milestoneOptions}
                emptyText="This transaction has no milestones."
                disabled={stated}
              />
              <FormChecklistField
                control={control}
                name={`findings.${index}.evidenceIds`}
                label="Evidence for this finding"
                options={evidenceOptions}
                emptyText="Add a file above, then choose it here."
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button size="small" color="error" startIcon={<DeleteOutlineOutlinedIcon color="inherit" />} onClick={() => findings.remove(index)}>
                  Remove finding
                </Button>
              </Box>
            </Card>
          );
        })}
      </Box>
    </FormDialog>
  );
}
