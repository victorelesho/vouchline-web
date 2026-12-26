import type { Money } from '../money/money.interface';
import type { ReportActor } from '../report/report.interface';

/** What an alert is about (README R20 to R24, R40). */
export enum AlertRiskType {
  Shortfall = 'SHORTFALL',
  MilestoneOverdue = 'MILESTONE_OVERDUE',
  RepaymentOverdue = 'REPAYMENT_OVERDUE',
  MonitoringOverdue = 'MONITORING_OVERDUE',
  PriceAdverse = 'PRICE_ADVERSE',
}

export enum AlertSeverity {
  High = 'HIGH',
  Medium = 'MEDIUM',
}

export enum AlertStatus {
  Open = 'OPEN',
  Resolved = 'RESOLVED',
}

export enum RecommendationStatus {
  Open = 'OPEN',
  Done = 'DONE',
}

export interface AlertItem {
  _id: string;
  _transactionId: string;
  riskType: AlertRiskType;
  severity: AlertSeverity;
  status: AlertStatus;
  /** R34: the gap has closed; a person still resolves it (R26). */
  readyToResolve: boolean;
  title: string;
  message: string;
  /** A calendar date: what was due or scheduled. */
  dueDate: string | null;
  unpaid: Money | null;
  raisedDateTime: string;
  resolvedBy: ReportActor | null;
  resolutionNote: string | null;
  version: number;
}

export interface Recommendation {
  _id: string;
  _transactionId: string;
  text: string;
  dueDate: string | null;
  status: RecommendationStatus;
  createdBy: ReportActor;
  doneBy: ReportActor | null;
  version: number;
}

export interface TransactionLabel {
  _transactionId: string;
  investeeName: string;
  activity: string;
}

export interface ReportTask extends TransactionLabel {
  _reportId: string;
  _versionId: string;
  versionNumber: number;
  visitDate: string;
  status: 'DRAFT' | 'VERIFIED';
  recordedByName: string;
}

export interface AlertTask extends TransactionLabel {
  alert: AlertItem;
}

/** One page of a Tasks list. Send `nextCursor` back to get the next page; null on the last. */
export interface TaskPage<T> {
  items: T[];
  nextCursor: string | null;
}

export interface Tasks {
  counts: { awaitingVerification: number; awaitingPublication: number; openAlerts: number; highAlerts: number; overdueMonitoring: number };
  awaitingReview: TaskPage<ReportTask>;
  openAlerts: TaskPage<AlertTask>;
}
