import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import {
  alpha,
  Avatar,
  Box,
  ButtonBase,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useThemeMode } from '../../theme';
import { SIGN_IN_PATH } from '../auth/portal-paths';
import { useSession } from '../auth/SessionProvider';
import { Logo } from '../logo/Logo';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

interface AppShellProps {
  nav: NavItem[];
  portalName: string;
  accountPath: string;
}

const SIDE_WIDTH = 232;

/**
 * The frame every signed-in page sits in. Large screens get a brand-colored side
 * menu; phones get a bottom navigation, so the phone web feels like the app (web.md 7.1e).
 */
export function AppShell({ nav, portalName, accountPath }: AppShellProps) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', flexDirection: { xs: 'column', sm: 'row' } }}>
      {phone ? null : <SideMenu nav={nav} />}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <TopBar portalName={portalName} accountPath={accountPath} phone={phone} />
        <Box component="main" sx={{ p: { xs: 2, sm: 3.5 }, pb: { xs: 10, sm: 3.5 }, width: '100%', maxWidth: 1200, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Outlet />
        </Box>
      </Box>
      {phone ? <BottomNav nav={nav} /> : null}
    </Box>
  );
}

/** The brand-colored surface uses a light white overlay for hover and selected, and a bar as a second marker. */
const onBrandItem = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  minHeight: 44,
  px: 1.5,
  borderRadius: 2,
  color: 'common.white',
  textDecoration: 'none',
  fontWeight: 500,
  '&:hover': { backgroundColor: (theme: { palette: { common: { white: string } } }) => alpha(theme.palette.common.white, 0.12) },
  '&[aria-current="page"]': {
    backgroundColor: (theme: { palette: { common: { white: string } } }) => alpha(theme.palette.common.white, 0.22),
    boxShadow: 'inset 3px 0 0 currentColor',
    fontWeight: 600,
  },
} as const;

function SideMenu({ nav }: { nav: NavItem[] }) {
  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        width: SIDE_WIDTH,
        flex: 'none',
        position: 'sticky',
        top: 0,
        height: '100vh',
        bgcolor: 'primary.dark',
        color: 'common.white',
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      }}
    >
      <Box sx={{ px: 1, pt: 0.5, pb: 2.5 }}>
        <Logo size={32} tone="onBrand" />
      </Box>
      {nav.map((item) => (
        <Box key={item.to} component={NavLink} to={item.to} end sx={onBrandItem}>
          {item.icon}
          {item.label}
        </Box>
      ))}
    </Box>
  );
}

function BottomNav({ nav }: { nav: NavItem[] }) {
  return (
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
        justifyContent: 'space-around',
        px: 1,
        pt: 0.5,
        pb: 'max(4px, env(safe-area-inset-bottom))',
      }}
    >
      {nav.map((item) => (
        <Box
          key={item.to}
          component={NavLink}
          to={item.to}
          end
          sx={{ ...onBrandItem, flexDirection: 'column', gap: 0.25, minHeight: 52, minWidth: 64, px: 0.5, fontSize: '0.75rem', justifyContent: 'center', boxShadow: 'none', '&[aria-current="page"]': { ...onBrandItem['&[aria-current="page"]'], boxShadow: 'inset 0 3px 0 currentColor' } }}
        >
          {item.icon}
          {item.label}
        </Box>
      ))}
    </Box>
  );
}

function TopBar({ portalName, accountPath, phone }: { portalName: string; accountPath: string; phone: boolean }) {
  const { session, signOut } = useSession();
  const { mode, toggleMode } = useThemeMode();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (!session) return null;
  const initials = `${session.firstName[0] ?? ''}${session.lastName[0] ?? ''}`.toUpperCase();
  const close = () => setAnchor(null);
  const goAccount = () => {
    close();
    void navigate(accountPath);
  };
  const leave = async () => {
    close();
    await signOut();
    void navigate(SIGN_IN_PATH, { replace: true });
  };
  const person = (
    <Box sx={{ px: 2, py: 1.5 }}>
      <Typography sx={{ fontWeight: 600 }}>
        {session.firstName} {session.lastName}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {session.roleName ?? (session.isOwner ? `${session.organization.name} owner` : session.organization.name)}
      </Typography>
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
        borderBottom: 1,
        borderColor: 'divider',
        pt: 'env(safe-area-inset-top)',
      }}
    >
      {phone ? (
        <Logo size={30} wordmark={false} />
      ) : (
        <Typography color="text.secondary">
          {session.organization.name} · {portalName}
        </Typography>
      )}
      <Box sx={{ flex: 1 }} />
      <IconButton aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleMode}>
        {mode === 'dark' ? <LightModeOutlinedIcon color="inherit" /> : <DarkModeOutlinedIcon color="inherit" />}
      </IconButton>
      <ButtonBase aria-label="Account menu" aria-haspopup="menu" onClick={(event) => setAnchor(event.currentTarget)} sx={{ borderRadius: '50%' }}>
        <Avatar sx={(theme) => ({ width: 36, height: 36, fontSize: '0.8125rem', fontWeight: 700, color: 'primary.main', bgcolor: theme.palette.action.selected })}>{initials}</Avatar>
      </ButtonBase>

      {phone ? (
        <Drawer anchor="bottom" open={Boolean(anchor)} onClose={close}>
          {person}
          <Divider />
          <List sx={{ pb: 'max(8px, env(safe-area-inset-bottom))' }}>
            <ListItemButton onClick={goAccount} sx={{ minHeight: 48 }}>
              <ListItemIcon sx={{ minWidth: 40 }}><KeyOutlinedIcon /></ListItemIcon>
              <ListItemText primary="Change password" />
            </ListItemButton>
            <ListItemButton onClick={() => void leave()} sx={{ minHeight: 48 }}>
              <ListItemIcon sx={{ minWidth: 40 }}><LogoutOutlinedIcon /></ListItemIcon>
              <ListItemText primary="Sign out" />
            </ListItemButton>
          </List>
        </Drawer>
      ) : (
        <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} slotProps={{ list: { 'aria-label': 'Account' } }}>
          {person}
          <Divider />
          <MenuItem onClick={goAccount}>
            <ListItemIcon><KeyOutlinedIcon /></ListItemIcon>
            Change password
          </MenuItem>
          <MenuItem onClick={() => void leave()}>
            <ListItemIcon><LogoutOutlinedIcon /></ListItemIcon>
            Sign out
          </MenuItem>
        </Menu>
      )}
    </Box>
  );
}
