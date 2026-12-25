import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { Box, Card, IconButton, Typography } from '@mui/material';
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
          p: { xs: 2.5, md: 5.5 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        <Logo size={40} tone="onBrand" />
        <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 2, maxWidth: 420 }}>
          <Typography component="p" sx={{ fontSize: 34, lineHeight: 1.25, fontWeight: 650, letterSpacing: '-0.01em' }}>
            Independent monitoring of trade transactions.
          </Typography>
          <Typography sx={{ fontSize: 17, opacity: 0.9 }}>
            Verified records, shared with the investors and investees who need them.
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ display: { xs: 'none', md: 'block' }, opacity: 0.85 }}>
          Accounts are created by invitation only.
        </Typography>
      </Box>
      <Box sx={{ flex: '1 1 60%', display: 'grid', placeItems: 'center', p: { xs: 2, md: 4 }, position: 'relative' }}>
        <IconButton
          aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleMode}
          sx={{ position: 'absolute', top: 8, right: 8 }}
        >
          {mode === 'dark' ? <LightModeOutlinedIcon color="inherit" /> : <DarkModeOutlinedIcon color="inherit" />}
        </IconButton>
        <Card sx={{ width: '100%', maxWidth: 440, p: { xs: 2.5, sm: 3.5 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Box>
            <Typography variant="h1" component="h1">
              {title}
            </Typography>
            {subtitle ? (
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          {children}
        </Card>
      </Box>
    </Box>
  );
}
