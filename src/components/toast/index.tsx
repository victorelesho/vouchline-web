import { GlobalStyles, useTheme } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';

/** Short messages that confirm an action or report a problem. Wraps the toast library. */
export const notify = {
  success: (message: string) => void toast.success(message),
  error: (message: string) => void toast.error(message),
  info: (message: string) => void toast.info(message),
};

/**
 * Toasts are a full block of the severity color, taken from the theme, with white text and icon.
 * A plain container like an alert: at the top, no progress bar or close button (click it to dismiss), with the icon level with the first line of text.
 */
export function ToastHost() {
  const { palette, shape } = useTheme();
  // A shade deep enough for white text to read clearly: richer than the alert's, and darker still in dark mode.
  const dark = palette.mode === 'dark';
  const shade = {
    success: dark ? palette.success.dark : palette.success.main,
    error: dark ? palette.error.dark : palette.error.main,
    info: palette.info.dark,
    warning: palette.warning.dark,
  };
  return (
    <>
      <GlobalStyles
        styles={{
          ':root': {
            '--toastify-color-success': shade.success,
            '--toastify-color-error': shade.error,
            '--toastify-color-info': shade.info,
            '--toastify-color-warning': shade.warning,
            '--toastify-text-color-light': palette.common.white,
            '--toastify-icon-color-success': palette.common.white,
            '--toastify-icon-color-error': palette.common.white,
            '--toastify-icon-color-info': palette.common.white,
            '--toastify-icon-color-warning': palette.common.white,
          },
          '.Toastify__toast': { boxShadow: 'none', borderRadius: shape.borderRadius, fontFamily: 'inherit', fontSize: '0.875rem', minHeight: 0, padding: '10px 14px', alignItems: 'flex-start' },
          '.Toastify__toast-body': { alignItems: 'flex-start', padding: 0, margin: 0, lineHeight: 1.5 },
          '.Toastify__toast-icon': { marginTop: 2, marginInlineEnd: 10, width: 20 },
        }}
      />
      <ToastContainer position="top-center" theme="colored" autoClose={5000} hideProgressBar closeButton={false} closeOnClick pauseOnFocusLoss={false} limit={3} />
    </>
  );
}
