import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PriceKind, PriceStatus, type MarketPrice, type Prices } from '../../../entities/price/price.interface';
import { priceService } from '../../../entities/price/price.service';
import { sessionService } from '../../../entities/session/session.service';
import { Commodity } from '../../../entities/transaction/commodity.enum';
import { makeSession, renderRoute } from '../../../test/render-route';
import { unavailablePrice } from '../../../test/market';

vi.mock('../../../entities/session/session.service', () => ({ sessionService: { current: vi.fn() } }));
vi.mock('../../../entities/price/price.service', () => ({ priceService: { list: vi.fn(), set: vi.fn() } }));

const ngn = (amount: number) => ({ amount, currency: 'NGN' });
const usd = (amount: number) => ({ amount, currency: 'USD' });

const rate = { from: 'USD', to: 'NGN', rateText: '1520.31', sourceName: 'ExchangeRate-API (open.er-api.com)', sourceUpdatedDateTime: '2026-12-26T00:02:31.000Z', fetchedDateTime: '2026-12-26T05:30:00.000Z', status: PriceStatus.Current };
const soybeans = (status: PriceStatus): MarketPrice => ({
  commodity: Commodity.Soybeans,
  commodityName: 'Soybeans',
  status,
  kind: PriceKind.LiveSource,
  label: 'LIVE SOURCE',
  price: usd(52_346),
  basis: 'Monthly average, USD per metric tonne',
  sourceName: 'World Bank Pink Sheet',
  observedDate: '2026-11-01T00:00:00.000Z',
  updatedDateTime: '2026-12-26T05:30:00.000Z',
  estimate: { price: ngn(79_582_147), rate: { ...rate, status: PriceStatus.Current } },
  settable: false,
  history: [
    { observedDate: '2026-09-01T00:00:00.000Z', price: usd(50_000), kind: PriceKind.LiveSource, label: 'LIVE SOURCE' },
    { observedDate: '2026-10-01T00:00:00.000Z', price: usd(51_000), kind: PriceKind.LiveSource, label: 'LIVE SOURCE' },
    { observedDate: '2026-11-01T00:00:00.000Z', price: usd(52_346), kind: PriceKind.LiveSource, label: 'LIVE SOURCE' },
  ],
  crossCheck: {
    sourceName: 'IMF Primary Commodity Price System',
    basis: 'Monthly price, US dollars per metric tonne',
    price: usd(44_517),
    observedDate: '2026-11-01T00:00:00.000Z',
    updatedDateTime: '2026-12-26T05:30:00.000Z',
    status: PriceStatus.Current,
    difference: { amount: usd(7_829), direction: 'DOWN', basisPoints: 1_496 },
  },
});
const sesame: MarketPrice = {
  commodity: Commodity.Sesame,
  commodityName: 'Sesame',
  status: PriceStatus.Current,
  kind: PriceKind.Manual,
  label: 'MANUAL',
  price: ngn(120_000_000),
  basis: 'Per tonne, entered by Vouchline',
  sourceName: 'Set by Vouchline',
  observedDate: null,
  updatedDateTime: '2026-12-26T05:30:00.000Z',
  estimate: null,
  settable: true,
  history: [{ observedDate: '2026-12-26T00:00:00.000Z', price: ngn(120_000_000), kind: PriceKind.Manual, label: 'MANUAL' }],
  crossCheck: null,
};
const lithium = { ...unavailablePrice(Commodity.LithiumOre, 'Lithium ore') };

const prices = (soy: PriceStatus): Prices => ({ prices: [sesame, soybeans(soy), lithium], rate });

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(priceService.list).mockResolvedValue(prices(PriceStatus.Current));
});

describe('the Prices page (README R28 to R31)', { timeout: 30_000 }, () => {
  it('R29, R30: every price shows its label, an unavailable one shows no figure, and the rate carries attribution', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
    renderRoute('/management/prices');
    expect((await screen.findAllByText('MANUAL')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('LIVE SOURCE').length).toBeGreaterThan(0);
    expect(screen.getByText(/₦1,200,000\.00 per tonne/)).toBeTruthy();
    expect(screen.getByText(/\$523\.46 per tonne|US\$523\.46 per tonne|523\.46 per tonne/)).toBeTruthy();
    expect(screen.getByText(/Unavailable: no price has been received yet\./)).toBeTruthy();
    expect(screen.queryByText(/₦0\.00/)).toBeNull();
    expect(screen.getAllByText(/1 USD = 1520\.31 NGN/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Rates by ExchangeRate-API/)).toBeTruthy();
  });

  it('shows the history of each commodity: a range for many points, one price for one, and a plain note for none', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
    renderRoute('/management/prices');
    expect(await screen.findByText(/3 prices, from 1 Sept 2026 to 1 Nov 2026\. Per tonne, as quoted in US dollars \(not converted to naira\)\./)).toBeTruthy();
    expect(screen.getByText(/One price so far, for 26 Dec 2026\. Per tonne, as quoted in naira\./)).toBeTruthy();
    expect(screen.getByText('No price history yet.')).toBeTruthy();
  });

  it('shows a second source beside the price in use, with how far apart they are, for comparison only', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
    renderRoute('/management/prices');
    expect(await screen.findByText('Second source')).toBeTruthy();
    expect(screen.getByText(/IMF Primary Commodity Price System/)).toBeTruthy();
    expect(screen.getByText(/US\$78\.29 \(14\.96%\) lower than the price above|78\.29 \(14\.96%\) lower than the price above/)).toBeTruthy();
    expect(screen.getByText('For comparison only. Margins and alerts use the price above.')).toBeTruthy();
  });

  it('R30: the last good price stays, marked Outdated', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
    vi.mocked(priceService.list).mockResolvedValue(prices(PriceStatus.Outdated));
    renderRoute('/management/prices');
    expect(await screen.findByText('Outdated')).toBeTruthy();
    expect(screen.getAllByText('LIVE SOURCE').length).toBeGreaterThan(0);
  });

  it('shows the estimate as an estimate, with its rate beside it (R31)', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
    renderRoute('/management/prices');
    expect(await screen.findByText(/About ₦795,821\.47 per tonne, an estimate/)).toBeTruthy();
    expect(screen.getByText(/\(benchmark\)/)).toBeTruthy();
  });

  it('only the owner sees Set price, and only on a commodity with no live source', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: false }));
    const first = renderRoute('/management/prices');
    await screen.findAllByText('MANUAL');
    expect(screen.queryByRole('button', { name: /Set the/ })).toBeNull();
    first.unmount();

    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: true }));
    renderRoute('/management/prices');
    expect(await screen.findByRole('button', { name: 'Set the sesame price' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Set the lithium ore price' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Set the soybeans price' })).toBeNull();
  });

  it('the owner sets a price: the amount is sent as a canonical decimal with its kind', async () => {
    vi.mocked(sessionService.current).mockResolvedValue(makeSession({ isOwner: true }));
    vi.mocked(priceService.set).mockResolvedValue(lithium);
    const user = userEvent.setup();
    renderRoute('/management/prices');
    await user.click(await screen.findByRole('button', { name: 'Set the lithium ore price' }));
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Save price' }));
    expect(await screen.findByText('Enter the price per tonne.')).toBeTruthy();
    await user.type(screen.getByLabelText(/Price per tonne/), '370000.5');
    await user.click(screen.getByRole('button', { name: 'Save price' }));
    await waitFor(() => expect(priceService.set).toHaveBeenCalledWith(Commodity.LithiumOre, { kind: PriceKind.Manual, priceInput: '370000.5' }));
  });
});
