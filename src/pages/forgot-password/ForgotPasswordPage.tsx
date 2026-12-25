import { Alert, Box, Button, Link } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { object, type InferType } from 'yup';
import { FormTextField, emailSchema, useForm, yupResolver } from '../../components/forms';
import { describeError } from '../../components/http';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useMutation } from '../../components/query';
import { sessionService } from '../../entities/session/session.service';
import type { ResetPasswordState } from '../reset-password/ResetPasswordPage';

const schema = object({ email: emailSchema });
type Values = InferType<typeof schema>;

/** R44: the answer is the same whether or not the account exists, so this page never says which. */
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<Values>({ resolver: yupResolver(schema), defaultValues: { email: '' } });

  const mutation = useMutation({
    mutationFn: (email: string) => sessionService.requestResetCode(email),
    onSuccess: (_result, email) => {
      const state: ResetPasswordState = { email };
      void navigate('/reset-password', { state });
    },
    onError: (failure) => setError(describeError(failure)),
  });

  return (
    <AuthLayout title="Forgot your password?" subtitle="Enter your email. If an account exists, we send an 8-digit code that works for 15 minutes.">
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit((values) => {
          setError(null);
          mutation.mutate(values.email.trim());
        })}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <FormTextField control={control} name="email" label="Email" kind="email" required autoComplete="username" placeholder="name@company.com" autoFocus />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={mutation.isPending}>
          {mutation.isPending ? 'Sending…' : 'Send code'}
        </Button>
        <Link component={RouterLink} to="/sign-in" underline="hover" sx={{ textAlign: 'center' }}>
          Back to sign in
        </Link>
      </Box>
    </AuthLayout>
  );
}
