import { useEffect } from 'react';
import { useNavigate, useRouteError } from 'react-router-dom';
import { CrashFallback } from './CrashFallback';
import { reportCrash } from './report-crash';

/** The route-level boundary: the rest of the page frame keeps working, and the person can try again. */
export function RouteCrash() {
  const error = useRouteError();
  const navigate = useNavigate();
  useEffect(() => reportCrash(error), [error]);
  return <CrashFallback onRetry={() => void navigate(0)} />;
}
