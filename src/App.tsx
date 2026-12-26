import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { createBrowserRouter, Navigate, RouterProvider, type RouteObject } from 'react-router-dom';
import { PORTAL_PATH } from './components/auth/portal-paths';
import { RedirectIfSignedIn, RequirePortal, RequireSignedIn, RequireVouchlineOwner } from './components/auth/guards';
import { SessionProvider, useSession } from './components/auth/SessionProvider';
import { RouteCrash } from './components/error/RouteCrash';
import { AppShell } from './components/layout/AppShell';
import { OrganizationDomain } from './entities/session/organization-domain.enum';

/** Each page is its own chunk, loaded when first visited. */
const lazyPage = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) => async () => ({
  Component: (await load())[name],
});

const SHELL_ICON = { investor: <InboxOutlinedIcon color="inherit" />, queue: <ChecklistOutlinedIcon color="inherit" /> };

function InvestorShell() {
  return <AppShell nav={[{ to: '/investor', label: 'Portfolio', icon: SHELL_ICON.investor }]} portalName="Investor" />;
}
function InvesteeShell() {
  return <AppShell nav={[{ to: '/investee', label: 'Transactions', icon: SHELL_ICON.investor }]} portalName="Investee" />;
}

function Home() {
  const { session } = useSession();
  if (session === undefined) return null;
  return <Navigate to={session ? PORTAL_PATH[session.organization.domain] : '/sign-in'} replace />;
}


export const routes: RouteObject[] = [
  {
    errorElement: <RouteCrash />,
    children: [
      { path: '/', element: <Home /> },
      {
        element: <RedirectIfSignedIn />,
        children: [
          { path: 'sign-in', lazy: lazyPage(() => import('./pages/sign-in/SignInPage'), 'SignInPage') },
          { path: 'forgot-password', lazy: lazyPage(() => import('./pages/forgot-password/ForgotPasswordPage'), 'ForgotPasswordPage') },
        ],
      },
      // Reachable whether or not someone is signed in: the link may be opened in any browser state.
      { path: 'reset-password', lazy: lazyPage(() => import('./pages/reset-password/ResetPasswordPage'), 'ResetPasswordPage') },
      { path: 'accept-invitation', lazy: lazyPage(() => import('./pages/accept-invitation/AcceptInvitationPage'), 'AcceptInvitationPage') },
      {
        element: <RequireSignedIn />,
        children: [
          {
            path: 'management',
            element: <RequirePortal domain={OrganizationDomain.Internal} />,
            children: [
              {
                lazy: lazyPage(() => import('./pages/management/ManagementLayout'), 'ManagementLayout'),
                children: [
                  { index: true, lazy: lazyPage(() => import('./pages/management/dashboard/DashboardPage'), 'DashboardPage') },
                  { path: 'transactions', lazy: lazyPage(() => import('./pages/management/transactions/TransactionsPage'), 'TransactionsPage') },
                  { path: 'transactions/:id', lazy: lazyPage(() => import('./pages/management/transactions/TransactionDetailPage'), 'TransactionDetailPage') },
                  { path: 'prices', lazy: lazyPage(() => import('./pages/management/prices/PricesPage'), 'PricesPage') },
                  { path: 'work-queue', lazy: lazyPage(() => import('./pages/management/work-queue/WorkQueuePage'), 'WorkQueuePage') },
                  {
                    element: <RequireVouchlineOwner />,
                    children: [
                      { path: 'team', lazy: lazyPage(() => import('./pages/management/team/TeamPage'), 'TeamPage') },
                      { path: 'organizations', lazy: lazyPage(() => import('./pages/management/organizations/OrganizationsPage'), 'OrganizationsPage') },
                      { path: 'history', lazy: lazyPage(() => import('./pages/management/history/HistoryPage'), 'HistoryPage') },
                    ],
                  },
                ],
              },
            ],
          },
          {
            path: 'investor',
            element: <RequirePortal domain={OrganizationDomain.Investor} />,
            children: [
              {
                element: <InvestorShell />,
                children: [
                  { index: true, lazy: lazyPage(() => import('./pages/investor/InvestorHomePage'), 'InvestorHomePage') },
                  { path: 'transactions/:id', lazy: lazyPage(() => import('./pages/investor/InvestorTransactionPage'), 'InvestorTransactionPage') },
                ],
              },
            ],
          },
          {
            path: 'investee',
            element: <RequirePortal domain={OrganizationDomain.Investee} />,
            children: [
              {
                element: <InvesteeShell />,
                children: [
                  { index: true, lazy: lazyPage(() => import('./pages/investee/InvesteeHomePage'), 'InvesteeHomePage') },
                  { path: 'transactions/:id', lazy: lazyPage(() => import('./pages/investee/InvesteeTransactionPage'), 'InvesteeTransactionPage') },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];

const router = createBrowserRouter(routes);

/** Placed inside the providers so every page can read the session. */
export function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}
