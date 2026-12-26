import { LinearProgress } from '@mui/material';
import { useIsFetching, useIsMutating } from '../query';

/** A slim bar at the very top of the screen while anything is loading or saving, so a person always knows work is under way. */
export function ActivityBar() {
  const busy = useIsFetching() + useIsMutating() > 0;
  return busy ? <LinearProgress aria-label="Loading" sx={{ position: 'fixed', top: 0, left: 0, right: 0, height: 3, zIndex: 2000, backgroundColor: 'transparent' }} /> : null;
}
