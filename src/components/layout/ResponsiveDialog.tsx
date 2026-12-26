import CloseIcon from '@mui/icons-material/Close';
import { Box, Dialog, DialogContent, Drawer, IconButton, Typography, useMediaQuery, useTheme } from '@mui/material';
import type { ReactNode } from 'react';

interface ResponsiveDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** "context" (the default) says what this is, in secondary text. "instruction" says what to do or what will happen, in primary text. */
  descriptionTone?: 'context' | 'instruction';
  /** How wide the dialog is on a large screen. Forms with many fields and file viewers use a wider one. */
  size?: 'xs' | 'sm' | 'md';
  children: ReactNode;
}

/** A dialog on a large screen and a bottom sheet on a phone (web.md 7.1e). */
export function ResponsiveDialog({ open, onClose, title, description, descriptionTone = 'context', size = 'xs', children }: ResponsiveDialogProps) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const body = (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2, pb: 'max(24px, env(safe-area-inset-bottom))' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
        <Box>
          <Typography variant="h2" component="h2" sx={{ fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.35, mb: 0.5 }}>
            {title}
          </Typography>
          {description ? (
            <Typography variant="body2" color={descriptionTone === 'instruction' ? 'text.primary' : 'text.secondary'}>
              {description}
            </Typography>
          ) : null}
        </Box>
        <IconButton aria-label="Close" onClick={onClose} sx={{ mt: -1, mr: -1 }}>
          <CloseIcon color="inherit" />
        </IconButton>
      </Box>
      {children}
    </Box>
  );

  if (phone) {
    return (
      <Drawer anchor="bottom" open={open} onClose={onClose} aria-label={title} slotProps={{ paper: { sx: { maxHeight: '92dvh' } } }}>
        {body}
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={size} aria-label={title}>
      <DialogContent sx={{ p: 0 }}>{body}</DialogContent>
    </Dialog>
  );
}
