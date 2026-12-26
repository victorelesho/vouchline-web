import { http } from '../../components/http';
import type { AlertItem, Recommendation } from '../alert/alert.interface';
import type { ReportVersion } from '../report/report.interface';

/** Published reports for an investor, on the transactions it holds under an agreement. */
export const portfolioReportService = {
  list: (transactionId: string) => http.get<ReportVersion[]>(`/portfolio/transactions/${transactionId}/reports`),
  evidenceFile: (transactionId: string, evidenceId: string) =>
    http.getBlob(`/portfolio/transactions/${transactionId}/reports/evidence/${evidenceId}/file`),
};

/** Published reports for an investee, on its own transactions. */
export const myReportService = {
  list: (transactionId: string) => http.get<ReportVersion[]>(`/my/transactions/${transactionId}/reports`),
  evidenceFile: (transactionId: string, evidenceId: string) =>
    http.getBlob(`/my/transactions/${transactionId}/reports/evidence/${evidenceId}/file`),
};

/** Alerts and recommendations an investor may read: its own transactions, without staff-only alerts or another investor's repayment risk (R1, R24, R27). */
export const portfolioRiskService = {
  alerts: (transactionId: string) => http.get<AlertItem[]>(`/portfolio/transactions/${transactionId}/alerts`),
  recommendations: (transactionId: string) => http.get<Recommendation[]>(`/portfolio/transactions/${transactionId}/recommendations`),
};

/** The same for an investee, on its own transactions. */
export const myRiskService = {
  alerts: (transactionId: string) => http.get<AlertItem[]>(`/my/transactions/${transactionId}/alerts`),
  recommendations: (transactionId: string) => http.get<Recommendation[]>(`/my/transactions/${transactionId}/recommendations`),
};
