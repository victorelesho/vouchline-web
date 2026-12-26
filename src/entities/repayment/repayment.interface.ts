import type { Money } from '../money/money.interface';

export enum RepaymentEntryType {
  Repayment = 'REPAYMENT',
  Reversal = 'REVERSAL',
}

/** One line of a position's ledger. A reversal is a positive entry that cancels one repayment (R18). */
export interface RepaymentEntry {
  _id: string;
  type: RepaymentEntryType;
  amount: Money;
  repaymentDate: string;
  _reversesRepaymentId: string | null;
  reason: string | null;
  /** For a repayment: whether a reversal has cancelled it. */
  reversed: boolean;
}

export interface RecordRepayment {
  amountInput: string;
  repaymentDate: string;
}
