import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { notify } from '../../../../components/toast';
import { ApiError } from '../../../../components/http';
import { AlertRiskType, AlertSeverity, AlertStatus, RecommendationStatus, type AlertItem, type Recommendation } from '../../../../entities/alert/alert.interface';
import { alertService } from '../../../../entities/alert/alert.service';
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
vi.mock('../../../../entities/alert/alert.service', () => ({
  alertService: { list: vi.fn(), resolve: vi.fn(), recommendations: vi.fn(), markDone: vi.fn(), reopen: vi.fn(), createRecommendation: vi.fn(), updateRecommendation: vi.fn(), archiveRecommendation: vi.fn(), tasks: vi.fn() },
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


const alert = (overrides: Partial<AlertItem> = {}): AlertItem => ({
  _id: 'a1',
  _transactionId: 't1',
  riskType: AlertRiskType.Shortfall,
  severity: AlertSeverity.High,
  status: AlertStatus.Open,
  readyToResolve: false,
  title: 'Procurement shortfall',
  message: 'The verified volume is 20% below the expected volume.',
  dueDate: null,
  unpaid: null,
  raisedDateTime: '2026-12-02T06:00:00.000Z',
  resolvedBy: null,
  resolutionNote: null,
  version: 0,
  ...overrides,
});
const recommendation: Recommendation = {
  _id: 'r1',
  _transactionId: 't1',
  text: 'Provide proof of delivery for the remaining 20 t.',
  dueDate: '2026-12-20T00:00:00.000Z',
  status: RecommendationStatus.Open,
  createdBy: actor,
  doneBy: null,
  version: 2,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(transactionService.get).mockResolvedValue(detail);
  vi.mocked(transactionService.listAgreements).mockResolvedValue([]);
  vi.mocked(alertService.list).mockResolvedValue([alert(), alert({ _id: 'a2', status: AlertStatus.Resolved, title: 'Milestone overdue', message: 'Done.', resolutionNote: 'Proof received.', resolvedBy: actor })]);
  vi.mocked(alertService.recommendations).mockResolvedValue([recommendation]);
});

describe('the Alerts tab (README R26, R34, R35)', { timeout: 30_000 }, () => {
  it('shows open and resolved alerts, and the resolution note stays visible', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: [] }));
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Alerts' }));
    expect(await screen.findByText('The verified volume is 20% below the expected volume.')).toBeTruthy();
    expect(screen.getByText(/Proof received\./)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Resolve' })).toBeNull();
  });

  it('R26: Resolve needs alert.resolve and sends the note that was typed', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['alert.resolve'] }));
    vi.mocked(alertService.resolve).mockResolvedValue(alert({ status: AlertStatus.Resolved }));
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Alerts' }));
    await user.click(await screen.findByRole('button', { name: 'Resolve' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(screen.getAllByRole('button', { name: 'Resolve' }).at(-1)!);
    expect(await screen.findByText('This is needed.')).toBeTruthy();
    await user.type(screen.getByLabelText(/Note/), '  Supplier confirmed.  ');
    await user.click(screen.getAllByRole('button', { name: 'Resolve' }).at(-1)!);
    await waitFor(() => expect(alertService.resolve).toHaveBeenCalledWith('t1', 'a1', 'Supplier confirmed.'));
    expect(dialog).toBeTruthy();
  });

  it('R35: writing needs monitoring.record and marking done needs alert.resolve', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['monitoring.record'] }));
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Alerts' }));
    expect(await screen.findByRole('button', { name: 'New recommendation' })).toBeTruthy();
    // Two actions (Edit and Remove) sit in the three-dot menu.
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    expect(await screen.findByRole('menuitem', { name: 'Edit' })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: 'Mark done' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mark done' })).toBeNull();
  });

  it('shows the reviewer Mark done, and the backend message when it fails', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['alert.resolve'] }));
    vi.mocked(alertService.markDone).mockRejectedValue(new ApiError(409, 'STALE_RECORD', 'stale', undefined));
    const failed = vi.spyOn(notify, 'error').mockImplementation(() => undefined);
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Alerts' }));
    await user.click(await screen.findByRole('button', { name: 'Mark done' }));
    await waitFor(() => expect(failed).toHaveBeenCalled());
    expect(alertService.markDone).toHaveBeenCalledWith('t1', 'r1', 2);
    expect(screen.queryByRole('button', { name: 'New recommendation' })).toBeNull();
  });

  it('R36: a closed transaction offers no recommendation actions', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: true }));
    vi.mocked(transactionService.get).mockResolvedValue({ ...detail, status: TransactionStatus.Closed });
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Alerts' }));
    await screen.findByText('Provide proof of delivery for the remaining 20 t.');
    expect(screen.queryByRole('button', { name: 'New recommendation' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mark done' })).toBeNull();
  });
});
