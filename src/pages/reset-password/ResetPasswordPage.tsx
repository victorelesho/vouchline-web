import { Alert, Box, Button, Link } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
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
  code: string().trim().required('Enter the code from your email.'),
  newPassword: newPasswordSchema,
  confirmPassword: string().required('Type the password again.').oneOf([ref('newPassword')], 'The passwords do not match.'),
});
type Values = InferType<typeof schema>;

/** Passed by the "forgot password" page so the email need not be typed twice. */
export interface ResetPasswordState {
  email?: string;
}

/**
 * Reached from the emailed link (email and code after the `#`) or from the "forgot
 * password" page. R44, R45: the code works once, for 15 minutes, with 5 attempts.
 */
export function ResetPasswordPage() {
  const link = useLinkParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const fromForgot = (location.state as ResetPasswordState | null)?.email ?? '';
  const email = link.email || fromForgot;

  const { control, handleSubmit } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { email, code: link.code, newPassword: '', confirmPassword: '' },
  });

  const mutation = useMutation({
    mutationFn: sessionService.resetPassword,
    onSuccess: () => {
      const state: SignInNotice = { notice: 'password-reset' };
      void navigate('/sign-in', { replace: true, state });
    },
    onError: (failure) =>
      setError(
        describeError(failure, {
          [AuthErrorCode.InvalidOrExpiredCode]: 'That code is not valid or has expired. Ask for a new one.',
        }),
      ),
  });

  return (
    <AuthLayout title="Set a new password">
      <Alert severity="info">
        If an account exists for that email, a code is on its way. It works once and expires in 15 minutes.
      </Alert>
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
        {link.code ? null : (
          <FormTextField control={control} name="code" label="8-digit code" required inputMode="numeric" placeholder="12345678" help="You have 5 attempts. A new code cancels the earlier one." autoFocus />
        )}
        <FormTextField control={control} name="newPassword" label="New password" kind="password" required autoComplete="new-password" help={PASSWORD_HELP} />
        <FormTextField control={control} name="confirmPassword" label="Confirm new password" kind="password" required autoComplete="new-password" />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Set new password'}
        </Button>
        <Link component={RouterLink} to="/forgot-password" underline="hover" sx={{ textAlign: 'center' }}>
          Send a new code
        </Link>
      </Box>
    </AuthLayout>
  );
}
