import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import { Box, Button, Card, Typography } from '@mui/material';

interface CrashFallbackProps {
  /** Tries the page again without reloading. */
  onRetry?: () => void;
}

/** What someone sees when a screen crashes: calm words and a way out, never a blank page (web.md 7.7). */
export function CrashFallback({ onRetry }: CrashFallbackProps) {
  return (
    <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Card role="alert" sx={{ maxWidth: 480, p: 3.5, display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'flex-start' }}>
        <ErrorOutlinedIcon color="error" fontSize="large" />
        <Typography variant="h1" component="h1">
          Something went wrong
        </Typography>
        <Typography color="text.secondary">
          We have been told about it. You can try again, or go back to the start.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {onRetry ? (
            <Button variant="contained" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
          <Button variant={onRetry ? 'outlined' : 'contained'} onClick={() => window.location.assign('/')}>
            Go to start
          </Button>
        </Box>
      </Card>
    </Box>
  );
}
