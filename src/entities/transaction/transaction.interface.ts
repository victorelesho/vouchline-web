import type { SearchSortParams } from '../team/member.interface';
import type { Agreement } from '../agreement/agreement.interface';
import type { Exposure, Money, Volume, VolumeInputUnit } from '../money/money.interface';
import type { RepaymentEntry } from '../repayment/repayment.interface';
import type { Instalment, Milestone, MonitoringDate } from '../schedule/schedule.interface';
import type { MarketView } from '../price/price.interface';
import type { Verification } from '../report/report.interface';
import type { Commodity } from './commodity.enum';
import type { TransactionStatus } from './transaction-status.enum';

export interface Position {
  _id: string;
  _transactionId: string;
  _investorOrganizationId: string;
  investorName: string;
  capital: Money;
  repaid: Money;
  outstanding: Money;
  archived: boolean;
  version: number;
  instalments: Instalment[];
  /** Repayments and reversals in the order they were entered (R18). */
  repayments: RepaymentEntry[];
}

/** A transaction as it appears in lists. `totals` are calculated by the backend from positions (R16, R19). */
export interface TransactionSummary {
  _id: string;
  _investeeOrganizationId: string;
  investeeName: string;
  activity: string;
  commodity: Commodity;
  commodityName: string;
  startDate: string;
  expectedVolume: Volume;
  /** Per tonne. */
  procurementPrice: Money;
  /** Per tonne. */
  projectedSellingPrice: Money;
  shortfallThresholdBasisPoints: number;
  status: TransactionStatus;
  archived: boolean;
  version: number;
  createdAt: string;
  totals: Exposure;
  positionCount: number;
}

export interface TransactionDetail extends TransactionSummary {
  positions: Position[];
  milestones: Milestone[];
  monitoringDates: MonitoringDate[];
  /** What the published reports say: verified volume, procurement, last verified date. */
  verification: Verification;
  /** The commodity's market price and what it means for this transaction. */
  market: MarketView;
}

/** What an investor sees: its own position only, and its own agreement. */
export interface InvestorTransactionDetail extends TransactionDetail {
  agreement: { reference: string; startDate: string };
}

export interface InvestorTransactionSummary extends TransactionSummary {
  agreement: { reference: string; startDate: string };
}

/** R3: who can see an investee's records. Names and start dates only. */
export interface InvestorWithAccess {
  _investorOrganizationId: string;
  investorName: string;
  startDate: string;
}

export interface InvesteeTransactionDetail extends TransactionDetail {
  investorsWithAccess: InvestorWithAccess[];
}

export interface PortalSummary {
  transactionCount: number;
  totals: Exposure;
  /** Open alerts this organization may see. */
  openAlertCount: number;
}

export interface OrganizationOption {
  _id: string;
  name: string;
}

/** A staff member's view of a transaction also carries its agreements. */
export type StaffAgreement = Agreement;

export interface CreateTransaction {
  _investeeOrganizationId: string;
  activity: string;
  commodity: Commodity;
  startDate: string;
  expectedVolumeInput: string;
  expectedVolumeUnit: VolumeInputUnit;
  procurementPriceInput: string;
  projectedSellingPriceInput: string;
  shortfallThresholdBasisPoints?: number;
}

export interface UpdateTransaction {
  version: number;
  activity?: string;
  commodity?: Commodity;
  startDate?: string;
  expectedVolumeInput?: string;
  expectedVolumeUnit?: VolumeInputUnit;
  procurementPriceInput?: string;
  projectedSellingPriceInput?: string;
  shortfallThresholdBasisPoints?: number;
}

export interface TransactionListParams extends SearchSortParams {
  skip: number;
  limit: number;
  status?: TransactionStatus;
  commodity?: Commodity;
}
