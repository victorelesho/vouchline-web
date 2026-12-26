import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { notify } from '../../../../components/toast';
import { ApiError } from '../../../../components/http';
import { FindingBasis, ReportStatus, type ReportVersion } from '../../../../entities/report/report.interface';
import { reportService } from '../../../../entities/report/report.service';
import { sessionService } from '../../../../entities/session/session.service';
import { TransactionStatus } from '../../../../entities/transaction/transaction-status.enum';
import type { TransactionDetail } from '../../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../../entities/transaction/transaction.service';
import { makeSession, renderRoute } from '../../../../test/render-route';
import { noMarket } from '../../../../test/market';

vi.mock('../../../../entities/session/session.service', () => ({ sessionService: { current: vi.fn() } }));
vi.mock('../../../../entities/transaction/transaction.service', () => ({
  transactionService: { list: vi.fn(), get: vi.fn(), listAgreements: vi.fn() },
  TRANSACTION_PAGE_SIZE: 25,
}));
vi.mock('../../../../entities/report/report.service', () => ({
  reportService: { list: vi.fn(), verify: vi.fn(), publish: vi.fn(), create: vi.fn(), returnToDraft: vi.fn(), amend: vi.fn(), archive: vi.fn() },
}));

const ngn = (amount: number) => ({ amount, currency: 'NGN' });
const actor = { _userId: 'u1', firstName: 'Tunde', lastName: 'Person', occurredDateTime: '2026-12-01T10:00:00.000Z' };

const detail: TransactionDetail = {
  _id: 't1',
  _investeeOrganizationId: 'o1',
  investeeName: 'Alpha Commodities',
  activity: 'Sesame procurement and sale',
  commodity: 'SESAME' as never,
  commodityName: 'Sesame',
  startDate: '2026-09-27T00:00:00.000Z',
  expectedVolume: { quantity: 100_000, unit: 'KILOGRAM' },
  procurementPrice: ngn(100_000_000),
  projectedSellingPrice: ngn(125_000_000),
  shortfallThresholdBasisPoints: 1000,
  status: TransactionStatus.Active,
  archived: false,
  version: 3,
  createdAt: '2026-09-27T00:00:00.000Z',
  totals: { deployed: ngn(0), repaid: ngn(0), outstanding: ngn(0) },
  positionCount: 0,
  milestones: [],
  monitoringDates: [],
  verification: { verifiedVolume: null, verifiedBasisPoints: null, shortfallBasisPoints: null, lastVerifiedDate: null, procurementComplete: false, publishedReportCount: 0 },
  market: noMarket,
  positions: [],
};

const report = (status: ReportStatus): ReportVersion => ({
  _id: 'r1',
  _reportId: 'r1',
  _transactionId: 't1',
  versionNumber: 1,
  visitDate: '2026-12-01T00:00:00.000Z',
  _monitoringDateId: null,
  summary: 'Warehouse visit.',
  findings: [
    { _id: 'f1', statement: '80 t of sesame counted in the warehouse.', basis: FindingBasis.Observed, confirmed: true, volume: { quantity: 80_000, unit: 'KILOGRAM' }, procurementComplete: false, milestoneIds: [], evidenceIds: [] },
    { _id: 'f2', statement: 'Supplier will deliver the remaining 20 t.', basis: FindingBasis.Stated, confirmed: false, volume: { quantity: 20_000, unit: 'KILOGRAM' }, procurementComplete: false, milestoneIds: [], evidenceIds: [] },
  ],
  status,
  recordedBy: actor,
  verifiedBy: null,
  publishedBy: null,
  returns: [],
  amendmentReason: null,
  current: false,
  evidence: [],
  version: 2,
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(transactionService.get).mockResolvedValue(detail);
  vi.mocked(transactionService.listAgreements).mockResolvedValue([]);
});

describe('the Reports tab (README R7 to R13)', { timeout: 30_000 }, () => {
  it('R10: a stated finding is labelled unconfirmed next to the observed one', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: [] }));
    vi.mocked(reportService.list).mockResolvedValue([report(ReportStatus.Draft)]);
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Reports' }));
    expect(await screen.findByText('80 t of sesame counted in the warehouse.')).toBeTruthy();
    expect(screen.getByText('Stated by the investee')).toBeTruthy();
    expect(screen.getByText('Unconfirmed')).toBeTruthy();
  });

  it('shows Verify only with report.review, and Edit and New report only with monitoring.record', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['monitoring.record'] }));
    vi.mocked(reportService.list).mockResolvedValue([report(ReportStatus.Draft)]);
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Reports' }));
    const actions = await screen.findByRole('button', { name: 'Actions' });
    expect(screen.getByRole('button', { name: 'New report' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Verify' })).toBeNull();
    // A draft offers Edit and Archive, so they sit in the three-dot menu.
    await user.click(actions);
    expect(await screen.findByRole('menuitem', { name: 'Edit' })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: 'Verify' })).toBeNull();
  });

  it('R8: shows the backend message when someone tries to verify their own report', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['report.review'] }));
    vi.mocked(reportService.list).mockResolvedValue([report(ReportStatus.Draft)]);
    vi.mocked(reportService.verify).mockRejectedValue(new ApiError(403, 'SELF_REVIEW', 'A report must be verified by someone who did not write it.', undefined));
    const failed = vi.spyOn(notify, 'error').mockImplementation(() => undefined);
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Reports' }));
    await user.click(await screen.findByRole('button', { name: 'Verify' }));
    await waitFor(() => expect(failed).toHaveBeenCalledWith('A report must be verified by someone who did not write it.'));
    expect(screen.queryByRole('button', { name: 'New report' })).toBeNull();
  });

  it('R13: only the current published version offers Amend', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['monitoring.record'] }));
    vi.mocked(reportService.list).mockResolvedValue([{ ...report(ReportStatus.Published), current: true }, { ...report(ReportStatus.Published), _id: 'r0', versionNumber: 0 }]);
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Reports' }));
    expect((await screen.findAllByRole('button', { name: 'Amend' })).length).toBe(1);
  });
});
