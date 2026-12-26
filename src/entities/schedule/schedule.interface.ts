import type { Money } from '../money/money.interface';

export enum MilestoneKind {
  Procurement = 'PROCUREMENT',
  Sale = 'SALE',
  Other = 'OTHER',
}

export interface Milestone {
  _id: string;
  name: string;
  kind: MilestoneKind;
  /** A calendar date: an ISO instant at 00:00:00.000Z. */
  dueDate: string;
  /** Met only when a published report says so (R37). */
  met: boolean;
  overdue: boolean;
  version: number;
}

export interface MonitoringDate {
  _id: string;
  scheduledDate: string;
  done: boolean;
  overdue: boolean;
  version: number;
}

export interface Instalment {
  _id: string;
  _positionId: string;
  dueDate: string;
  amount: Money;
  /** What the position's repayments have covered of this instalment (R23). */
  paid: Money;
  overdue: boolean;
  version: number;
}

export interface CreateMilestone {
  name: string;
  kind: MilestoneKind;
  dueDate: string;
}

export interface UpdateMilestone {
  version: number;
  name?: string;
  dueDate?: string;
}

export interface CreateInstalment {
  dueDate: string;
  /** A canonical decimal string, such as "20000000" or "1500.50". */
  amountInput: string;
}

export interface UpdateInstalment {
  version: number;
  dueDate?: string;
  amountInput?: string;
}
