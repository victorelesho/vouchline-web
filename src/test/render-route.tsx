import type { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from '../App';
import { SessionProvider } from '../components/auth/SessionProvider';
import { createAppQueryClient, AppQueryProvider } from '../components/query';
import { OrganizationDomain } from '../entities/session/organization-domain.enum';
import type { Session } from '../entities/session/session.interface';
import { AppThemeProvider } from '../theme';

export function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    firstName: 'Ada',
    lastName: 'Obi',
    email: 'ada@example.com',
    isOwner: true,
    organization: { name: 'Vouchline', domain: OrganizationDomain.Internal },
    permissions: [],
    businessTimezone: 'Africa/Lagos',
    currencyExponents: { NGN: 2, USD: 2 },
    ...overrides,
  };
}

/** Renders the real routes in memory, with the real providers. Only the backend calls are mocked by each test. */
export function renderRoute(path: string, client: QueryClient = createAppQueryClient()) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <AppThemeProvider>
      <AppQueryProvider client={client}>
        <SessionProvider>
          <RouterProvider router={router} />
        </SessionProvider>
      </AppQueryProvider>
    </AppThemeProvider>,
  );
  return { router, ...view };
}
