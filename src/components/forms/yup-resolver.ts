import { set, type FieldErrors, type FieldValues, type Resolver } from 'react-hook-form';
import { ValidationError, type ObjectSchema } from 'yup';

/** Joins react-hook-form and Yup without another package. Errors are keyed by field path. */
export function yupResolver<T extends FieldValues>(schema: ObjectSchema<T>): Resolver<T> {
  return async (values) => {
    try {
      const valid = await schema.validate(values, { abortEarly: false });
      return { values: valid as T, errors: {} };
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      const errors: FieldErrors<T> = {};
      for (const issue of error.inner) {
        // The first message for a field wins; Yup lists them in schema order.
        if (issue.path && !hasError(errors, issue.path)) {
          set(errors, issue.path, { type: issue.type ?? 'validate', message: issue.message });
        }
      }
      return { values: {}, errors };
    }
  };
}

function hasError(errors: FieldErrors, path: string): boolean {
  return (
    path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], errors) !==
    undefined
  );
}
