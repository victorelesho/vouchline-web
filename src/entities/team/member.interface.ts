import type { MemberStatus } from './member-status.enum';
import type { RoleCode } from './role-code.enum';

export interface Member {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  status: MemberStatus;
  isOwner: boolean;
  _organizationId: string;
  roleCode?: RoleCode;
  roleName?: string;
}

export interface Role {
  code: RoleCode;
  name: string;
  permissions: { permission: string; description: string }[];
}

/** The details of a person to invite, for a team member or an organization owner. */
export interface PersonDetails {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

export interface InviteMember extends PersonDetails {
  roleCode: RoleCode;
}

/** `invitationEmailSent: false` means the person was saved but the email failed: use Resend. */
export interface InvitationResult {
  invitationEmailSent: boolean;
}

export interface MemberInvited extends InvitationResult {
  member: Member;
}

/** The skip/limit shape every admin list uses. */
export interface SkipLimitPage<T> {
  items: T[];
  total: number;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

/** What a list can be asked for besides its page: typed search text and the column to sort by. */
export interface SearchSortParams {
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
