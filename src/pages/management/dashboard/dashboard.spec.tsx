import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { alertService } from '../../../entities/alert/alert.service';
import { activityService } from '../../../entities/activity/activity.service';
import { organizationService } from '../../../entities/organization/organization.service';
import { sessionService } from '../../../entities/session/session.service';
import { teamService } from '../../../entities/team/team.service';
import { makeSession, renderRoute } from '../../../test/render-route';

vi.mock('../../../entities/session/session.service', () => ({ sessionService: { current: vi.fn() } }));
vi.mock('../../../entities/team/team.service', () => ({ teamService: { list: vi.fn() } }));
vi.mock('../../../entities/organization/organization.service', () => ({ organizationService: { list: vi.fn() } }));
vi.mock('../../../entities/activity/activity.service', () => ({ activityService: { list: vi.fn() } }));
vi.mock('../../../entities/alert/alert.service', () => ({ alertService: { tasks: vi.fn() } }));
vi.mock('../../../entities/client-report/client-report.service', () => ({ clientReportService: { send: vi.fn() } }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(alertService.tasks).mockResolvedValue({
    counts: { awaitingVerification: 7, awaitingPublication: 8, openAlerts: 9, highAlerts: 6, overdueMonitoring: 4 },
    awaitingReview: { items: [], nextCursor: null },
    openAlerts: { items: [], nextCursor: null },
  });
});

describe('the Vouchline dashboard (landing page)', { timeout: 30_000 }, () => {
  it('shows the owner the platform at a glance, with a dash where one count could not load', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession());
    vi.mocked(teamService.list).mockImplementation(async (params) => ({ items: [], total: params.status === 'INVITED' ? 2 : 5 }));
    vi.mocked(organizationService.list).mockImplementation(async (params) => {
      if (params.domain === 'INVESTEE') throw new Error('down');
      return { items: [], total: 3 };
    });
    vi.mocked(activityService.list).mockResolvedValue({
      items: [
        {
          _id: '1',
          action: 'SIGN_IN' as never,
          occurredDateTime: '2026-03-10T10:00:00.000Z',
          actor: { _userId: 'u', firstName: 'Ada', lastName: 'Obi' },
          organization: null,
          target: null,
          targetOrganization: null,
        },
      ],
      nextCursor: null,
    });

    renderRoute('/management');
    expect(await screen.findByRole('heading', { name: 'Welcome, Ada' })).toBeTruthy();
    expect(await screen.findByText('Active staff')).toBeTruthy();
    expect(await screen.findByText('5')).toBeTruthy();
    expect(await screen.findByText('2')).toBeTruthy();
    expect(await screen.findByText('3')).toBeTruthy();
    expect(await screen.findByText('—')).toBeTruthy();
    expect(await screen.findByText('Signed in')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Dashboard' }).length).toBeGreaterThan(0);
  });

  it('shows a member of staff what needs attention, and asks the owner-only endpoints for nothing', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, roleName: 'Reviewer' }));
    renderRoute('/management');
    expect(await screen.findByText('6 high severity')).toBeTruthy();
    expect(screen.getByText('Open alerts')).toBeTruthy();
    expect(teamService.list).not.toHaveBeenCalled();
    expect(organizationService.list).not.toHaveBeenCalled();
    expect(activityService.list).not.toHaveBeenCalled();
  });
});
