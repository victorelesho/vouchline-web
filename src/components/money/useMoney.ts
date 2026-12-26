import { useCallback } from 'react';
import { useSession } from '../auth/SessionProvider';
import type { Money } from '../../entities/money/money.interface';
import { formatMoney, moneyToInput } from './amounts';

/**
 * The one way a screen shows or prefills money. The decimal places per currency come from the backend's
 * session response, the same way the business timezone does.
 */
const NO_EXPONENTS: Readonly<Record<string, number>> = {};

export function useMoney() {
  const { session } = useSession();
  const exponents = session?.currencyExponents ?? NO_EXPONENTS;
  const format = useCallback((value: Money) => formatMoney(value, exponents), [exponents]);
  const toInput = useCallback((value: Money) => moneyToInput(value, exponents), [exponents]);
  /** Decimal places of a currency, for limiting what can be typed. */
  const decimalsOf = useCallback(
    (currency: string) => {
      const exponent = exponents[currency];
      if (exponent === undefined) throw new Error(`The backend did not send the decimal places for ${currency}.`);
      return exponent;
    },
    [exponents],
  );
  return { format, toInput, decimalsOf };
}
