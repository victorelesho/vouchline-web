import { describe, expect, it } from 'vitest';
import { VolumeInputUnit } from '../../entities/money/money.interface';
import {
  basisPointsToPercentInput,
  canonicalDecimal,
  formatBasisPoints,
  formatMoney,
  formatVolume,
  isAboveZero,
  moneyToInput,
  percentToBasisPoints,
  sanitizeDecimalInput,
  sanitizeVolumeInput,
  shiftDecimal,
  volumeToTonnesInput,
} from './amounts';

const EXPONENTS = { NGN: 2, USD: 2 };
const ngn = (amount: number) => ({ amount, currency: 'NGN' });

describe('showing money (CLAUDE.md sec. 5.9)', () => {
  it('shifts the decimal point as text, never by dividing', () => {
    expect(shiftDecimal(12345, 2)).toEqual({ integer: '123', fraction: '45' });
    expect(shiftDecimal(5, 2)).toEqual({ integer: '0', fraction: '05' });
    expect(shiftDecimal(100000, 3)).toEqual({ integer: '100', fraction: '000' });
    expect(shiftDecimal(7, 0)).toEqual({ integer: '7', fraction: '' });
  });

  it('formats the sample amounts exactly, in naira', () => {
    expect(formatMoney(ngn(8_000_000_000), EXPONENTS)).toBe('₦80,000,000.00');
    expect(formatMoney(ngn(0), EXPONENTS)).toBe('₦0.00');
    expect(formatMoney(ngn(5), EXPONENTS)).toBe('₦0.05');
  });

  it('keeps every digit of an amount a float would round (above 2^53 / 100 is not reachable, but 2^31 is)', () => {
    expect(formatMoney(ngn(2_147_483_648_99), EXPONENTS)).toBe('₦2,147,483,648.99');
    expect(formatMoney(ngn(9_007_199_254_740_991), EXPONENTS)).toBe('₦90,071,992,547,409.91');
  });

  it('refuses to guess the decimal places of a currency the backend did not describe', () => {
    expect(() => formatMoney({ amount: 1, currency: 'XXX' }, EXPONENTS)).toThrow(/did not send/);
  });

  it('prefills an edit form with the amount as a plain decimal string', () => {
    expect(moneyToInput(ngn(8_000_000_000), EXPONENTS)).toBe('80000000');
    expect(moneyToInput(ngn(150_050), EXPONENTS)).toBe('1500.5');
    expect(moneyToInput(ngn(0), EXPONENTS)).toBe('0');
  });
});

describe('showing volumes and rates', () => {
  it('shows whole kilograms as tonnes', () => {
    expect(formatVolume({ quantity: 100_000, unit: 'KILOGRAM' })).toBe('100 t');
    expect(formatVolume({ quantity: 850, unit: 'KILOGRAM' })).toBe('0.85 t');
    expect(formatVolume({ quantity: 12_345_678, unit: 'KILOGRAM' })).toBe('12,345.678 t');
  });

  it('prefills a volume in tonnes', () => {
    expect(volumeToTonnesInput({ quantity: 100_000, unit: 'KILOGRAM' })).toBe('100');
    expect(volumeToTonnesInput({ quantity: 1_500, unit: 'KILOGRAM' })).toBe('1.5');
  });

  it('shows a threshold in basis points as a percentage', () => {
    expect(formatBasisPoints(1000)).toBe('10%');
    expect(formatBasisPoints(1050)).toBe('10.5%');
    expect(formatBasisPoints(5)).toBe('0.05%');
    expect(basisPointsToPercentInput(1050)).toBe('10.5');
  });

  it('turns a typed percentage into basis points by shifting digits', () => {
    expect(percentToBasisPoints('10')).toBe(1000);
    expect(percentToBasisPoints('10.5')).toBe(1050);
    expect(percentToBasisPoints('0.05')).toBe(5);
    expect(percentToBasisPoints('10.')).toBe(1000);
    expect(percentToBasisPoints('')).toBeNull();
    expect(percentToBasisPoints('10.123')).toBeNull();
  });
});

describe('typing an amount (CLAUDE.md sec. 5.9)', () => {
  it('lets through only digits and one dot, with no more decimals than the currency has', () => {
    expect(sanitizeDecimalInput('1,000.50', 2)).toBe('1000.50');
    expect(sanitizeDecimalInput('12.345', 2)).toBe('12.34');
    expect(sanitizeDecimalInput('1.2.3', 2)).toBe('1.23');
    expect(sanitizeDecimalInput('-5', 2)).toBe('5');
    expect(sanitizeDecimalInput('1e5', 2)).toBe('15');
    expect(sanitizeDecimalInput('abc', 2)).toBe('');
  });

  it('writes a leading dot as "0." and drops leading zeros', () => {
    expect(sanitizeDecimalInput('.5', 2)).toBe('0.5');
    expect(sanitizeDecimalInput('007', 2)).toBe('7');
    expect(sanitizeDecimalInput('0', 2)).toBe('0');
    expect(sanitizeDecimalInput('00.5', 2)).toBe('0.5');
  });

  it('keeps a trailing dot while typing, and removes it from what is sent', () => {
    expect(sanitizeDecimalInput('12.', 2)).toBe('12.');
    expect(canonicalDecimal('12.')).toBe('12');
    expect(canonicalDecimal('12.5')).toBe('12.5');
    expect(canonicalDecimal('')).toBe('');
  });

  it('allows no decimals for a currency or unit without them (what follows the dot is dropped)', () => {
    expect(sanitizeDecimalInput('12.5', 0)).toBe('12');
  });

  it('allows grams on a volume in tonnes and whole kilograms otherwise', () => {
    expect(sanitizeVolumeInput('1.2345', VolumeInputUnit.Tonne)).toBe('1.234');
    expect(sanitizeVolumeInput('1.5', VolumeInputUnit.Kilogram)).toBe('1');
  });

  it('tells whether the amount is above zero', () => {
    expect(isAboveZero('0')).toBe(false);
    expect(isAboveZero('0.00')).toBe(false);
    expect(isAboveZero('0.01')).toBe(true);
    expect(isAboveZero('')).toBe(false);
  });
});
