import { http } from '../../components/http';
import type { AlertItem, AlertTask, Recommendation, ReportTask, TaskPage, Tasks } from './alert.interface';

const base = (transactionId: string) => `/transactions/${transactionId}`;

/** The staff routes for alerts, recommendations and the Tasks page. */
export const alertService = {
  tasks: () => http.get<Tasks>('/tasks'),
  moreTaskAlerts: (cursor: string) => http.get<TaskPage<AlertTask>>('/tasks/alerts', { cursor }),
  moreTaskReports: (cursor: string) => http.get<TaskPage<ReportTask>>('/tasks/reports', { cursor }),
  list: (transactionId: string) => http.get<AlertItem[]>(`${base(transactionId)}/alerts`),
  resolve: (transactionId: string, alertId: string, note: string) =>
    http.post<AlertItem>(`${base(transactionId)}/alerts/${alertId}/resolve`, { note }),
  recommendations: (transactionId: string) => http.get<Recommendation[]>(`${base(transactionId)}/recommendations`),
  createRecommendation: (transactionId: string, input: { text: string; dueDate?: string }) =>
    http.post<Recommendation>(`${base(transactionId)}/recommendations`, input),
  updateRecommendation: (transactionId: string, id: string, input: { version: number; text?: string; dueDate?: string | null }) =>
    http.patch<Recommendation>(`${base(transactionId)}/recommendations/${id}`, input),
  markDone: (transactionId: string, id: string, version: number) =>
    http.post<Recommendation>(`${base(transactionId)}/recommendations/${id}/done`, { version }),
  reopen: (transactionId: string, id: string, version: number) =>
    http.post<Recommendation>(`${base(transactionId)}/recommendations/${id}/reopen`, { version }),
  archiveRecommendation: (transactionId: string, id: string, version: number) =>
    http.post<void>(`${base(transactionId)}/recommendations/${id}/archive`, { version }),
};
