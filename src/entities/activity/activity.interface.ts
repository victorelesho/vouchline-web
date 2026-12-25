import type { ActivityAction } from './activity-action.enum';

export interface PersonRef {
  _userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
}

export interface OrganizationRef {
  _organizationId: string;
  name: string;
}

export interface ActivityEntry {
  _id: string;
  action: ActivityAction;
  /** An instant, ISO 8601 with Z. */
  occurredDateTime: string;
  actor: PersonRef | null;
  organization: OrganizationRef | null;
  /** `null` when the person no longer exists (for example a removed invitation). */
  target: PersonRef | null;
  targetOrganization: OrganizationRef | null;
}
