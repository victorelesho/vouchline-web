import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Direction, PriceKind, PriceStatus, type MarketView } from '../../entities/price/price.interface';
import { sessionService } from '../../entities/session/session.service';
import { Commodity } from '../../entities/transaction/commodity.enum';
import { makeSession } from '../../test/render-route';
import { noMarket } from '../../test/market';
import { SessionProvider, useSession } from '../auth/SessionProvider';
import { AppQueryProvider, createAppQueryClient } from '../query';
import { AppThemeProvider } from '../../theme';
import { MarketPriceCard } from './MarketPriceCard';

vi.mock('../../entities/session/session.service', () => ({ sessionService: { current: vi.fn() } }));

beforeEach(() => {
  vi.mocked(sessionService.current).mockResolvedValue(makeSession());
});

const ngn = (amount: number) => ({ amount, currency: 'NGN' });

/** The real app shows pages only once the session has loaded; this does the same. */
function WhenSignedIn({ children }: { children: ReactNode }) {
  return useSession().session ? <>{children}</> : null;
}

const show = (market: MarketView) =>
  render(
    <AppThemeProvider>
      <AppQueryProvider client={createAppQueryClient()}>
        <SessionProvider>
          <WhenSignedIn>
            <MarketPriceCard market={market} />
          </WhenSignedIn>
        </SessionProvider>
      </AppQueryProvider>
    </AppThemeProvider>,
  );

const priced: MarketView = {
  price: {
    ...noMarket.price,
    status: PriceStatus.Current,
    kind: PriceKind.Simulated,
    label: 'SIMULATED',
    price: ngn(100_000_000),
    basis: 'Per tonne, simulated for testing',
    sourceName: 'Set by Vouchline',
    updatedDateTime: '2026-12-26T05:30:00.000Z',
    commodity: Commodity.Sesame,
  },
  marketPerTonne: ngn(100_000_000),
  marketVsProjectedBasisPoints: 8000,
  projectedVsProcurementBasisPoints: 12_500,
  estimatedMargin: { amount: ngn(2_000_000_000), direction: Direction.Up },
  priceExposure: { marketValue: ngn(8_000_000_000), projectedValue: ngn(10_000_000_000), difference: { amount: ngn(2_000_000_000), direction: Direction.Down } },
};

describe('the market price card on a transaction (README sec. 5)', () => {
  it('R29, R31: shows the label, a benchmark note, and the backend figures with their direction in words', async () => {
    show(priced);
    expect(await screen.findByText('SIMULATED')).toBeTruthy();
    expect(screen.getByText(/A benchmark, not a contract or local price/)).toBeTruthy();
    expect(screen.getByText('80%')).toBeTruthy();
    expect(screen.getByText('₦20,000,000.00 gain')).toBeTruthy();
    expect(screen.getByText('₦20,000,000.00 below projection')).toBeTruthy();
    expect(screen.getByText(/Market value ₦80,000,000\.00 against ₦100,000,000\.00 projected/)).toBeTruthy();
  });

  it('R30: with no price it says unavailable and shows no figure, no label and no zero', async () => {
    show(noMarket);
    expect((await screen.findAllByText(/Unavailable/)).length).toBeGreaterThan(0);
    expect(screen.queryByText(/₦0\.00/)).toBeNull();
    expect(screen.queryByText('MANUAL')).toBeNull();
    expect(screen.queryByText(/Estimated margin/)).toBeNull();
  });

  it('a loss-making margin is shown as a loss, never a negative number', async () => {
    show({ ...priced, estimatedMargin: { amount: ngn(800_000_000), direction: Direction.Down } });
    expect(await screen.findByText('₦8,000,000.00 loss')).toBeTruthy();
  });
});
