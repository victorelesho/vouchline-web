import { http } from '../../components/http';
import type { Agreement, CreateAgreement, UpdateAgreement } from '../agreement/agreement.interface';
import type { RecordRepayment, RepaymentEntry } from '../repayment/repayment.interface';
import type { SkipLimitPage } from '../team/member.interface';
import type {
  CreateInstalment,
  CreateMilestone,
  Instalment,
  Milestone,
  MonitoringDate,
  UpdateInstalment,
  UpdateMilestone,
} from '../schedule/schedule.interface';
import type {
  CreateTransaction,
  OrganizationOption,
  Position,
  TransactionDetail,
  TransactionListParams,
  TransactionSummary,
  UpdateTransaction,
} from './transaction.interface';

export const TRANSACTION_PAGE_SIZE = 25;

const base = (id: string) => `/transactions/${id}`;
const positionPath = (id: string, positionId: string) => `${base(id)}/positions/${positionId}`;

/** The staff routes for transactions, positions, schedules, repayments and agreements. Every change carries the version the screen read. */
export const transactionService = {
  list: (params: TransactionListParams) => http.get<SkipLimitPage<TransactionSummary>>('/transactions', params),
  get: (id: string) => http.get<TransactionDetail>(base(id)),
  create: (input: CreateTransaction) => http.post<TransactionDetail>('/transactions', input),
  update: (id: string, input: UpdateTransaction) => http.patch<TransactionDetail>(base(id), input),
  archive: (id: string, version: number) => http.post<void>(`${base(id)}/archive`, { version }),
  /** R36: owner only. */
  close: (id: string, version: number) => http.post<TransactionDetail>(`${base(id)}/close`, { version }),
  organizationOptions: (domain: 'INVESTOR' | 'INVESTEE', search?: string) =>
    http.get<OrganizationOption[]>('/transactions/lookups/organizations', { domain, ...(search ? { search } : {}) }),

  addPosition: (id: string, input: { _investorOrganizationId: string; capitalInput: string }) =>
    http.post<Position>(`${base(id)}/positions`, input),
  updatePosition: (id: string, positionId: string, input: { version: number; capitalInput: string }) =>
    http.patch<Position>(positionPath(id, positionId), input),
  archivePosition: (id: string, positionId: string, version: number) =>
    http.post<void>(`${positionPath(id, positionId)}/archive`, { version }),

  recordRepayment: (id: string, positionId: string, input: RecordRepayment) =>
    http.post<RepaymentEntry>(`${positionPath(id, positionId)}/repayments`, input),
  reverseRepayment: (id: string, positionId: string, repaymentId: string, reason: string) =>
    http.post<RepaymentEntry>(`${positionPath(id, positionId)}/repayments/${repaymentId}/reverse`, { reason }),

  addMilestone: (id: string, input: CreateMilestone) => http.post<Milestone>(`${base(id)}/milestones`, input),
  updateMilestone: (id: string, milestoneId: string, input: UpdateMilestone) =>
    http.patch<Milestone>(`${base(id)}/milestones/${milestoneId}`, input),
  archiveMilestone: (id: string, milestoneId: string, version: number) =>
    http.post<void>(`${base(id)}/milestones/${milestoneId}/archive`, { version }),

  addMonitoringDate: (id: string, scheduledDate: string) =>
    http.post<MonitoringDate>(`${base(id)}/monitoring-dates`, { scheduledDate }),
  updateMonitoringDate: (id: string, dateId: string, input: { version: number; scheduledDate: string }) =>
    http.patch<MonitoringDate>(`${base(id)}/monitoring-dates/${dateId}`, input),
  archiveMonitoringDate: (id: string, dateId: string, version: number) =>
    http.post<void>(`${base(id)}/monitoring-dates/${dateId}/archive`, { version }),

  addInstalment: (id: string, positionId: string, input: CreateInstalment) =>
    http.post<Instalment>(`${positionPath(id, positionId)}/instalments`, input),
  updateInstalment: (id: string, positionId: string, instalmentId: string, input: UpdateInstalment) =>
    http.patch<Instalment>(`${positionPath(id, positionId)}/instalments/${instalmentId}`, input),
  archiveInstalment: (id: string, positionId: string, instalmentId: string, version: number) =>
    http.post<void>(`${positionPath(id, positionId)}/instalments/${instalmentId}/archive`, { version }),

  listAgreements: (id: string) => http.get<Agreement[]>(`${base(id)}/agreements`),
  addAgreement: (id: string, input: CreateAgreement) => http.post<Agreement>(`${base(id)}/agreements`, input),
  updateAgreement: (id: string, agreementId: string, input: UpdateAgreement) =>
    http.patch<Agreement>(`${base(id)}/agreements/${agreementId}`, input),
  archiveAgreement: (id: string, agreementId: string, version: number) =>
    http.post<void>(`${base(id)}/agreements/${agreementId}/archive`, { version }),
};
