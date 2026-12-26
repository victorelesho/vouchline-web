import type { Money, Volume } from '../../entities/money/money.interface';
import { VolumeInputUnit } from '../../entities/money/money.interface';

/**
 * Showing and typing amounts, volumes and rates (CLAUDE.md sec. 5.9). Nothing here does arithmetic on a
 * value: the backend owns all money math. These helpers only move the decimal point as text and format
 * the result with `Intl.NumberFormat`, which formats an exact decimal string without rounding it.
 */

const DIGITS_PER_TONNE = 3;
const DIGITS_PER_PERCENT = 2;

type ExactDecimal = Parameters<Intl.NumberFormat['format']>[0];

/** `12345` with 2 decimals is "123.45": the decimal point shifted as text, never by dividing. */
export function shiftDecimal(whole: number, places: number): { integer: string; fraction: string } {
  const sign = whole < 0 ? '-' : '';
  const digits = String(Math.abs(whole)).padStart(places + 1, '0');
  return { integer: sign + digits.slice(0, digits.length - places), fraction: places === 0 ? '' : digits.slice(digits.length - places) };
}

function groupedInteger(integer: string, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(integer as ExactDecimal);
}

/** "₦80,000,000.00" from `{ amount: 8000000000, currency: 'NGN' }`. The decimal places come from the backend. */
export function formatMoney(value: Money, exponents: Readonly<Record<string, number>>, locale = 'en-NG'): string {
  const exponent = exponents[value.currency];
  if (exponent === undefined) throw new Error(`The backend did not send the decimal places for ${value.currency}.`);
  const { integer, fraction } = shiftDecimal(value.amount, exponent);
  const decimal = fraction ? `${integer}.${fraction}` : integer;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: value.currency,
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).format(decimal as ExactDecimal);
}

/** Tonnes from whole kilograms: 100000 is "100 t", 850 is "0.85 t". */
export function formatVolume(volume: Volume, locale = 'en-NG'): string {
  const { integer, fraction } = shiftDecimal(volume.quantity, DIGITS_PER_TONNE);
  const trimmed = fraction.replace(/0+$/, '');
  return `${groupedInteger(integer, locale)}${trimmed ? `.${trimmed}` : ''} t`;
}

/** A rate in basis points as a percentage: 1000 is "10%", 1050 is "10.5%". */
export function formatBasisPoints(basisPoints: number): string {
  const { integer, fraction } = shiftDecimal(basisPoints, DIGITS_PER_PERCENT);
  const trimmed = fraction.replace(/0+$/, '');
  return `${integer}${trimmed ? `.${trimmed}` : ''}%`;
}

/**
 * Keeps only what an amount may hold while it is typed: digits, and one dot followed by at most
 * `decimals` digits. A leading dot becomes "0." and leading zeros are dropped. No sign, no grouping.
 */
export function sanitizeDecimalInput(typed: string, decimals: number): string {
  const cleaned = typed.replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  const rawInteger = dot === -1 ? cleaned : cleaned.slice(0, dot);
  const fraction = dot === -1 || decimals === 0 ? '' : cleaned.slice(dot + 1).replace(/\./g, '').slice(0, decimals);
  const integer = rawInteger.replace(/^0+(?=\d)/, '');
  if (dot === -1 || decimals === 0) return integer;
  return `${integer === '' ? '0' : integer}.${fraction}`;
}

/** The canonical string sent to the backend: no trailing dot. "" stays empty. */
export function canonicalDecimal(typed: string): string {
  return typed.endsWith('.') ? typed.slice(0, -1) : typed;
}

/** True when the typed amount is above zero. */
export function isAboveZero(typed: string): boolean {
  return /[1-9]/.test(typed);
}

/** A volume is typed in tonnes (up to grams) or in kilograms (whole). */
export function volumeDecimals(unit: VolumeInputUnit | string): number {
  return unit === VolumeInputUnit.Tonne ? DIGITS_PER_TONNE : 0;
}

export function sanitizeVolumeInput(typed: string, unit: VolumeInputUnit | string): string {
  return sanitizeDecimalInput(typed, volumeDecimals(unit));
}

/** A percentage typed with up to two decimals. */
export function sanitizePercentInput(typed: string): string {
  return sanitizeDecimalInput(typed, DIGITS_PER_PERCENT);
}

/** "10.5" becomes 1050 basis points by shifting the digits. Returns `null` when nothing valid was typed. */
export function percentToBasisPoints(typed: string): number | null {
  const canonical = canonicalDecimal(typed);
  if (!/^\d+(\.\d{1,2})?$/.test(canonical)) return null;
  const [integer = '', fraction = ''] = canonical.split('.');
  return Number(`${integer}${fraction.padEnd(DIGITS_PER_PERCENT, '0')}`);
}

/** The other way, for filling an edit form: 1050 is "10.5". */
export function basisPointsToPercentInput(basisPoints: number): string {
  const { integer, fraction } = shiftDecimal(basisPoints, DIGITS_PER_PERCENT);
  const trimmed = fraction.replace(/0+$/, '');
  return trimmed ? `${integer}.${trimmed}` : integer;
}

/** For filling an edit form with an existing amount: 8000000000 in NGN is "80000000". */
export function moneyToInput(value: Money, exponents: Readonly<Record<string, number>>): string {
  const exponent = exponents[value.currency];
  if (exponent === undefined) throw new Error(`The backend did not send the decimal places for ${value.currency}.`);
  const { integer, fraction } = shiftDecimal(value.amount, exponent);
  const trimmed = fraction.replace(/0+$/, '');
  return trimmed ? `${integer}.${trimmed}` : integer;
}

/** For filling an edit form with an existing volume, in tonnes. */
export function volumeToTonnesInput(volume: Volume): string {
  const { integer, fraction } = shiftDecimal(volume.quantity, DIGITS_PER_TONNE);
  const trimmed = fraction.replace(/0+$/, '');
  return trimmed ? `${integer}.${trimmed}` : integer;
}
