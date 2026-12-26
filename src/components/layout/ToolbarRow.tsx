import { Box } from '@mui/material';
import type { ReactNode } from 'react';

/** Filter chips and the refresh button on one line, the button at the right, also on a phone. */
export function ToolbarRow({ children }: { children: ReactNode }) {
  return <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, minWidth: 0 }}>{children}</Box>;
}
