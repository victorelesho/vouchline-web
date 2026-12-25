import type { Member, PersonDetails } from '../team/member.interface';

export enum ExternalDomain {
  Investor = 'INVESTOR',
  Investee = 'INVESTEE',
}

export interface Organization {
  _id: string;
  name: string;
  domain: ExternalDomain;
  status: string;
  createdAt: string;
  /** `null` after a cancelled invitation, until a new owner is invited. */
  owner: Member | null;
}

export interface CreateOrganization {
  name: string;
  domain: ExternalDomain;
  owner: PersonDetails;
}

export interface OrganizationCreated {
  organization: Organization;
  invitationEmailSent: boolean;
}
