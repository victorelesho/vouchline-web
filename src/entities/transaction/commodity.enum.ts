/** The commodities the backend knows. The backend sends the display name too (`commodityName`). */
export enum Commodity {
  Sesame = 'SESAME',
  Soybeans = 'SOYBEANS',
  LithiumOre = 'LITHIUM_ORE',
}

export const COMMODITY_OPTIONS: { value: Commodity; label: string }[] = [
  { value: Commodity.Sesame, label: 'Sesame' },
  { value: Commodity.Soybeans, label: 'Soybeans' },
  { value: Commodity.LithiumOre, label: 'Lithium ore' },
];
