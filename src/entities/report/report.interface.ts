import type { Volume, VolumeInputUnit } from '../money/money.interface';

/** R7: a report moves DRAFT, VERIFIED, PUBLISHED. */
export enum ReportStatus {
  Draft = 'DRAFT',
  Verified = 'VERIFIED',
  Published = 'PUBLISHED',
}

/** R9: what a finding rests on. */
export enum FindingBasis {
  Observed = 'OBSERVED',
  Documented = 'DOCUMENTED',
  Stated = 'STATED',
}

export const FINDING_BASIS_LABEL: Record<FindingBasis, string> = {
  [FindingBasis.Observed]: 'Observed by Vouchline',
  [FindingBasis.Documented]: 'Documented by a third party',
  [FindingBasis.Stated]: 'Stated by the investee',
};

/** Who did something to a report, and when. */
export interface ReportActor {
  _userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  occurredDateTime: string;
}

export interface Evidence {
  _id: string;
  fileName: string;
  contentType: 'application/pdf' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  uploadedBy: ReportActor;
  archived: boolean;
}

export interface Finding {
  _id: string;
  statement: string;
  basis: FindingBasis;
  /** False for a stated finding: shown as unconfirmed (R10). */
  confirmed: boolean;
  volume: Volume | null;
  procurementComplete: boolean;
  milestoneIds: string[];
  evidenceIds: string[];
}

/** One version of a report (R13). */
export interface ReportVersion {
  _id: string;
  _reportId: string;
  _transactionId: string;
  versionNumber: number;
  /** A calendar date. */
  visitDate: string;
  _monitoringDateId: string | null;
  summary: string;
  findings: Finding[];
  status: ReportStatus;
  recordedBy: ReportActor;
  verifiedBy: ReportActor | null;
  publishedBy: ReportActor | null;
  returns: Array<{ reason: string; by: ReportActor }>;
  amendmentReason: string | null;
  /** The latest published version of its report: the one that counts. */
  current: boolean;
  evidence: Evidence[];
  version: number;
}

/** One finding as it is typed in the editor. Volume goes as a decimal string with its unit. */
export interface FindingInput {
  statement: string;
  basis: FindingBasis;
  volumeInput?: string;
  volumeUnit?: VolumeInputUnit;
  procurementComplete?: boolean;
  milestoneIds?: string[];
  evidenceIds?: string[];
}

export interface CreateReport {
  visitDate: string;
  monitoringDateId?: string;
  summary?: string;
  findings?: FindingInput[];
}

export interface UpdateReport {
  version: number;
  visitDate?: string;
  monitoringDateId?: string | null;
  summary?: string;
  findings?: FindingInput[];
}

/** What the published reports say about a transaction (R12, R19, R33, R37). */
export interface Verification {
  verifiedVolume: Volume | null;
  verifiedBasisPoints: number | null;
  shortfallBasisPoints: number | null;
  /** A calendar date, or null until a report is published. */
  lastVerifiedDate: string | null;
  procurementComplete: boolean;
  publishedReportCount: number;
}
