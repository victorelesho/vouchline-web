import { SessionCode } from '../../components/http';

/** Why a signed-in person was sent back to sign-in (the machine codes every client handles). */
export const LOST_SESSION_MESSAGE: Record<string, string> = {
  [SessionCode.SignedInElsewhere]: 'You were signed out because your account was signed in on another device.',
  [SessionCode.SessionEnded]: 'You have been signed out. Please sign in again.',
};
