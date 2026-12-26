import type { OrganizationDomain } from './organization-domain.enum';

/** What the backend returns after sign-in and on a reload: display data only. */
export interface Session {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  roleName?: string;
  isOwner: boolean;
  organization: { name: string; domain: OrganizationDomain };
  permissions: string[];
  /** An IANA zone from the backend. Used only for showing times. */
  businessTimezone: string;
  /** Digits after the decimal point for each currency, from the backend. Used only for showing and typing amounts. */
  currencyExponents: Record<string, number>;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface CodeAndPassword {
  email: string;
  code: string;
  password: string;
}

export interface PasswordChange {
  currentPassword: string;
  newPassword: string;
}
