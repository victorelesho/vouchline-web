import { Box } from '@mui/material';
import { string } from 'yup';
import { FormTextField, emailSchema, phoneSchema, requiredText } from '../../../components/forms';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';
import type { PersonDetails } from '../../../entities/team/member.interface';

/** The Yup shape of a person's details; spread it into a form's `object({...})`. */
export const personShape = {
  firstName: requiredText('Enter a first name.'),
  middleName: string().trim().max(100, 'Use at most 100 characters.').default(''),
  lastName: requiredText('Enter a last name.'),
  email: emailSchema,
  phoneNumber: phoneSchema,
};

/** What the form holds for a person. */
export interface PersonValues {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

/** Turns form values into what the backend takes: a middle name is sent only when given. */
export function toPersonDetails(values: PersonValues): PersonDetails {
  const middleName = values.middleName.trim();
  return {
    firstName: values.firstName.trim(),
    ...(middleName ? { middleName } : {}),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    phoneNumber: values.phoneNumber.trim(),
  };
}

export const EMPTY_PERSON: PersonValues = { firstName: '', middleName: '', lastName: '', email: '', phoneNumber: '' };

interface PersonFieldsProps<T extends FieldValues> {
  control: Control<T>;
  /** The path to the person inside the form, for example `owner.`; empty when the form is the person. */
  prefix?: string;
}

/** The five fields that describe a person to invite, the same wherever someone is invited. */
export function PersonFields<T extends FieldValues>({ control, prefix = '' }: PersonFieldsProps<T>) {
  const at = (field: keyof PersonValues) => `${prefix}${field}` as FieldPath<T>;
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <FormTextField control={control} name={at('firstName')} label="First name" required autoComplete="off" />
        <FormTextField control={control} name={at('middleName')} label="Middle name" autoComplete="off" />
      </Box>
      <FormTextField control={control} name={at('lastName')} label="Last name" required autoComplete="off" />
      <FormTextField control={control} name={at('email')} label="Email" kind="email" required placeholder="name@company.com" autoComplete="off" />
      <FormTextField control={control} name={at('phoneNumber')} label="Phone number" kind="tel" required placeholder="+234 801 234 5678" />
    </>
  );
}
