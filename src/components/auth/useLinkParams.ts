import { useState } from 'react';

export interface LinkParams {
  email: string;
  code: string;
}

/**
 * Reads the email and code from the emailed link, which carries them after the `#`
 * so they never reach any server or log (backend README R52). They are then removed
 * from the address bar, so they do not stay in the history or get copied by accident.
 */
function readAndClearHash(): LinkParams {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const found = { email: (params.get('email') ?? '').trim(), code: (params.get('code') ?? '').trim() };
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  return found;
}

/** Read once, when the page first opens; the values then live only in memory. */
export function useLinkParams(): LinkParams {
  const [params] = useState(readAndClearHash);
  return params;
}
