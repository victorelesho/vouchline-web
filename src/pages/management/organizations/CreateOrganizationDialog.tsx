import { Alert, Box, Button, Typography } from '@mui/material';
import { useState } from 'react';
import { object, string, type InferType } from 'yup';
import { FormSelectField, FormTextField, requiredText, useForm, yupResolver } from '../../../components/forms';
import { describeError } from '../../../components/http';
import { ResponsiveDialog } from '../../../components/layout/ResponsiveDialog';
import { useMutation } from '../../../components/query';
import { notify } from '../../../components/toast';
import { ExternalDomain } from '../../../entities/organization/organization.interface';
import { organizationService } from '../../../entities/organization/organization.service';
import { EMPTY_PERSON, PersonFields, personShape, toPersonDetails } from '../shared/person-fields';

const schema = object({
  name: requiredText('Enter the organization name.', 150),
  domain: string().required('Choose a type.'),
  ...personShape,
});
type Values = InferType<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

/** R3, R43: an organization is created with its owner, who is invited by email to set a password. */
export function CreateOrganizationDialog({ open, onClose, onCreated }: Props) {
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, reset } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { name: '', domain: '', ...EMPTY_PERSON },
  });

  const close = () => {
    reset();
    setError(null);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (values: Values) =>
      organizationService.create({
        name: values.name.trim(),
        domain: values.domain as ExternalDomain,
        owner: toPersonDetails(values),
      }),
    onSuccess: (result) => {
      if (result.invitationEmailSent) notify.success('Organization created and its owner invited.');
      else notify.error('Organization created, but the invitation email could not be sent. Use Resend in a moment.');
      onCreated();
      close();
    },
    onError: (failure) =>
      setError(
        describeError(failure, {
          ORGANIZATION_NAME_TAKEN: 'An organization with that name already exists.',
          EMAIL_ALREADY_REGISTERED: 'That owner email already has an account.',
        }),
      ),
  });

  return (
    <ResponsiveDialog open={open} onClose={close} title="Create organization" description="Its owner gets an email to set a password and then manages their own people.">
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit((values) => {
          setError(null);
          mutation.mutate(values);
        })}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <FormTextField control={control} name="name" label="Organization name" required autoComplete="off" />
        <FormSelectField
          control={control}
          name="domain"
          label="Type"
          required
          help="Investors see the transactions they hold. Investees see their own transactions."
          options={[
            { value: '', label: 'Choose a type' },
            { value: ExternalDomain.Investor, label: 'Investor' },
            { value: ExternalDomain.Investee, label: 'Investee' },
          ]}
        />
        <Typography variant="h3" component="h3" sx={{ mt: 1 }}>
          Owner
        </Typography>
        <PersonFields control={control} />
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Creating…' : 'Create and invite'}
          </Button>
        </Box>
      </Box>
    </ResponsiveDialog>
  );
}
