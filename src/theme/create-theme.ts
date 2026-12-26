import type {} from '@mui/x-date-pickers/themeAugmentation';
import { alpha, createTheme, darken, lighten, type PaletteMode, type Theme } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';
import { BRAND_COLORS } from './palette';

export interface BrandColors {
  primary: string;
  secondary: string;
}

/** Same on phones and desktops (web.md 7.1e). */
const FONT_STACK = '"Nunito Variable", Nunito, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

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
      background: dark ? { default: darken(brand.primary, 0.9), paper: darken(brand.primary, 0.74) } : { default: lighten(brand.primary, 0.95), paper: lighten(brand.primary, 1) },
      action: { hoverOpacity, selectedOpacity },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: FONT_STACK,
      // Balanced sizes: a calm title, a modest section heading, and body text that reads easily.
      h1: { fontSize: '1.375rem', lineHeight: 1.3, fontWeight: 600, letterSpacing: '-0.01em' },
      h2: { fontSize: '1.0625rem', lineHeight: 1.4, fontWeight: 700 },
      h3: { fontSize: '0.9375rem', lineHeight: 1.4, fontWeight: 700 },
      body1: { fontSize: '0.875rem', lineHeight: 1.55 },
      body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
      button: { textTransform: 'none', fontWeight: 600, fontSize: '0.875rem' },
    },
  });

  // Surfaces are lifted by a soft shadow, never ringed by a border.
  const softShadow = `0 1px 2px ${alpha(base.palette.text.primary, 0.05)}`;
  const floatShadow = `0 2px 6px ${alpha(base.palette.text.primary, 0.06)}, 0 12px 32px ${alpha(base.palette.text.primary, 0.14)}`;

  const { palette } = base;
  return createTheme(base, {
    components: {
      MuiCssBaseline: {
        // Slim, quiet scrollbars everywhere: a thin thumb that shows only a soft shade of the text color.
        styleOverrides: {
          body: { WebkitTextSizeAdjust: '100%' },
          // The page's scrollbar space is always there (its track is see-through), so the page never gets narrower when content grows.
          // On a phone every size in rem grows by about 7% (body text 14px to 15px), the one setting that makes the whole app read comfortably there.
          html: { overflowY: 'scroll', [base.breakpoints.down('sm')]: { fontSize: '107%' } },
          '*': { scrollbarWidth: 'thin', scrollbarColor: `${alpha(base.palette.text.primary, 0.25)} transparent` },
          '*::-webkit-scrollbar': { width: 6, height: 6 },
          '*::-webkit-scrollbar-track': { background: 'transparent' },
          '*::-webkit-scrollbar-thumb': { borderRadius: 3, backgroundColor: alpha(base.palette.text.primary, 0.25) },
          '*::-webkit-scrollbar-thumb:hover': { backgroundColor: alpha(base.palette.text.primary, 0.4) },
        },
      },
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
      MuiMenuItem: { styleOverrides: { root: { minHeight: 44, borderRadius: 6, marginLeft: 6, marginRight: 6, marginTop: 2, marginBottom: 2 } } },
      MuiTooltip: { defaultProps: { arrow: true } },
      MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { borderRadius: 10, boxShadow: softShadow, backgroundImage: 'none', flexShrink: 0 } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      // Menus, pickers and drop-downs float on a deeper soft shadow, with rounded corners.
      MuiPopover: { styleOverrides: { paper: { borderRadius: 10, boxShadow: floatShadow, marginTop: 4 } } },
      MuiAutocomplete: {
        defaultProps: { autoHighlight: true, noOptionsText: 'No matches' },
        styleOverrides: {
          paper: { borderRadius: 10, boxShadow: floatShadow, marginTop: 4, border: 'none' },
          listbox: { padding: 6 },
          // A small gap between options, so one option's hover or selected wash never touches the next.
          option: { borderRadius: 6, minHeight: 40, fontSize: '0.875rem', marginTop: 2, marginBottom: 2, '&:first-of-type': { marginTop: 0 }, '&:last-of-type': { marginBottom: 0 } },
        },
      },
      // Alerts keep their soft severity color. The icon sits level with the first line of text.
      MuiAlert: {
        styleOverrides: {
          root: { alignItems: 'flex-start', padding: '10px 14px', fontSize: '0.875rem', lineHeight: 1.5 },
          icon: { padding: 0, marginRight: 10, marginTop: 1, opacity: 1, color: 'inherit', '& .MuiSvgIcon-root': { color: 'inherit', fontSize: 20 } },
          message: { padding: 0, display: 'flex', alignItems: 'center', minHeight: 22 },
          action: { padding: 0, marginRight: -4 },
        },
      },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 12, boxShadow: floatShadow } } },
      MuiTableCell: { styleOverrides: { head: { fontSize: '0.8125rem', fontWeight: 600, color: palette.text.secondary, whiteSpace: 'nowrap' } } },
      // Links carry no underline at rest: the pointer and the hover underline are the cue.
      MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { cursor: 'pointer' } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600, fontSize: '0.75rem' }, label: { fontSize: 'inherit' } } },
      MuiDrawer: { styleOverrides: { paperAnchorBottom: { borderRadius: '14px 14px 0 0', maxHeight: '90vh' } } },
      // Date and time pickers: the same small text as the grid rows, in the primary color.
      MuiPickersPopper: { styleOverrides: { paper: { borderRadius: 10, boxShadow: floatShadow, marginTop: 4 } } },
      MuiPickersCalendarHeader: { styleOverrides: { label: { fontSize: '0.875rem', fontWeight: 600 } } },
      MuiDayCalendar: { styleOverrides: { weekDayLabel: { fontSize: '0.75rem', width: 32, height: 32, margin: '0 2px', color: palette.text.secondary } } },
      MuiPickersDay: {
        styleOverrides: {
          root: {
            fontSize: '0.8125rem',
            width: 32,
            height: 32,
            margin: '0 2px',
            '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected:focus': { backgroundColor: palette.primary.main, color: palette.primary.contrastText, fontWeight: 600 },
            '&:hover': { backgroundColor: alpha(palette.primary.main, hoverOpacity) },
            '&.MuiPickersDay-today:not(.Mui-selected)': { borderColor: palette.primary.main },
          },
        },
      },
      MuiPickersYear: { styleOverrides: { yearButton: { fontSize: '0.8125rem' } } },
      MuiPickersMonth: { styleOverrides: { monthButton: { fontSize: '0.8125rem' } } },
      MuiMultiSectionDigitalClockSection: { styleOverrides: { item: { fontSize: '0.8125rem' } } },
      MuiDataGrid: {
        defaultProps: { disableColumnMenu: true, disableColumnResize: true, disableRowSelectionOnClick: true, hideFooterSelectedRowCount: true, rowHeight: 44, columnHeaderHeight: 40 },
        styleOverrides: {
          root: {
            border: 'none',
            borderRadius: 0,
            backgroundColor: 'transparent',
            fontSize: '0.875rem',
            '--DataGrid-t-color-border-base': alpha(palette.text.primary, 0.08),
            '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-cell:focus-within': { outline: 'none' },
            // A softly tinted header row, the same family as the primary color.
            // Opaque, so rows scrolling underneath never show through: the card color with the tint laid over it.
            '& .MuiDataGrid-columnHeaders': { backgroundColor: palette.background.paper, backgroundImage: `linear-gradient(${alpha(palette.primary.main, dark ? 0.18 : 0.11)}, ${alpha(palette.primary.main, dark ? 0.18 : 0.11)})`, borderBottom: 'none', borderRadius: '10px 10px 0 0' },
            '& .MuiDataGrid-columnHeader': { backgroundColor: 'transparent', padding: '0 16px' },
            '& .MuiDataGrid-columnSeparator': { display: 'none' },
            '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600, fontSize: '0.8125rem', color: palette.text.primary },
            '& .MuiDataGrid-row:hover': { backgroundColor: alpha(palette.primary.main, hoverOpacity) },
            '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', padding: '10px 16px', lineHeight: 1.5, whiteSpace: 'normal' },
            // The last row needs no line under it (the footer starts there), and neither does the empty space after the rows.
            '& .MuiDataGrid-filler, & .MuiDataGrid-filler--borderBottom': { borderBottom: 'none' },
            '& .MuiDataGrid-row--lastVisible .MuiDataGrid-cell, & .MuiDataGrid-row--borderBottom .MuiDataGrid-cell': { borderBottom: 'none' },
          },
        },
      },
    },
  });
}

/** A light wash of a palette color, for chips and banners. */
export function tint(color: string, strength = 0.14): string {
  return alpha(color, strength);
}
