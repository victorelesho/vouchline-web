import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import NotificationsIcon from '@mui/icons-material/Notifications';
import {
  alpha,
  Avatar,
  Badge,
  Box,
  ButtonBase,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { OrganizationDomain } from '../../entities/session/organization-domain.enum';
import { SIGN_IN_PATH } from '../auth/portal-paths';
import { useSession } from '../auth/SessionProvider';
import { ChangePasswordDialog } from '../../pages/account/ChangePasswordDialog';
import { ActivityBar } from './ActivityBar';
import { ThemeSwitch } from './ThemeSwitch';
import { Logo } from '../logo/Logo';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

/** A bell in the top bar that shows how many things wait and opens the page that lists them. */
export interface BellLink {
  to: string;
  count: number | undefined;
  label: string;
}

interface AppShellProps {
  nav: NavItem[];
  bell?: BellLink;
}

const SIDE_WIDTH = 232;

/** The top bar's icon buttons: true black on the light theme, the normal text color on the dark one. */
const topIconSx = (theme: { palette: { mode: string; text: { primary: string }; common: { black: string } } }) => ({ color: theme.palette.mode === 'dark' ? theme.palette.text.primary : theme.palette.common.black });

/**
 * The frame every signed-in page sits in. Large screens get a brand-colored side
 * menu; phones get a bottom navigation, so the phone web feels like the app (web.md 7.1e).
 */
export function AppShell({ nav, bell }: AppShellProps) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  // A page opened from the menu starts at its top. On a large screen the content area scrolls inside the shell; on a phone the page itself does.
  useLayoutEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  }, [pathname]);
  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, minHeight: '100vh', height: { sm: '100vh' }, overflow: { sm: 'hidden' } }}>
      <ActivityBar />
      {phone ? null : <SideMenu nav={nav} />}
      <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <TopBar phone={phone} bell={bell} />
        <Box component="main" ref={mainRef} sx={{ flex: 1, minHeight: 0, overflow: { sm: 'auto' }, p: { xs: 2, sm: 4 }, pb: { xs: 12, sm: 4 }, width: '100%', maxWidth: 1360, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Outlet />
        </Box>
      </Box>
      {phone ? <BottomNav nav={nav} /> : null}
    </Box>
  );
}

/** An item is active on its own page and on the pages inside it, except the one that is the parent of the others (the dashboard), which is active only on itself. */
function isExactOnly(item: NavItem, nav: NavItem[]): boolean {
  return nav.some((other) => other !== item && other.to.startsWith(`${item.to}/`));
}

/** The brand-colored surface uses a light white overlay for hover and selected, and a bar as a second marker. */
const onBrandItem = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  minHeight: 44,
  px: 1.5,
  borderRadius: 1,
  color: 'common.white',
  textDecoration: 'none',
  fontWeight: 500,
  opacity: 0.82,
  fontSize: '0.875rem',
  '&:hover': { opacity: 1, backgroundColor: (theme: { palette: { common: { white: string } } }) => alpha(theme.palette.common.white, 0.08) },
  // The current page is brighter and bolder, on a soft white wash.
  '&[aria-current="page"]': {
    opacity: 1,
    backgroundColor: (theme: { palette: { common: { white: string } } }) => alpha(theme.palette.common.white, 0.14),
    fontWeight: 600,
  },
} as const;

/** A hairline on the brand surface, to set one block of the menu apart from the next. */
const brandDivider = (theme: { palette: { common: { white: string } } }) => `1px solid ${alpha(theme.palette.common.white, 0.14)}`;

