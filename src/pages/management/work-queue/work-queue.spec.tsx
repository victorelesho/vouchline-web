import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AlertRiskType, AlertSeverity, AlertStatus, type AlertTask } from '../../../entities/alert/alert.interface';
import { alertService } from '../../../entities/alert/alert.service';
import { sessionService } from '../../../entities/session/session.service';
import { makeSession, renderRoute } from '../../../test/render-route';

vi.mock('../../../entities/session/session.service', () => ({ sessionService: { current: vi.fn() } }));
vi.mock('../../../entities/alert/alert.service', () => ({ alertService: { tasks: vi.fn(), moreTaskAlerts: vi.fn(), moreTaskReports: vi.fn() } }));

const alertTask = (id: string, name: string): AlertTask => ({
  _transactionId: 't1',
  investeeName: name,
  activity: 'Sesame procurement and sale',
  alert: {
    _id: id,
    _transactionId: 't1',
    riskType: AlertRiskType.MilestoneOverdue,
    severity: AlertSeverity.Medium,
    status: AlertStatus.Open,
    readyToResolve: false,
    title: `Milestone overdue ${id}`,
    message: 'A milestone is past due.',
    dueDate: null,
    unpaid: null,
    raisedDateTime: '2026-12-02T06:00:00.000Z',
    resolvedBy: null,
    resolutionNote: null,
    version: 0,
  },
});

const counts = { awaitingVerification: 0, awaitingPublication: 0, openAlerts: 3, highAlerts: 0, overdueMonitoring: 0 };

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
});

describe('the Tasks page lists (README sec. 4)', { timeout: 30_000 }, () => {
  it('shows the first page, then adds the next page when asked, and stops offering more at the end', async () => {
    vi.mocked(alertService.tasks).mockResolvedValue({
      counts,
      awaitingReview: { items: [], nextCursor: null },
      openAlerts: { items: [alertTask('a1', 'Alpha'), alertTask('a2', 'Beta')], nextCursor: 'M:abc' },
    });
    vi.mocked(alertService.moreTaskAlerts).mockResolvedValue({ items: [alertTask('a3', 'Gamma')], nextCursor: null });
    const user = userEvent.setup();
    renderRoute('/management/work-queue');
    expect(await screen.findByText('Milestone overdue a2')).toBeTruthy();
    expect(screen.queryByText('Milestone overdue a3')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Show more alerts' }));
    expect(await screen.findByText('Milestone overdue a3')).toBeTruthy();
    expect(alertService.moreTaskAlerts).toHaveBeenCalledWith('M:abc');
    expect(screen.getByText('Milestone overdue a1')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Show more alerts' })).toBeNull());
  });

  it('offers no "show more" when everything fits on the first page', async () => {
    vi.mocked(alertService.tasks).mockResolvedValue({
      counts,
      awaitingReview: { items: [], nextCursor: null },
      openAlerts: { items: [alertTask('a1', 'Alpha')], nextCursor: null },
    });
    renderRoute('/management/work-queue');
    expect(await screen.findByText('Milestone overdue a1')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Show more/ })).toBeNull();
  });

  it('keeps what is shown and says why when the next page fails to load', async () => {
    vi.mocked(alertService.tasks).mockResolvedValue({
      counts,
      awaitingReview: { items: [], nextCursor: null },
      openAlerts: { items: [alertTask('a1', 'Alpha')], nextCursor: 'M:abc' },
    });
    vi.mocked(alertService.moreTaskAlerts).mockRejectedValue(new Error('Network down'));
    const user = userEvent.setup();
    renderRoute('/management/work-queue');
    await user.click(await screen.findByRole('button', { name: 'Show more alerts' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Milestone overdue a1')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show more alerts' })).toBeTruthy();
  });
});
