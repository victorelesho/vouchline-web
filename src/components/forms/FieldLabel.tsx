import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import { Box, ClickAwayListener, IconButton, Tooltip } from '@mui/material';
import { useState } from 'react';

interface FieldLabelProps {
  htmlFor: string;
  label: string;
  required?: boolean;
  /** Extra information. It sits behind a help icon, never under the input (web.md 7.1c). */
  help?: string;
}

/**
 * Help shows as plain text, with no box around it. The label sits above the input in normal weight and the primary color. A red
 * asterisk marks a required field. Help opens on click or tap, not on hover,
 * so touch and mouse behave the same; a click elsewhere or Escape closes it.
 */
export function FieldLabel({ htmlFor, label, required, help }: FieldLabelProps) {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minHeight: 24 }}>
      <Box component="label" htmlFor={htmlFor} sx={{ color: 'primary.main', fontSize: '0.875rem' }}>
        {label}
        {required ? (
          <Box component="span" aria-hidden="true" sx={{ color: 'error.main', ml: 0.25 }}>
            *
          </Box>
        ) : null}
      </Box>
      {help ? (
        <ClickAwayListener onClickAway={() => setOpen(false)}>
          <Tooltip
            title={help}
            open={open}
            onClose={() => setOpen(false)}
            disableHoverListener
            disableFocusListener
            disableTouchListener
            placement="top-start"
            arrow={false}
            slotProps={{ tooltip: { sx: { bgcolor: 'transparent', color: 'text.primary', p: 0, mb: '6px !important', maxWidth: 270, textAlign: 'left', fontSize: '0.8125rem', fontWeight: 400, lineHeight: 1.5 } } }}
          >
            <IconButton
              size="small"
              aria-label={`More about ${label}`}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              sx={{ p: 0.25 }}
            >
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </ClickAwayListener>
      ) : null}
    </Box>
  );
}
