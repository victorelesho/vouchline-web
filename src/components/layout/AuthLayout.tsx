import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { Box, IconButton, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useThemeMode } from '../../theme';
import { Logo } from '../logo/Logo';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** The frame for every page that does not need a sign-in: a brand panel and one card. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { mode, toggleMode } = useThemeMode();
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
      <Box
        sx={{
          flex: { md: '1 1 40%' },
          bgcolor: 'primary.dark',
          color: 'common.white',
          p: { xs: 2.5, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        <Logo size={40} tone="onBrand" />
        <Typography component="p" sx={{ display: { xs: 'none', md: 'block' }, fontSize: '1.625rem', lineHeight: 1.3, fontWeight: 700, letterSpacing: '-0.01em', maxWidth: 380 }}>
          Independent monitoring of trade transactions.
          <Typography component="span" sx={{ display: 'block', mt: 1.5, fontSize: '0.9375rem', fontWeight: 500, opacity: 0.85, letterSpacing: 0 }}>
            Verified records, shared with the investors and investees who rely on them.
          </Typography>
        </Typography>
        <Typography variant="body2" sx={{ display: { xs: 'none', md: 'block' }, opacity: 0.8 }}>
          Accounts are created by invitation only.
        </Typography>
      </Box>
      <Box sx={{ flex: '1 1 60%', display: 'grid', placeItems: 'center', p: { xs: 2, md: 4 }, position: 'relative' }}>
        <IconButton
          aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleMode}
          sx={(theme) => ({ position: 'absolute', top: 8, right: 8, color: theme.palette.mode === 'dark' ? theme.palette.text.primary : theme.palette.common.black })}
        >
          {mode === 'dark' ? <LightModeIcon color="inherit" /> : <DarkModeIcon color="inherit" />}
        </IconButton>
        <Box sx={{ width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Box>
            <Typography variant="h1" component="h1">
              {title}
            </Typography>
            {subtitle ? (
              <Typography color="textSecondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
