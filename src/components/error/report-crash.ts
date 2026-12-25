import { clientReportService } from '../../entities/client-report/client-report.service';

/**
 * Sends the sanitized crash report of CLAUDE.md sec. 5.10: the message, the stack and
 * the screen path, never the query string, the `#` part of the address, a token or
 * anything typed into a form. The backend cleans it again before logging.
 */
export function reportCrash(error: unknown): void {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  void clientReportService.send({
    message: message || 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
    route: window.location.pathname,
  });
}
