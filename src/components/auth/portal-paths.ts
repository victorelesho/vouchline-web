import { OrganizationDomain } from '../../entities/session/organization-domain.enum';

/** The organization type decides the portal (README, section 4). */
export const PORTAL_PATH: Record<OrganizationDomain, string> = {
  [OrganizationDomain.Internal]: '/management',
  [OrganizationDomain.Investor]: '/investor',
  [OrganizationDomain.Investee]: '/investee',
};

export const SIGN_IN_PATH = '/sign-in';
