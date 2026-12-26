import { http } from '../../components/http';
import type {
  InvitationResult,
  InviteMember,
  Member,
  MemberInvited,
  Role,
  SearchSortParams,
  SkipLimitPage,
} from './member.interface';
import type { MemberStatus } from './member-status.enum';
import type { RoleCode } from './role-code.enum';

export const TEAM_PAGE_SIZE = 20;

export const teamService = {
  list: (params: { skip: number; limit: number; status?: MemberStatus } & SearchSortParams) =>
    http.get<SkipLimitPage<Member>>('/team', params),
  roles: () => http.get<Role[]>('/team/roles'),
  invite: (input: InviteMember) => http.post<MemberInvited>('/team/members', input),
  resend: (id: string) => http.post<InvitationResult>(`/team/members/${id}/invitation/resend`),
  cancelInvitation: (id: string) => http.post<void>(`/team/members/${id}/invitation/cancel`),
  changeRole: (id: string, roleCode: RoleCode) => http.patch<Member>(`/team/members/${id}/role`, { roleCode }),
  deactivate: (id: string) => http.post<void>(`/team/members/${id}/deactivate`),
  reactivate: (id: string) => http.post<void>(`/team/members/${id}/reactivate`),
};
