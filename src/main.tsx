import { CssBaseline } from '@mui/material';
import '@fontsource-variable/nunito';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppErrorBoundary } from './components/error/AppErrorBoundary';
import { AppQueryProvider } from './components/query';
import { ToastHost } from './components/toast';
import { AppThemeProvider } from './theme';

const root = document.getElementById('root');
if (!root) throw new Error('The page has no root element.');

createRoot(root).render(
  <StrictMode>
    <AppThemeProvider>
      <CssBaseline />
      <AppErrorBoundary>
        <AppQueryProvider>
          <App />
          <ToastHost />
        </AppQueryProvider>
      </AppErrorBoundary>
    </AppThemeProvider>
  </StrictMode>,
);
