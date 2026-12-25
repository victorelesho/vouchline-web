import { Alert, Box, Button, Link } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { object, string, type InferType } from 'yup';
import { PORTAL_PATH } from '../../components/auth/portal-paths';
import { useSession } from '../../components/auth/SessionProvider';
import { FormTextField, emailSchema, useForm, yupResolver } from '../../components/forms';
import { describeError } from '../../components/http';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useMutation } from '../../components/query';
import { AuthErrorCode } from '../../entities/session/auth-error-code.enum';
import { LOST_SESSION_MESSAGE } from './lost-session-message';

const schema = object({
  email: emailSchema,
  password: string().required('Enter your password.'),
});
type Values = InferType<typeof schema>;

/** What pages that send people here can ask us to say (carried in router state, never in the address). */
export interface SignInNotice {
  notice?: 'invitation-accepted' | 'password-reset';
}

const NOTICE_TEXT: Record<NonNullable<SignInNotice['notice']>, string> = {
  'invitation-accepted': 'Your account is active. Sign in to continue.',
  'password-reset': 'Your password was updated and you were signed out everywhere. Sign in with the new one.',
};

export function SignInPage() {
  const { signIn, lostCode, clearLostCode } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const notice = (location.state as SignInNotice | null)?.notice;
  const lostMessage = lostCode ? LOST_SESSION_MESSAGE[lostCode] : undefined;

  const { control, handleSubmit } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  // The message about a lost session is read once, then forgotten.
  useEffect(() => () => clearLostCode(), [clearLostCode]);

  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: (session) => void navigate(PORTAL_PATH[session.organization.domain], { replace: true }),
    onError: (failure) =>
      setError(describeError(failure, { [AuthErrorCode.InvalidCredentials]: 'The email or password is not correct.' })),
  });

  return (
    <AuthLayout title="Sign in" subtitle="Welcome back. Use your Vouchline account to continue.">
      {lostMessage ? <Alert severity="warning">{lostMessage}</Alert> : null}
      {notice ? <Alert severity="success">{NOTICE_TEXT[notice]}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit((values) => {
          setError(null);
          mutation.mutate({ email: values.email.trim(), password: values.password });
        })}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <FormTextField control={control} name="email" label="Email" kind="email" required autoComplete="username" placeholder="name@company.com" autoFocus />
        <FormTextField control={control} name="password" label="Password" kind="password" required autoComplete="current-password" />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Link component={RouterLink} to="/forgot-password" underline="hover" sx={{ fontSize: '0.875rem' }}>
            Forgot password?
          </Link>
        </Box>
        <Button type="submit" variant="contained" size="large" fullWidth disabled={mutation.isPending}>
          {mutation.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </Box>
    </AuthLayout>
  );
}
