import { alpha, createTheme, darken, lighten, type PaletteMode, type Theme } from '@mui/material/styles';
import { BRAND_COLORS } from './palette';

export interface BrandColors {
  primary: string;
  secondary: string;
}

/** Same on phones and desktops (web.md 7.1e). */
const FONT_STACK = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/**
 * One theme for the whole app (web.md 7.1a): every default is set here, so
 * pages use a component and get its look. Every shade comes from the primary and
 * secondary colors through MUI's own utilities, never from a literal.
 */
export function createAppTheme(mode: PaletteMode, brand: BrandColors = BRAND_COLORS): Theme {
  const dark = mode === 'dark';
  const primary = dark ? lighten(brand.primary, 0.45) : brand.primary;
  const secondary = dark ? lighten(brand.secondary, 0.4) : brand.secondary;
  // Hover is a faint tint of the primary color and selected a stronger one; dark mode uses stronger tints.
  const hoverOpacity = dark ? 0.14 : 0.08;
  const selectedOpacity = dark ? 0.26 : 0.16;

  const base = createTheme({
    palette: {
      mode,
      primary: dark ? { main: primary, dark: darken(brand.primary, 0.5), contrastText: darken(brand.primary, 0.85) } : { main: primary, dark: darken(primary, 0.1) },
      secondary: { main: secondary },
      background: dark ? { default: darken(brand.primary, 0.9), paper: darken(brand.primary, 0.84) } : { default: lighten(brand.primary, 0.95), paper: lighten(brand.primary, 1) },
      action: { hoverOpacity, selectedOpacity },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: FONT_STACK,
      h1: { fontSize: '1.5rem', lineHeight: 1.33, fontWeight: 650, letterSpacing: '-0.01em' },
      h2: { fontSize: '1.0625rem', lineHeight: 1.4, fontWeight: 600 },
      h3: { fontSize: '0.9375rem', lineHeight: 1.4, fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
  });

  const { palette } = base;
  return createTheme(base, {
    components: {
      MuiCssBaseline: { styleOverrides: { body: { WebkitTextSizeAdjust: '100%' } } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 42, paddingInline: 18, [base.breakpoints.down('sm')]: { minHeight: 46 } },
          sizeSmall: { minHeight: 34, paddingInline: 12, [base.breakpoints.down('sm')]: { minHeight: 44 } },
        },
      },
      MuiIconButton: { styleOverrides: { root: { [base.breakpoints.down('sm')]: { minWidth: 44, minHeight: 44 } } } },
      // Icons are primary and 20px unless an icon says otherwise (web.md 7.1b).
      MuiSvgIcon: { defaultProps: { color: 'primary', fontSize: 'small' } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: palette.background.paper,
            minHeight: 42,
            // 1px at rest and on hover (only the color changes); 2px when focused. No glow.
            '& .MuiOutlinedInput-notchedOutline': { borderWidth: 1, borderColor: palette.divider },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderWidth: 1, borderColor: palette.text.secondary },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 2, borderColor: palette.primary.main },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: palette.error.main },
            [base.breakpoints.down('sm')]: { fontSize: '1rem' },
          },
          input: { [base.breakpoints.down('sm')]: { fontSize: '1rem' } },
        },
      },
      MuiMenuItem: { styleOverrides: { root: { minHeight: 44 } } },
      MuiTooltip: { defaultProps: { arrow: true } },
      MuiCard: { defaultProps: { variant: 'outlined' }, styleOverrides: { root: { borderRadius: 14 } } },
      MuiPaper: { styleOverrides: { outlined: { borderColor: palette.divider } } },
      MuiTableCell: { styleOverrides: { head: { fontSize: '0.8125rem', fontWeight: 600, color: palette.text.secondary, whiteSpace: 'nowrap' } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiDrawer: { styleOverrides: { paperAnchorBottom: { borderRadius: '16px 16px 0 0', maxHeight: '90vh' } } },
    },
  });
}

/** A light wash of a palette color, for chips and banners. */
export function tint(color: string, strength = 0.14): string {
  return alpha(color, strength);
}
