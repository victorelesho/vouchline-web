/**
 * Settings the app needs before it starts, checked once (CLAUDE.md sec. 5.5).
 * Nothing here is a secret: Vite bundles every `VITE_` variable into the page,
 * where anyone can read it (web.md 7.4). Every variable is required, with no
 * fallback in code.
 */
interface AppConfig {
  /** Where the backend answers, with no trailing slash. */
  apiUrl: string;
}

function required(name: 'VITE_API_URL'): string {
  const value = import.meta.env[name];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing setting ${name}. Add it to the web app's environment file.`);
  }
  return value.trim();
}

function readConfig(): AppConfig {
  const apiUrl = required('VITE_API_URL').replace(/\/+$/, '');
  try {
    const parsed = new URL(apiUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('protocol');
  } catch {
    throw new Error('VITE_API_URL must be a full http or https address, for example http://localhost:3000.');
  }
  return { apiUrl };
}

export const appConfig: AppConfig = readConfig();
