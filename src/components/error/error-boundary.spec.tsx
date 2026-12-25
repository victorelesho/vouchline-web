import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientReportService } from '../../entities/client-report/client-report.service';
import { AppThemeProvider } from '../../theme';
import { AppErrorBoundary } from './AppErrorBoundary';

vi.mock('../../entities/client-report/client-report.service', () => ({ clientReportService: { send: vi.fn() } }));

function Boom(): never {
  throw new Error('kaboom');
}

afterEach(() => vi.restoreAllMocks());

describe('sec. 5.10: a crash shows a friendly page and sends a sanitized report', () => {
  it('shows the fallback and reports the message and the path only', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    window.history.replaceState(null, '', '/management/team?secret=1#code=abc');
    render(
      <AppThemeProvider>
        <AppErrorBoundary>
          <Boom />
        </AppErrorBoundary>
      </AppThemeProvider>,
    );
    expect(screen.getByText('Something went wrong')).toBeTruthy();
    expect(clientReportService.send).toHaveBeenCalledTimes(1);
    const sent = vi.mocked(clientReportService.send).mock.calls[0]?.[0];
    expect(sent?.message).toContain('kaboom');
    expect(sent?.route).toBe('/management/team');
  });
});
