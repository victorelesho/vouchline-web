import { Alert, Box, Button } from '@mui/material';
import { useEffect, useState } from 'react';
import { object, string, type InferType } from 'yup';
import { FormSelectField, useForm, yupResolver } from '../../../components/forms';
import { describeError } from '../../../components/http';
import { ResponsiveDialog } from '../../../components/layout/ResponsiveDialog';
import { useMutation, useQuery } from '../../../components/query';
import { notify } from '../../../components/toast';
import type { Member } from '../../../entities/team/member.interface';
import { personName } from '../../../entities/team/person-name';
import { RoleCode } from '../../../entities/team/role-code.enum';
import { teamService } from '../../../entities/team/team.service';

const schema = object({ roleCode: string().required('Choose a role.') });
type Values = InferType<typeof schema>;

interface Props {
  member: Member | null;
  onClose: () => void;
  onChanged: () => void;
}

/** R50: a role change takes effect on the person's next permission refresh, within a few minutes. */
export function ChangeRoleDialog({ member, onClose, onChanged }: Props) {
  const [error, setError] = useState<string | null>(null);
  const roles = useQuery({ queryKey: ['team', 'roles'], queryFn: teamService.roles, enabled: Boolean(member) });
  const { control, handleSubmit, reset } = useForm<Values>({ resolver: yupResolver(schema), defaultValues: { roleCode: '' } });

  useEffect(() => {
    reset({ roleCode: member?.roleCode ?? '' });
  }, [member, reset]);

  const close = () => {
    setError(null);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (values: Values) => teamService.changeRole(member!._id, values.roleCode as RoleCode),
    onSuccess: () => {
      notify.success('Role changed.');
      onChanged();
      onClose();
    },
    onError: (failure) => setError(describeError(failure)),
  });

  return (
    <ResponsiveDialog open={Boolean(member)} onClose={close} title="Change role" description={member ? `${personName(member)} · ${member.email}` : undefined}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box component="form" noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <FormSelectField control={control} name="roleCode" label="Role" required options={(roles.data ?? []).map((role) => ({ value: role.code, label: role.name }))} />
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Save role'}
          </Button>
        </Box>
      </Box>
    </ResponsiveDialog>
  );
}
