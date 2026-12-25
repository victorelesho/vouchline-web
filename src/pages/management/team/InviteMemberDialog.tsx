import { Alert, Box, Button } from '@mui/material';
import { useState } from 'react';
import { object, string, type InferType } from 'yup';
import { FormSelectField, useForm, yupResolver } from '../../../components/forms';
import { describeError } from '../../../components/http';
import { ResponsiveDialog } from '../../../components/layout/ResponsiveDialog';
import { useMutation, useQuery } from '../../../components/query';
import { notify } from '../../../components/toast';
import { RoleCode } from '../../../entities/team/role-code.enum';
import { teamService } from '../../../entities/team/team.service';
import { EMPTY_PERSON, PersonFields, personShape, toPersonDetails } from '../shared/person-fields';

const schema = object({
  ...personShape,
  roleCode: string().required('Choose a role.'),
});
type Values = InferType<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  onInvited: () => void;
}

export function InviteMemberDialog({ open, onClose, onInvited }: Props) {
  const [error, setError] = useState<string | null>(null);
  const roles = useQuery({ queryKey: ['team', 'roles'], queryFn: teamService.roles, enabled: open });
  const { control, handleSubmit, reset } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { ...EMPTY_PERSON, roleCode: '' },
  });

  const close = () => {
    reset();
    setError(null);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (values: Values) => teamService.invite({ ...toPersonDetails(values), roleCode: values.roleCode as RoleCode }),
    onSuccess: (result) => {
      if (result.invitationEmailSent) notify.success('Invitation sent.');
      else notify.error('Saved, but the email could not be sent. Use Resend in a moment.');
      onInvited();
      close();
    },
    onError: (failure) => setError(describeError(failure, { EMAIL_ALREADY_REGISTERED: 'That email already has an account.' })),
  });

  return (
    <ResponsiveDialog open={open} onClose={close} title="Invite team member" description="They get an email to set their own password. The invitation lasts 72 hours.">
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
        <FormSelectField
          control={control}
          name="roleCode"
          label="Role"
          required
          options={[{ value: '', label: 'Choose a role' }, ...(roles.data ?? []).map((role) => ({ value: role.code, label: role.name }))]}
        />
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
