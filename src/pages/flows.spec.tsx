import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../components/http';
import { OrganizationDomain } from '../entities/session/organization-domain.enum';
import { sessionService } from '../entities/session/session.service';
import { makeSession, renderRoute } from '../test/render-route';

const lost = vi.hoisted(() => ({ handler: undefined as ((code: string) => void) | undefined }));
vi.mock('../components/http/http-client', async (original) => {
  const actual = await original<typeof import('../components/http/http-client')>();
  return {
    ...actual,
    setSessionLostHandler: (handler: ((code: string) => void) | undefined) => {
      lost.handler = handler;
      actual.setSessionLostHandler(handler);
    },
  };
});
const emptyPortal = vi.hoisted(() => ({
  summary: async () => ({ transactionCount: 0, totals: { deployed: { amount: 0, currency: 'NGN' }, repaid: { amount: 0, currency: 'NGN' }, outstanding: { amount: 0, currency: 'NGN' } } }),
  list: async () => ({ items: [], total: 0 }),
  get: async () => undefined,
}));
vi.mock('../entities/portal/portal.service', () => ({ portfolioService: emptyPortal, myTransactionsService: emptyPortal }));
vi.mock('../entities/session/session.service', () => ({
  sessionService: {
    current: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    acceptInvitation: vi.fn(),
    requestResetCode: vi.fn(),
    resetPassword: vi.fn(),
    changePassword: vi.fn(),
  },
}));
vi.mock('../entities/client-report/client-report.service', () => ({ clientReportService: { send: vi.fn() } }));

const service = vi.mocked(sessionService);

beforeEach(() => {
  vi.resetAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('R43: sign-in and the three portals', () => {
  it('sends a signed-out visitor to sign-in', async () => {
    service.current.mockResolvedValue(null);
    const { router } = renderRoute('/management');
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(router.state.location.pathname).toBe('/sign-in');
  });

  // The portal pages load the data grid on first use, which is slow in the test browser.
  it('signs in and opens the investee portal for an investee user', { timeout: 30_000 }, async () => {
    service.current.mockResolvedValue(null);
    service.signIn.mockResolvedValue(
      makeSession({ isOwner: true, organization: { name: 'Acme', domain: OrganizationDomain.Investee } }),
    );
    const user = userEvent.setup();
    const { router } = renderRoute('/sign-in');
    await user.type(await screen.findByLabelText(/Email/), 'x@acme.com');
    await user.type(screen.getByLabelText(/^Password/), 'a-long-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/investee'));
    expect(service.signIn).toHaveBeenCalledWith({ email: 'x@acme.com', password: 'a-long-password' });
  });

  it('R44: shows one message for a wrong email or password', async () => {
    service.current.mockResolvedValue(null);
    service.signIn.mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'x', undefined));
    const user = userEvent.setup();
    renderRoute('/sign-in');
    await user.type(await screen.findByLabelText(/Email/), 'x@acme.com');
    await user.type(screen.getByLabelText(/^Password/), 'whatever');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('The email or password is not correct.')).toBeTruthy();
  });

  it('keeps an investor out of the Vouchline portal', async () => {
    service.current.mockResolvedValue(
      makeSession({ organization: { name: 'Fund', domain: OrganizationDomain.Investor } }),
    );
    const { router } = renderRoute('/management/team');
    await waitFor(() => expect(router.state.location.pathname).toBe('/investor'));
  });

  it('shows team, organizations and history to the Vouchline owner only', async () => {
    service.current.mockResolvedValue(makeSession({ isOwner: false, roleName: 'Reviewer' }));
    const { router } = renderRoute('/management/team');
    await waitFor(() => expect(router.state.location.pathname).toBe('/management'));
    await screen.findByRole('heading', { name: /Welcome/ });
    expect(screen.queryByRole('link', { name: 'Team' })).toBeNull();
  });
});

describe('R52: the emailed link carries the email and code after the #', () => {
  it('fills the form from the link and removes the values from the address bar', async () => {
    service.current.mockResolvedValue(null);
    service.acceptInvitation.mockResolvedValue(undefined);
    window.history.replaceState(null, '', '/accept-invitation#email=new%40vouchline.com&code=ABCDE-12345');
    const user = userEvent.setup();
    const { router } = renderRoute('/accept-invitation');
    await screen.findByRole('heading', { name: 'Welcome to Vouchline' });
    expect(window.location.hash).toBe('');
    await user.type(screen.getByLabelText(/^New password/), 'a-very-long-password');
    await user.type(screen.getByLabelText(/^Confirm password/), 'a-very-long-password');
    await user.click(screen.getByRole('button', { name: 'Activate account' }));
    await waitFor(() => expect(service.acceptInvitation).toHaveBeenCalled());
    expect(service.acceptInvitation.mock.calls[0]?.[0]).toEqual({
      email: 'new@vouchline.com',
      code: 'ABCDE-12345',
      password: 'a-very-long-password',
    });
    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'));
  });

  it('R49: blocks a short password before asking the server', async () => {
    service.current.mockResolvedValue(null);
    window.history.replaceState(null, '', '/accept-invitation#email=a%40b.com&code=XXXXX-YYYYY');
    const user = userEvent.setup();
    renderRoute('/accept-invitation');
    await user.type(await screen.findByLabelText(/^New password/), 'short');
    await user.type(screen.getByLabelText(/^Confirm password/), 'short');
    await user.click(screen.getByRole('button', { name: 'Activate account' }));
    expect(await screen.findByText(/at least 6 characters/i)).toBeTruthy();
    expect(service.acceptInvitation).not.toHaveBeenCalled();
  });

  it('asks for the email and code by hand when the link is cut short', async () => {
    service.current.mockResolvedValue(null);
    renderRoute('/accept-invitation');
    expect(await screen.findByText(/link is incomplete/i)).toBeTruthy();
    expect(screen.getByLabelText(/Invitation code/)).toBeTruthy();
  });
});

describe('R48: a session replaced on another device returns the person to sign-in with a reason', () => {
  it('shows the signed-in-on-another-device message', async () => {
    service.current.mockResolvedValue(makeSession());
    const { router } = renderRoute('/management');
    await screen.findByRole('heading', { name: /Welcome/ });
    act(() => lost.handler?.('SESSION_SIGNED_IN_ELSEWHERE'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'));
    expect(await screen.findByText(/signed in on another device/i)).toBeTruthy();
  });
});

describe('web.md 7.1c: password fields', () => {
  it('can show and hide what was typed', async () => {
    service.current.mockResolvedValue(null);
    const user = userEvent.setup();
    renderRoute('/sign-in');
    const input = (await screen.findByLabelText(/^Password/)) as HTMLInputElement;
    await user.type(input, 'secret-pass');
    expect(input.type).toBe('password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input.type).toBe('password');
  });
});
