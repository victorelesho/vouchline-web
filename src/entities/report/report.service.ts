import { http } from '../../components/http';
import type { CreateReport, Evidence, ReportVersion, UpdateReport } from './report.interface';

const base = (transactionId: string) => `/transactions/${transactionId}/reports`;

/** The staff routes for reports and their evidence. Writes need monitoring.record or report.review. */
export const reportService = {
  list: (transactionId: string) => http.get<ReportVersion[]>(base(transactionId)),
  create: (transactionId: string, input: CreateReport) => http.post<ReportVersion>(base(transactionId), input),
  update: (transactionId: string, versionId: string, input: UpdateReport) =>
    http.patch<ReportVersion>(`${base(transactionId)}/${versionId}`, input),
  verify: (transactionId: string, versionId: string, version: number) =>
    http.post<ReportVersion>(`${base(transactionId)}/${versionId}/verify`, { version }),
  returnToDraft: (transactionId: string, versionId: string, version: number, reason: string) =>
    http.post<ReportVersion>(`${base(transactionId)}/${versionId}/return`, { version, reason }),
  publish: (transactionId: string, versionId: string, version: number) =>
    http.post<ReportVersion>(`${base(transactionId)}/${versionId}/publish`, { version }),
  amend: (transactionId: string, versionId: string, reason: string) =>
    http.post<ReportVersion>(`${base(transactionId)}/${versionId}/amend`, { reason }),
  archive: (transactionId: string, versionId: string, version: number) =>
    http.post<void>(`${base(transactionId)}/${versionId}/archive`, { version }),
  uploadEvidence: (transactionId: string, versionId: string, file: File) => {
    const form = new FormData();
    form.set('file', file);
    return http.postForm<Evidence>(`${base(transactionId)}/${versionId}/evidence`, form);
  },
  archiveEvidence: (transactionId: string, evidenceId: string) =>
    http.post<void>(`${base(transactionId)}/evidence/${evidenceId}/archive`),
  evidenceFile: (transactionId: string, evidenceId: string) => http.getBlob(`${base(transactionId)}/evidence/${evidenceId}/file`),
};
