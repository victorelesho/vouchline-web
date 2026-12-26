import { PriceStatus, type MarketPrice, type MarketView } from '../entities/price/price.interface';
import { Commodity } from '../entities/transaction/commodity.enum';

/** A commodity with no price yet: what a transaction shows before any price exists (README R30). */
export const unavailablePrice = (commodity: Commodity = Commodity.Sesame, commodityName = 'Sesame'): MarketPrice => ({
  commodity,
  commodityName,
  status: PriceStatus.Unavailable,
  kind: null,
  label: null,
  price: null,
  basis: null,
  sourceName: null,
  observedDate: null,
  updatedDateTime: null,
  estimate: null,
  settable: true,
  history: [],
  crossCheck: null,
});

export const noMarket: MarketView = {
  price: unavailablePrice(),
  marketPerTonne: null,
  marketVsProjectedBasisPoints: null,
  projectedVsProcurementBasisPoints: 12_500,
  estimatedMargin: null,
  priceExposure: null,
};
