import { http } from '../../components/http';
import type { Commodity } from '../transaction/commodity.enum';
import type { MarketPrice, Prices, SettablePriceKind } from './price.interface';

/** The Prices page: staff read every price; only the owner sets a manual or simulated one. */
export const priceService = {
  list: () => http.get<Prices>('/prices'),
  set: (commodity: Commodity, input: { kind: SettablePriceKind; priceInput: string }) => http.put<MarketPrice>(`/prices/${commodity}`, input),
};
