import { http } from '../../components/http';
import type { CursorPage } from '../team/member.interface';
import type { ActivityAction } from './activity-action.enum';
import type { ActivityEntry } from './activity.interface';

export const ACTIVITY_PAGE_SIZE = 25;

export interface ActivityFilter {
  _userId?: string;
  action?: ActivityAction;
  /** Typed text: a person's name or email, or an organization's name. */
  search?: string;
  /** Calendar dates (ISO 8601 at 00:00:00.000Z). The backend turns them into business days. */
  fromDate?: string;
  toDate?: string;
}

export const activityService = {
  list: (params: ActivityFilter & { cursor?: string; limit: number }) =>
    http.get<CursorPage<ActivityEntry>>('/activity', params),
};
