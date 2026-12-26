import { useSession } from './SessionProvider';

/**
 * Whether the signed-in person holds a permission. It only decides which buttons to show: the backend
 * checks every request again, so a hidden button is never the protection (CLAUDE.md sec. 4).
 */
export function useCan(permission: string): boolean {
  const { session } = useSession();
  return Boolean(session?.permissions.includes(permission));
}

/** Whether the signed-in person is the Vouchline owner, for the actions only the owner may take. */
export function useIsOwner(): boolean {
  const { session } = useSession();
  return Boolean(session?.isOwner);
}
