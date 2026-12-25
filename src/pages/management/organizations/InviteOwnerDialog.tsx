import { Alert, Box, Button } from '@mui/material';
import { useState } from 'react';
import { object, type InferType } from 'yup';
import { useForm, yupResolver } from '../../../components/forms';
import { describeError } from '../../../components/http';
import { ResponsiveDialog } from '../../../components/layout/ResponsiveDialog';
import { useMutation } from '../../../components/query';
import { notify } from '../../../components/toast';
import type { Organization } from '../../../entities/organization/organization.interface';
import { organizationService } from '../../../entities/organization/organization.service';
import { EMPTY_PERSON, PersonFields, personShape, toPersonDetails } from '../shared/person-fields';

const schema = object({ ...personShape });
type Values = InferType<typeof schema>;

interface Props {
  organization: Organization | null;
  onClose: () => void;
  onInvited: () => void;
}

/** For an organization whose owner invitation was cancelled: invite a new owner. */
export function InviteOwnerDialog({ organization, onClose, onInvited }: Props) {
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, reset } = useForm<Values>({ resolver: yupResolver(schema), defaultValues: EMPTY_PERSON });

  const close = () => {
    reset();
    setError(null);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (values: Values) => organizationService.inviteOwner(organization!._id, toPersonDetails(values)),
    onSuccess: () => {
      notify.success('Owner invited.');
      onInvited();
      close();
    },
    onError: (failure) => setError(describeError(failure, { EMAIL_ALREADY_REGISTERED: 'That email already has an account.' })),
  });

  return (
    <ResponsiveDialog open={Boolean(organization)} onClose={close} title="Invite an owner" description={organization?.name}>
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
        <PersonFields control={control} />
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Sending…' : 'Send invitation'}
          </Button>
        </Box>
      </Box>
    </ResponsiveDialog>
  );
}
