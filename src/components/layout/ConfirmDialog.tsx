import { Box, Button } from '@mui/material';
import { ResponsiveDialog } from './ResponsiveDialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before something that cannot be quietly undone, such as cancelling an invitation. */
export function ConfirmDialog({ open, title, text, confirmLabel, busy, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <ResponsiveDialog open={open} onClose={onClose} title={title} description={text} descriptionTone="instruction">
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button onClick={onClose} disabled={busy}>
          Keep
        </Button>
        <Button color="error" variant="outlined" onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </Button>
      </Box>
    </ResponsiveDialog>
  );
}
