import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setSessionLostHandler } from '../http';
import { useQuery, useQueryClient } from '../query';
import { sessionService } from '../../entities/session/session.service';
import type { Credentials, Session } from '../../entities/session/session.interface';

const SESSION_KEY = ['session'] as const;

interface SessionValue {
  /** The signed-in person; `null` when signed out; `undefined` while it is still being checked. */
  session: Session | null | undefined;
  /** Why the person was sent back to sign-in (a machine code), until they read it. */
  lostCode: string | null;
  clearLostCode: () => void;
  signIn: (credentials: Credentials) => Promise<Session>;
  signOut: () => Promise<void>;
  /** For a call that returns a fresh session, such as a password change. */
  replaceSession: (session: Session) => void;
}

const SessionContext = createContext<SessionValue | null>(null);

/**
 * Who is signed in. The backend holds the session in a cookie; the app keeps only
 * the display data it returns, in memory (web.md 7.4). Permissions drive what is
 * shown, and the backend enforces them.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [lostCode, setLostCode] = useState<string | null>(null);
  const query = useQuery({
    queryKey: SESSION_KEY,
    queryFn: sessionService.current,
    staleTime: Infinity,
    retry: false,
  });

  const forget = useCallback(() => {
    // Everything cached belongs to the person who is gone.
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== SESSION_KEY[0] });
    queryClient.setQueryData(SESSION_KEY, null);
  }, [queryClient]);

  useEffect(() => {
    // Any request that finds the session ended returns the person to sign-in.
    setSessionLostHandler((code) => {
      setLostCode(code);
      forget();
    });
    return () => setSessionLostHandler(undefined);
  }, [forget]);

  const signIn = useCallback(
    async (credentials: Credentials) => {
      const session = await sessionService.signIn(credentials);
      queryClient.setQueryData(SESSION_KEY, session);
      setLostCode(null);
      return session;
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    try {
      await sessionService.signOut();
    } finally {
      forget();
    }
  }, [forget]);

  const replaceSession = useCallback((session: Session) => queryClient.setQueryData(SESSION_KEY, session), [queryClient]);
  const clearLostCode = useCallback(() => setLostCode(null), []);

  const session = query.isPending ? undefined : (query.data ?? null);
  const value = useMemo<SessionValue>(
    () => ({ session, lostCode, clearLostCode, signIn, signOut, replaceSession }),
    [session, lostCode, clearLostCode, signIn, signOut, replaceSession],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider.');
  return value;
}
