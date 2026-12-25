import { string } from 'yup';

/** R49: passwords are at least 12 characters. The backend allows up to 128. */
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;
export const PASSWORD_HELP = `At least ${MIN_PASSWORD_LENGTH} characters. Pick something only you know.`;

export const emailSchema = string()
  .trim()
  .required('Enter your email address.')
  .max(254, 'That email address is too long.')
  .email('Enter a valid email address.');

export const newPasswordSchema = string()
  .required('Choose a password.')
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
  .max(MAX_PASSWORD_LENGTH, `Use at most ${MAX_PASSWORD_LENGTH} characters.`);

export const requiredText = (message: string, max = 100) =>
  string().trim().required(message).max(max, `Use at most ${max} characters.`);

/** Phone numbers are checked loosely; the backend has the final say. */
export const phoneSchema = string()
  .trim()
  .required('Enter a phone number.')
  .matches(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number.');
