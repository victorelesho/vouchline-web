import { Alert, Box, Button, Card, Typography } from '@mui/material';
import { useState } from 'react';
import { object, ref, string, type InferType } from 'yup';
import { useSession } from '../../components/auth/SessionProvider';
import { FormTextField, PASSWORD_HELP, newPasswordSchema, useForm, yupResolver } from '../../components/forms';
import { describeError } from '../../components/http';
import { PageHeader } from '../../components/layout/PageHeader';
import { useMutation } from '../../components/query';
import { notify } from '../../components/toast';
import { AuthErrorCode } from '../../entities/session/auth-error-code.enum';
import { sessionService } from '../../entities/session/session.service';

const schema = object({
  currentPassword: string().required('Enter your current password.'),
  newPassword: newPasswordSchema,
  confirmPassword: string().required('Type the new password again.').oneOf([ref('newPassword')], 'The passwords do not match.'),
});
type Values = InferType<typeof schema>;

/** R46, R47: the current password and a new one. Your other devices are signed out; this one stays. */
export function ChangePasswordPage() {
  const { session, replaceSession } = useSession();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, reset } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const mutation = useMutation({
    mutationFn: sessionService.changePassword,
    onSuccess: (fresh) => {
      replaceSession(fresh);
      reset();
      notify.success('Password changed. We have emailed you a confirmation.');
    },
    onError: (failure) =>
      setError(
        describeError(failure, {
          [AuthErrorCode.InvalidCurrentPassword]: 'The current password is not correct.',
          [AuthErrorCode.PasswordChangeConflict]: 'Your password was changed at the same moment. Please try again.',
        }),
      ),
  });

  return (
    <>
      <PageHeader title="Account" description={session ? `Signed in as ${session.firstName} ${session.lastName} · ${session.email}` : undefined} />
      <Card sx={{ p: { xs: 2.5, sm: 3 }, maxWidth: 520 }}>
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit((values) => {
            setError(null);
            mutation.mutate({ currentPassword: values.currentPassword, newPassword: values.newPassword });
          })}
          sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <Box>
            <Typography variant="h2" component="h2">
              Change password
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Changing your password signs you out on your other devices.
            </Typography>
          </Box>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <FormTextField control={control} name="currentPassword" label="Current password" kind="password" required autoComplete="current-password" />
          <FormTextField control={control} name="newPassword" label="New password" kind="password" required autoComplete="new-password" help={PASSWORD_HELP} />
          <FormTextField control={control} name="confirmPassword" label="Confirm new password" kind="password" required autoComplete="new-password" />
          <Box>
            <Button type="submit" variant="contained" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Change password'}
            </Button>
          </Box>
        </Box>
      </Card>
    </>
  );
}
