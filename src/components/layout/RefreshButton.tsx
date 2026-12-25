import RefreshIcon from '@mui/icons-material/Refresh';
import { IconButton, Tooltip } from '@mui/material';

/** Reloads the list the person is looking at. */
export function RefreshButton({ onClick, busy }: { onClick: () => void; busy?: boolean }) {
  return (
    <Tooltip title="Refresh">
      <span>
        <IconButton aria-label="Refresh" onClick={onClick} disabled={busy}>
          <RefreshIcon />
        </IconButton>
      </span>
    </Tooltip>
  );
}
