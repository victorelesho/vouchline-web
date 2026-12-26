import type { Money } from '../money/money.interface';
import type { Commodity } from '../transaction/commodity.enum';

/** README R30: a price is current, the last good one marked outdated, or unavailable. Never zero. */
export enum PriceStatus {
  Current = 'CURRENT',
  Outdated = 'OUTDATED',
  Unavailable = 'UNAVAILABLE',
}

/** README R29: where a price comes from. */
export enum PriceKind {
  LiveSource = 'LIVE_SOURCE',
  Manual = 'MANUAL',
  Simulated = 'SIMULATED',
}

/** The kinds a person may set by hand. */
export type SettablePriceKind = PriceKind.Manual | PriceKind.Simulated;

/** What a second source reports, shown beside the price in use. For comparison only. */
export interface CrossCheck {
  sourceName: string;
  basis: string;
  price: Money;
  /** A calendar date: the first day of the month this source's price is for. */
  observedDate: string;
  updatedDateTime: string;
  status: PriceStatus;
  /** This source against the price in use: the size, which way, and the size as basis points of the price in use. Null when they cannot be compared. */
  difference: { amount: Money; direction: 'UP' | 'DOWN' | 'NONE'; basisPoints: number } | null;
}

/** The exchange rate behind a converted price. */
export interface Rate {
  from: string;
  to: string;
  /** As the source wrote it, for example "1520.31". */
  rateText: string;
  sourceName: string;
  sourceUpdatedDateTime: string;
  fetchedDateTime: string;
  status: PriceStatus;
}

/** One point of the price history: a period and the price per tonne for it. */
export interface PricePoint {
  /** A calendar date: the first day of the month for a monthly price, the day it was set for a manual one. */
  observedDate: string;
  price: Money;
  kind: PriceKind;
  label: string;
}

export interface MarketPrice {
  commodity: Commodity;
  commodityName: string;
  status: PriceStatus;
  kind: PriceKind | null;
  /** `LIVE SOURCE`, `MANUAL` or `SIMULATED`; null only while unavailable. */
  label: string | null;
  /** Per tonne, in the currency the source quotes. */
  price: Money | null;
  basis: string | null;
  sourceName: string | null;
  /** A calendar date: the first day of the month a monthly price is for. */
  observedDate: string | null;
  updatedDateTime: string | null;
  /** The same price in naira, when the source quotes another currency. An estimate that carries its rate. */
  estimate: { price: Money; rate: Rate } | null;
  /** Whether a person may set this price (a commodity with no live source). */
  settable: boolean;
  /** Recent history, oldest first. Empty until there is any. */
  history: PricePoint[];
  /** A second source's price for comparison, when there is one. */
  crossCheck: CrossCheck | null;
}

export interface Prices {
  prices: MarketPrice[];
  rate: Rate | null;
}

export enum Direction {
  Up = 'UP',
  Down = 'DOWN',
  None = 'NONE',
}

/** A difference that can go either way: a size and a direction. */
export interface Difference {
  amount: Money;
  direction: Direction;
}

/** What the market price says about one transaction, worked out by the backend (README sec. 5). */
export interface MarketView {
  price: MarketPrice;
  marketPerTonne: Money | null;
  marketVsProjectedBasisPoints: number | null;
  projectedVsProcurementBasisPoints: number;
  estimatedMargin: Difference | null;
  priceExposure: { marketValue: Money; projectedValue: Money; difference: Difference } | null;
}
