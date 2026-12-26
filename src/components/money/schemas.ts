import { string } from 'yup';
import { isAboveZero, percentToBasisPoints } from './amounts';

/** A typed amount or volume that must be above zero. What may be typed is already limited by the field. */
export const positiveNumberSchema = (message: string) =>
  string()
    .required(message)
    .test('above-zero', message, (value) => isAboveZero(value ?? ''));

/** A percentage from 0 to 100 with up to two decimals. */
export const percentSchema = (message: string) =>
  string()
    .required(message)
    .test('percent', 'Enter a percentage from 0 to 100.', (value) => {
      const basisPoints = percentToBasisPoints(value ?? '');
      return basisPoints !== null && basisPoints <= 10_000;
    });
