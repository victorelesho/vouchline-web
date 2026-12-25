import { http } from '../../components/http';

export interface ClientReport {
  message: string;
  stack?: string;
  /** The screen path only: no query, no fragment. */
  route: string;
}

/** CLAUDE.md sec. 5.10: one small report to the backend, which logs it and sends it to Sentry in production. */
export const clientReportService = {
  async send(report: ClientReport): Promise<void> {
    try {
      await http.post<void>('/client-reports', {
        message: report.message.slice(0, 1000),
        ...(report.stack ? { stack: report.stack.slice(0, 8000) } : {}),
        route: report.route.slice(0, 300),
        platform: 'web',
        appVersion: __APP_VERSION__,
      });
    } catch {
      // A failed report must never cause another failure.
    }
  },
};
