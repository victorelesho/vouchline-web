import { http } from '../../components/http';
import type { SearchSortParams, SkipLimitPage } from '../team/member.interface';
import type {
  InvesteeTransactionDetail,
  InvestorTransactionDetail,
  InvestorTransactionSummary,
  PortalSummary,
  TransactionSummary,
} from '../transaction/transaction.interface';

/** What an investor may read: only the positions it holds under an agreement (R1, R4). */
export const portfolioService = {
  summary: () => http.get<PortalSummary>('/portfolio/transactions/summary'),
  list: (params: { skip: number; limit: number } & SearchSortParams) =>
    http.get<SkipLimitPage<InvestorTransactionSummary>>('/portfolio/transactions', params),
  get: (id: string) => http.get<InvestorTransactionDetail>(`/portfolio/transactions/${id}`),
};

/** What an investee may read: its own transactions with every investor position (R2, R3). */
export const myTransactionsService = {
  summary: () => http.get<PortalSummary>('/my/transactions/summary'),
  list: (params: { skip: number; limit: number } & SearchSortParams) =>
    http.get<SkipLimitPage<TransactionSummary>>('/my/transactions', params),
  get: (id: string) => http.get<InvesteeTransactionDetail>(`/my/transactions/${id}`),
};
