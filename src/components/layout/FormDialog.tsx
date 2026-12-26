import { Alert, Box, Button } from '@mui/material';
import type { FormEventHandler, ReactNode } from 'react';
import { ResponsiveDialog } from './ResponsiveDialog';

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  descriptionTone?: 'context' | 'instruction';
  submitLabel: string;
  busyLabel?: string;
  busy: boolean;
  size?: 'xs' | 'sm' | 'md';
  /** A failure from the backend, shown above the fields. */
  error: string | null;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

/** The dialog every form uses: fields, then Cancel and the main action. A bottom sheet on a phone. */
export function FormDialog({ open, onClose, title, description, descriptionTone, size, submitLabel, busyLabel, busy, error, onSubmit, children }: FormDialogProps) {
  return (
    <ResponsiveDialog open={open} onClose={onClose} title={title} description={description} descriptionTone={descriptionTone} size={size}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {children}
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={busy}>
            {busy ? (busyLabel ?? 'Saving…') : submitLabel}
          </Button>
        </Box>
      </Box>
    </ResponsiveDialog>
  );
}
