import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { appConfig } from '../../config/app-config';
import { ApiError, SessionCode } from './api-error';

/** Every state-changing request must carry this header (backend CSRF protection). */
const CLIENT_HEADER = 'X-Vouchline-Client';
const UPLOAD_TIMEOUT_MS = 90_000;
const REQUEST_ID_HEADER = 'x-request-id';

const instance = axios.create({
  baseURL: appConfig.apiUrl,
  withCredentials: true, // the session lives in a cookie
  headers: { [CLIENT_HEADER]: 'web' },
  timeout: 20_000,
});

type SessionLostHandler = (code: string) => void;
let onSessionLost: SessionLostHandler | undefined;

/** The app registers one handler that clears what it knows and shows the sign-in page. */
export function setSessionLostHandler(handler: SessionLostHandler | undefined): void {
  onSessionLost = handler;
}

const LOST_CODES = new Set<string>([SessionCode.Unauthenticated, SessionCode.SessionEnded, SessionCode.SignedInElsewhere]);

function toApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    const body = error.response?.data as { code?: unknown; message?: unknown } | undefined;
    const message = typeof body?.message === 'string' ? body.message : error.message;
    const code = typeof body?.code === 'string' ? body.code : undefined;
    const requestId = error.response?.headers?.[REQUEST_ID_HEADER] as string | undefined;
    return new ApiError(error.response?.status ?? 0, code, message, requestId);
  }
  return new ApiError(0, undefined, error instanceof Error ? error.message : 'Request failed.', undefined);
}

/** `get`, `post` and the rest return the response body and throw `ApiError`. */
async function send<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await instance.request<T>(config);
    return response.data;
  } catch (error) {
    const apiError = toApiError(error);
    // An ended or replaced session returns the person to sign-in, wherever they were.
    if (apiError.status === 401 && apiError.code && LOST_CODES.has(apiError.code) && !config.url?.startsWith('/auth/login')) {
      onSessionLost?.(apiError.code);
    }
    throw apiError;
  }
}

export const http = {
  get: <T>(url: string, params?: object) => send<T>({ method: 'GET', url, params }),
  post: <T>(url: string, data?: unknown) => send<T>({ method: 'POST', url, data }),
  patch: <T>(url: string, data?: unknown) => send<T>({ method: 'PATCH', url, data }),
  put: <T>(url: string, data?: unknown) => send<T>({ method: 'PUT', url, data }),
  /** Sends a file as a multipart form. The browser sets the boundary, so no content type is given. */
  postForm: <T>(url: string, data: FormData) => send<T>({ method: 'POST', url, data, timeout: UPLOAD_TIMEOUT_MS }),
  /** Reads a file the backend only serves to signed-in people with access, so it cannot be a plain link. */
  getBlob: (url: string) => send<Blob>({ method: 'GET', url, responseType: 'blob' }),
};
