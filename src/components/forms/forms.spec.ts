import { describe, expect, it } from 'vitest';
import { object, string } from 'yup';
import { MIN_PASSWORD_LENGTH, emailSchema, newPasswordSchema, phoneSchema } from './schemas';
import { yupResolver } from './yup-resolver';

describe('R49: passwords are at least 12 characters', () => {
  it('rejects a short password and accepts one of the minimum length', async () => {
    await expect(newPasswordSchema.validate('a'.repeat(MIN_PASSWORD_LENGTH - 1))).rejects.toThrow();
    await expect(newPasswordSchema.validate('a'.repeat(MIN_PASSWORD_LENGTH))).resolves.toBeTruthy();
  });
});

describe('form schemas', () => {
  it('rejects a malformed email and trims a good one', async () => {
    await expect(emailSchema.validate('not-an-email')).rejects.toThrow();
    await expect(emailSchema.validate('  a@b.com ')).resolves.toBe('a@b.com');
  });

  it('accepts a normal phone number and rejects letters', async () => {
    await expect(phoneSchema.validate('+234 801 234 5678')).resolves.toBeTruthy();
    await expect(phoneSchema.validate('call me')).rejects.toThrow();
  });
});

describe('yupResolver', () => {
  const schema = object({ email: emailSchema, nested: object({ name: string().required('Name needed.') }) });
  const resolve = yupResolver(schema);
  const call = (values: object) => resolve(values as never, undefined, { fields: {}, shouldUseNativeValidation: false });

  it('returns errors keyed by field path, first message only', async () => {
    const result = await call({ email: '', nested: { name: '' } });
    expect(result.values).toEqual({});
    expect(result.errors.email?.message).toBeTruthy();
    expect((result.errors.nested as { name?: { message?: string } }).name?.message).toBe('Name needed.');
  });

  it('returns the cleaned values when valid', async () => {
    const result = await call({ email: ' a@b.com ', nested: { name: 'x' } });
    expect(result.errors).toEqual({});
    expect(result.values).toEqual({ email: 'a@b.com', nested: { name: 'x' } });
  });
});
