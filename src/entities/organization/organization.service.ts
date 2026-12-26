import { http } from '../../components/http';
import type { InvitationResult, PersonDetails, SearchSortParams, SkipLimitPage } from '../team/member.interface';
import type { CreateOrganization, ExternalDomain, Organization, OrganizationCreated } from './organization.interface';

export const ORGANIZATION_PAGE_SIZE = 20;

const owner = (id: string) => `/organizations/${id}/owner`;

export const organizationService = {
  list: (params: { skip: number; limit: number; domain?: ExternalDomain } & SearchSortParams) =>
    http.get<SkipLimitPage<Organization>>('/organizations', params),
  create: (input: CreateOrganization) => http.post<OrganizationCreated>('/organizations', input),
  inviteOwner: (id: string, person: PersonDetails) => http.post<OrganizationCreated['organization']['owner']>(owner(id), person),
  resendOwnerInvitation: (id: string) => http.post<InvitationResult>(`${owner(id)}/invitation/resend`),
  cancelOwnerInvitation: (id: string) => http.post<void>(`${owner(id)}/invitation/cancel`),
  deactivateOwner: (id: string) => http.post<void>(`${owner(id)}/deactivate`),
  reactivateOwner: (id: string) => http.post<void>(`${owner(id)}/reactivate`),
};