function SideMenu({ nav }: { nav: NavItem[] }) {
  const { session, signOut } = useSession();
  const navigate = useNavigate();
  const initials = session ? `${session.firstName[0] ?? ''}${session.lastName[0] ?? ''}`.toUpperCase() : '';
  const leave = async () => {
    await signOut();
    void navigate(SIGN_IN_PATH, { replace: true });
  };

  return (
    <Box
      sx={{
        width: SIDE_WIDTH,
        flex: 'none',
        position: 'sticky',
        top: 0,
        height: '100vh',
        bgcolor: 'primary.dark',
        color: 'common.white',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ px: 2.5, display: 'flex', alignItems: 'center', minHeight: 64, borderBottom: brandDivider }}>
        <Logo size={30} tone="onBrand" />
      </Box>

      <Box component="nav" aria-label="Main" sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {nav.map((item) => (
          <Box key={item.to} component={NavLink} to={item.to} end={isExactOnly(item, nav)} sx={onBrandItem}>
            {item.icon}
            {item.label}
          </Box>
        ))}
      </Box>

      {session ? (
        <Box sx={{ p: 1.5, borderTop: brandDivider, display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar sx={(theme) => ({ width: 36, height: 36, fontSize: '0.8125rem', fontWeight: 600, color: 'common.white', bgcolor: alpha(theme.palette.common.white, 0.18) })}>{initials}</Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.3 }}>
              {session.firstName} {session.lastName}
            </Typography>
            <Typography noWrap sx={{ fontSize: '0.75rem', opacity: 0.75 }} title={session.email}>
              {session.email}
            </Typography>
          </Box>
          <Tooltip title="Sign out">
            <IconButton aria-label="Sign out" onClick={() => void leave()} sx={{ color: 'common.white', opacity: 0.85, '&:hover': { opacity: 1 } }}>
              <LogoutOutlinedIcon color="inherit" />
            </IconButton>
          </Tooltip>
        </Box>
      ) : null}
    </Box>
  );
}

const BOTTOM_TABS = 5;

