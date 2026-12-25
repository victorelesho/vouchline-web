import { ApiError, http } from '../../components/http';
import type { CodeAndPassword, Credentials, PasswordChange, Session } from './session.interface';

export const sessionService = {
  /** The signed-in person, or `null` when nobody is signed in. */
  async current(): Promise<Session | null> {
    try {
      return await http.get<Session>('/auth/session');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  signIn: (credentials: Credentials) => http.post<Session>('/auth/login', credentials),
  signOut: () => http.post<void>('/auth/logout'),
  /** R43, R52: the emailed code plus the password the person chooses. */
  acceptInvitation: (input: CodeAndPassword) => http.post<void>('/auth/invitation/accept', input),
  /** R44: the answer is the same whether or not the account exists. */
  requestResetCode: (email: string) => http.post<void>('/auth/password/forgot', { email }),
  resetPassword: (input: CodeAndPassword) => http.post<void>('/auth/password/reset', input),
  /** R46: signs out the other devices and keeps this one. */
  changePassword: (input: PasswordChange) => http.post<Session>('/auth/password/change', input),
};
