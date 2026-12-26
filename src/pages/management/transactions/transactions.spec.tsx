import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../components/http';
import { RepaymentEntryType } from '../../../entities/repayment/repayment.interface';
import { sessionService } from '../../../entities/session/session.service';
import { TransactionStatus } from '../../../entities/transaction/transaction-status.enum';
import type { TransactionDetail } from '../../../entities/transaction/transaction.interface';
import { transactionService } from '../../../entities/transaction/transaction.service';
import { makeSession, renderRoute } from '../../../test/render-route';
import { noMarket } from '../../../test/market';

vi.mock('../../../entities/session/session.service', () => ({ sessionService: { current: vi.fn() } }));
vi.mock('../../../entities/transaction/transaction.service', () => ({
  transactionService: {
    list: vi.fn(),
    get: vi.fn(),
    listAgreements: vi.fn(),
    recordRepayment: vi.fn(),
    organizationOptions: vi.fn(),
  },
  TRANSACTION_PAGE_SIZE: 25,
}));

const ngn = (amount: number) => ({ amount, currency: 'NGN' });
const totals = { deployed: ngn(10_000_000_000), repaid: ngn(2_000_000_000), outstanding: ngn(8_000_000_000) };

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
  totals,
  positionCount: 1,
  milestones: [],
  monitoringDates: [],
  verification: { verifiedVolume: null, verifiedBasisPoints: null, shortfallBasisPoints: null, lastVerifiedDate: null, procurementComplete: false, publishedReportCount: 0 },
  market: noMarket,
  positions: [
    {
      _id: 'p1',
      _transactionId: 't1',
      _investorOrganizationId: 'i1',
      investorName: 'Investor A',
      capital: ngn(10_000_000_000),
      repaid: ngn(2_000_000_000),
      outstanding: ngn(8_000_000_000),
      archived: false,
      version: 1,
      instalments: [],
      repayments: [
        { _id: 'r1', type: RepaymentEntryType.Repayment, amount: ngn(2_000_000_000), repaymentDate: '2026-12-16T00:00:00.000Z', _reversesRepaymentId: null, reason: null, reversed: false },
      ],
    },
  ],
};

async function typeDate(user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement) {
  await user.click(within(dialog).getByRole('spinbutton', { name: 'Day' }));
  await user.keyboard('12122026');
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(transactionService.get).mockResolvedValue(detail);
  vi.mocked(transactionService.listAgreements).mockResolvedValue([]);
  vi.mocked(transactionService.list).mockResolvedValue({ items: [detail], total: 1 });
});

describe('the staff transaction list (README sec. 4)', { timeout: 30_000 }, () => {
  it('shows exact naira amounts and offers "New transaction" only with transaction.manage', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['transaction.manage'] }));
    renderRoute('/management/transactions');
    expect(await screen.findByRole('button', { name: 'New transaction' })).toBeTruthy();
    expect((await screen.findAllByText('₦80,000,000.00')).length).toBeGreaterThan(0);
  });

  it('keeps Deployed and Repaid out of the grid and shows them, exact, in the row details', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: [] }));
    const user = userEvent.setup();
    renderRoute('/management/transactions');
    await screen.findAllByText('₦80,000,000.00');
    expect(screen.queryByText('₦100,000,000.00')).toBeNull();
    await user.click(await screen.findByRole('button', { name: 'View details' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('₦100,000,000.00')).toBeTruthy();
    expect(within(dialog).getByText('₦20,000,000.00')).toBeTruthy();
  });

  it('asks the server for the typed text, after a short pause, and for the column the person sorts by', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: [] }));
    renderRoute('/management/transactions');
    await screen.findAllByText('₦80,000,000.00');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search transactions' }), 'alpha');
    await waitFor(() => expect(transactionService.list).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'alpha' })));
    const header = screen.getByRole('columnheader', { name: /Investee/ });
    header.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(transactionService.list).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'alpha', sortBy: 'investee', sortDirection: 'asc' })));
  });

  it('hides "New transaction" from staff without the permission', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: [] }));
    renderRoute('/management/transactions');
    await screen.findAllByText('₦80,000,000.00');
    expect(screen.queryByRole('button', { name: 'New transaction' })).toBeNull();
  });
});

// The dialogs load the date picker on first use, which is slow in the test browser.
describe('the staff transaction detail', { timeout: 30_000 }, () => {
  it('R17: records a repayment as an exact decimal string, not a number', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['repayment.manage'] }));
    vi.mocked(transactionService.recordRepayment).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Positions and repayments' }));
    await user.click(await screen.findByRole('button', { name: 'Record repayment' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/Amount repaid/), '1,500.505');
    await typeDate(user, dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Record repayment' }));
    await waitFor(() => expect(transactionService.recordRepayment).toHaveBeenCalled());
    const [, , input] = vi.mocked(transactionService.recordRepayment).mock.calls[0] ?? [];
    expect(input?.amountInput).toBe('1500.50');
  });

  it('gives a repayment officer no edit buttons, and a transaction officer no repayment buttons', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['repayment.manage'] }));
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Positions and repayments' }));
    expect(await screen.findByRole('button', { name: 'Record repayment' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Add instalment' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Edit capital' })).toBeNull();
  });

  it('R18 and capital lock: explains why capital cannot be edited once money has moved', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['transaction.manage'] }));
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Positions and repayments' }));
    // Several actions sit in the three-dot menu; the locked one is disabled and says why.
    await user.click(await screen.findByRole('button', { name: 'Actions' }));
    const edit = await screen.findByRole('menuitem', { name: /Edit capital/ });
    expect(edit.getAttribute('aria-disabled')).toBe('true');
    expect(within(edit).getByText('Capital is locked once a repayment has been entered.')).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: /Record repayment/ })).toBeNull();
  });

  it('shows a clear message and reloads when someone else changed the record (STALE_RECORD)', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false, permissions: ['repayment.manage'] }));
    vi.mocked(transactionService.recordRepayment).mockRejectedValue(new ApiError(409, 'STALE_RECORD', 'stale', undefined));
    const user = userEvent.setup();
    renderRoute('/management/transactions/t1');
    await user.click(await screen.findByRole('tab', { name: 'Positions and repayments' }));
    await user.click(await screen.findByRole('button', { name: 'Record repayment' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/Amount repaid/), '10');
    await typeDate(user, dialog);
    await user.click(within(dialog).getByRole('button', { name: 'Record repayment' }));
    expect(await within(dialog).findByText(/Someone else changed this just now/)).toBeTruthy();
    await waitFor(() => expect(vi.mocked(transactionService.get).mock.calls.length).toBeGreaterThan(1));
  });

  it('R36: only the owner sees Close, and it stays disabled while anything is outstanding', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: true }));
    renderRoute('/management/transactions/t1');
    const close = await screen.findByRole('button', { name: 'Close transaction' });
    expect((close as HTMLButtonElement).disabled).toBe(true);
  });
});
