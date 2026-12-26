import CheckIcon from '@mui/icons-material/Check';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import SettingsBrightnessOutlinedIcon from '@mui/icons-material/SettingsBrightnessOutlined';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip, type SxProps, type Theme } from '@mui/material';
import { useState, type ReactElement } from 'react';
import { useThemeMode, type ThemePreference } from '../../theme';

const OPTIONS: { value: ThemePreference; label: string; icon: ReactElement }[] = [
  { value: 'light', label: 'Light', icon: <LightModeIcon /> },
  { value: 'system', label: 'System', icon: <SettingsBrightnessOutlinedIcon /> },
  { value: 'dark', label: 'Dark', icon: <DarkModeIcon /> },
];

/**
 * The one control for the look of the app: light, the device's own setting, or dark. Its icon shows
 * the choice in force. The chosen item carries a check as well as its tint, so color is never the only sign.
 */
export function ThemeSwitch({ sx }: { sx?: SxProps<Theme> }) {
  const { preference, setPreference } = useThemeMode();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = OPTIONS.find((option) => option.value === preference) ?? OPTIONS[2]!;
  return (
    <>
      <Tooltip title="Appearance">
        <IconButton aria-label={`Appearance: ${current.label}`} aria-haspopup="menu" onClick={(event) => setAnchor(event.currentTarget)} sx={sx}>
          {current.icon}
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ list: { 'aria-label': 'Appearance' } }}
      >
        {OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            role="menuitemradio"
            aria-checked={option.value === preference}
            selected={option.value === preference}
            onClick={() => {
              setPreference(option.value);
              setAnchor(null);
            }}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText>{option.label}</ListItemText>
            {option.value === preference ? <CheckIcon sx={{ ml: 2 }} /> : null}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
