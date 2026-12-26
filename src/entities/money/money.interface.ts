/** Money as the backend sends it: an integer in the currency's minor unit plus its ISO 4217 code (CLAUDE.md sec. 5.9). */
export interface Money {
  amount: number;
  currency: string;
}

/** Deployed, repaid and outstanding, always calculated by the backend (R16, R19). */
export interface Exposure {
  deployed: Money;
  repaid: Money;
  outstanding: Money;
}

/** A volume as the backend sends it: whole kilograms. */
export interface Volume {
  quantity: number;
  unit: 'KILOGRAM';
}

/** The unit a person picks when typing a volume. The backend converts it to kilograms. */
export enum VolumeInputUnit {
  Tonne = 'TONNE',
  Kilogram = 'KILOGRAM',
}