/** The phone's main navigation. Up to five tabs fit; with more, the first four show and "More" opens the rest in a sheet. */
function BottomNav({ nav }: { nav: NavItem[] }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const overflow = nav.length > BOTTOM_TABS;
  const tabs = overflow ? nav.slice(0, BOTTOM_TABS - 1) : nav;
  const rest = overflow ? nav.slice(BOTTOM_TABS - 1) : [];
  const moreCurrent = rest.some((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));
  // A tab is an icon over a short label, with room around both so neighbouring tabs never touch.
  const tabSx = { ...onBrandItem, flex: 1, flexDirection: 'column', gap: 0.5, minHeight: 56, minWidth: 0, px: 0.25, py: 1, fontSize: '0.6875rem', lineHeight: 1.2, justifyContent: 'center', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;
  return (
    <>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1100,
          bgcolor: 'primary.dark',
          color: 'common.white',
          display: 'flex',
          gap: 0.5,
          px: 1,
          pt: 1,
          pb: 'max(8px, env(safe-area-inset-bottom))',
        }}
      >
        {tabs.map((item) => (
          <Box key={item.to} component={NavLink} to={item.to} end={isExactOnly(item, nav)} sx={tabSx}>
            {item.icon}
            {item.label}
          </Box>
        ))}
        {overflow ? (
          <Box
            component="button"
            type="button"
            aria-haspopup="dialog"
            aria-current={moreCurrent ? 'page' : undefined}
            onClick={() => setMoreOpen(true)}
            sx={{ ...tabSx, border: 'none', background: 'none', fontFamily: 'inherit', cursor: 'pointer' }}
          >
            <MoreHorizIcon color="inherit" />
            More
          </Box>
        ) : null}
      </Box>
      <Drawer anchor="bottom" open={moreOpen} onClose={() => setMoreOpen(false)} aria-label="More" slotProps={{ paper: { sx: { borderRadius: '16px 16px 0 0', pb: 'max(8px, env(safe-area-inset-bottom))' } } }}>
        <List aria-label="More pages" sx={{ p: 1.5 }}>
          {rest.map((item) => (
            <ListItemButton key={item.to} component={NavLink} to={item.to} end={isExactOnly(item, nav)} onClick={() => setMoreOpen(false)} sx={{ minHeight: 48, borderRadius: 1 }}>
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </>
  );
}

/** Who the signed-in person is to the platform, in the words the app uses for them. */
function describeStanding(session: { isOwner: boolean; organization: { domain: OrganizationDomain } }): string {
  if (session.organization.domain === OrganizationDomain.Investor) return 'Investor';
  if (session.organization.domain === OrganizationDomain.Investee) return 'Investee';
  return session.isOwner ? 'Vouchline Owner' : 'Staff';
}

function TopBar({ phone, bell }: { phone: boolean; bell?: BellLink }) {
  const { session, signOut } = useSession();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [changing, setChanging] = useState(false);
  if (!session) return null;
  const initials = `${session.firstName[0] ?? ''}${session.lastName[0] ?? ''}`.toUpperCase();
  const close = () => setAnchor(null);
  const goAccount = () => {
    close();
    setChanging(true);
  };
  const leave = async () => {
    close();
    await signOut();
    void navigate(SIGN_IN_PATH, { replace: true });
  };
  const person = (
    <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Avatar sx={(theme) => ({ width: 40, height: 40, fontSize: '0.875rem', fontWeight: 600, color: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.12) })}>{initials}</Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap sx={{ fontWeight: 600 }}>
          {session.firstName} {session.lastName}
        </Typography>
        <Typography noWrap color="textSecondary" sx={{ fontSize: '0.8125rem' }}>
          {session.roleName ?? (session.isOwner ? `${session.organization.name} owner` : session.organization.name)}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: { xs: 1.5, sm: 2.5 },
        minHeight: 60,
        bgcolor: 'background.paper',
        boxShadow: (theme) => `0 1px 0 ${alpha(theme.palette.text.primary, 0.05)}`,
        pt: 'env(safe-area-inset-top)',
      }}
    >
      {phone ? <Logo size={30} wordmark={false} /> : null}
      <Typography noWrap sx={{ fontWeight: 600, minWidth: 0 }}>
        {session.organization.name}
      </Typography>
      <Chip
        size="small"
        label={describeStanding(session)}
        sx={(theme) => ({
          flexShrink: 0,
          height: 26,
          fontWeight: 600,
          color: 'primary.main',
          backgroundColor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.1),
        })}
      />
      <Box sx={{ flex: 1 }} />
      {bell ? (
        <Tooltip title={bell.label}>
          <IconButton component={NavLink} to={bell.to} sx={topIconSx} aria-label={bell.count ? `${bell.label}, ${bell.count} waiting` : bell.label}>
            <Badge badgeContent={bell.count} max={99} color="error">
              <NotificationsIcon color="inherit" />
            </Badge>
          </IconButton>
        </Tooltip>
      ) : null}
      <ThemeSwitch sx={topIconSx} />
      <ButtonBase aria-label="Account menu" aria-haspopup="menu" onClick={(event) => setAnchor(event.currentTarget)} sx={{ borderRadius: '50%' }}>
        <Avatar sx={(theme) => ({ width: 36, height: 36, fontSize: '0.8125rem', fontWeight: 600, color: 'primary.main', bgcolor: theme.palette.action.selected })}>{initials}</Avatar>
      </ButtonBase>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          list: { 'aria-label': 'Account', sx: { py: 0.5 } },
          paper: { sx: { mt: 1, width: 'min(280px, calc(100vw - 24px))', borderRadius: 2 } },
        }}
      >
        {person}
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={goAccount} sx={{ minHeight: 44, mx: 0.5, borderRadius: 1 }}>
          <ListItemIcon><KeyOutlinedIcon /></ListItemIcon>
          Change password
        </MenuItem>
        <MenuItem onClick={() => void leave()} sx={{ minHeight: 44, mx: 0.5, borderRadius: 1 }}>
          <ListItemIcon><LogoutOutlinedIcon /></ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>
      <ChangePasswordDialog open={changing} onClose={() => setChanging(false)} />
    </Box>
  );
}
