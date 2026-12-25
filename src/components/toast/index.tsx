import { useTheme } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';

/** Short messages that confirm an action or report a problem. Wraps the toast library. */
export const notify = {
  success: (message: string) => void toast.success(message),
  error: (message: string) => void toast.error(message),
  info: (message: string) => void toast.info(message),
};

export function ToastHost() {
  const { palette } = useTheme();
  return (
    <ToastContainer
      position="bottom-center"
      theme={palette.mode}
      autoClose={5000}
      closeOnClick
      pauseOnFocusLoss={false}
      limit={3}
    />
  );
}
