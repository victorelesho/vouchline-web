import { Box, CircularProgress } from '@mui/material';
import { Navigate, Outlet } from 'react-router-dom';
import { OrganizationDomain } from '../../entities/session/organization-domain.enum';
import { PORTAL_PATH, SIGN_IN_PATH } from './portal-paths';
import { useSession } from './SessionProvider';

function CheckingSession() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }} role="status" aria-label="Loading">
      <CircularProgress />
    </Box>
  );
}

/** Pages for signed-in people only. The backend enforces access too; this only decides what to show. */
export function RequireSignedIn() {
  const { session } = useSession();
  if (session === undefined) return <CheckingSession />;
  if (session === null) return <Navigate to={SIGN_IN_PATH} replace />;
  return <Outlet />;
}

/** Pages for one portal. Someone in another portal is sent to their own. */
export function RequirePortal({ domain }: { domain: OrganizationDomain }) {
  const { session } = useSession();
  if (session === undefined) return <CheckingSession />;
  if (session === null) return <Navigate to={SIGN_IN_PATH} replace />;
  if (session.organization.domain !== domain) {
    return <Navigate to={PORTAL_PATH[session.organization.domain]} replace />;
  }
  return <Outlet />;
}

/** Pages only the Vouchline owner may open (team, organizations, history). */
export function RequireVouchlineOwner() {
  const { session } = useSession();
  if (session === undefined) return <CheckingSession />;
  if (!session || !session.isOwner || session.organization.domain !== OrganizationDomain.Internal) {
    return <Navigate to={PORTAL_PATH[OrganizationDomain.Internal]} replace />;
  }
  return <Outlet />;
}

/** The sign-in family of pages: someone already signed in goes to their portal instead. */
export function RedirectIfSignedIn() {
  const { session } = useSession();
  if (session === undefined) return <CheckingSession />;
  if (session) return <Navigate to={PORTAL_PATH[session.organization.domain]} replace />;
  return <Outlet />;
}
