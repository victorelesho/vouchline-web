import { Alert, Box, Button, Link, Typography } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { object, ref, string, type InferType } from 'yup';
import { useLinkParams } from '../../components/auth/useLinkParams';
import { FormTextField, PASSWORD_HELP, emailSchema, newPasswordSchema, useForm, yupResolver } from '../../components/forms';
import { describeError } from '../../components/http';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useMutation } from '../../components/query';
import { AuthErrorCode } from '../../entities/session/auth-error-code.enum';
import { sessionService } from '../../entities/session/session.service';
import type { SignInNotice } from '../sign-in/SignInPage';

const schema = object({
  email: emailSchema,
  code: string().trim().required('Enter the invitation code from your email.'),
  newPassword: newPasswordSchema,
  confirmPassword: string().required('Type the password again.').oneOf([ref('newPassword')], 'The passwords do not match.'),
});
type Values = InferType<typeof schema>;

/**
 * Where an invited person sets their own password (R43, R52). The email link carries the
 * email and the code after the `#`, so they arrive filled in. If the link was cut short,
 * the two fields appear so the person can type them from the email.
 */
export function AcceptInvitationPage() {
  const link = useLinkParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { email: link.email, code: link.code, newPassword: '', confirmPassword: '' },
  });

  const mutation = useMutation({
    mutationFn: sessionService.acceptInvitation,
    onSuccess: () => {
      const state: SignInNotice = { notice: 'invitation-accepted' };
      void navigate('/sign-in', { replace: true, state });
    },
    onError: (failure) =>
      setError(
        describeError(failure, {
          [AuthErrorCode.InvalidOrExpiredCode]:
            'This invitation link is not valid any more. It may have expired or been replaced. Ask Vouchline to send it again.',
        }),
      ),
  });

  const complete = Boolean(link.email && link.code);

  return (
    <AuthLayout title="Welcome to Vouchline" subtitle="Choose a password to activate your account.">
      {complete ? (
        <Alert severity="info">Your email and invitation code were filled in from the link, so you do not type them.</Alert>
      ) : (
        <Alert severity="warning">This link is incomplete. Type your email and the invitation code from the email.</Alert>
      )}
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit((values) => {
          setError(null);
          mutation.mutate({ email: values.email.trim(), code: values.code.trim(), password: values.newPassword });
        })}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <FormTextField control={control} name="email" label="Email" kind="email" required readOnly={Boolean(link.email)} autoComplete="username" />
        {link.code ? null : <FormTextField control={control} name="code" label="Invitation code" required placeholder="ABCDE-12345" autoFocus />}
        <FormTextField control={control} name="newPassword" label="New password" kind="password" required autoComplete="new-password" help={`${PASSWORD_HELP} Only you will know it; Vouchline never sees or sets it.`} />
        <FormTextField control={control} name="confirmPassword" label="Confirm password" kind="password" required autoComplete="new-password" />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Set password and continue'}
        </Button>
      </Box>
      <Typography variant="body2" color="text.secondary">
        Link expired or code used up? Ask Vouchline to send your invitation again. Invitations last 72 hours.{' '}
        <Link component={RouterLink} to="/sign-in" underline="hover">
          Already set up? Sign in
        </Link>
      </Typography>
    </AuthLayout>
  );
}
