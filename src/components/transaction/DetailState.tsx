import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import { Skeleton } from '@mui/material';
import { ApiError, describeError } from '../http';
import { BackLink } from '../layout/BackLink';
import { EmptyState } from '../layout/EmptyState';

/** What a detail page shows while it loads, and when the record is missing or could not be loaded (R6: both look the same). */
export function DetailState({ error, backTo, backLabel }: { error: unknown; backTo: string; backLabel: string }) {
  if (!error) {
    return (
      <>
        <BackLink to={backTo} label={backLabel} />
        <Skeleton variant="rounded" height={64} />
        <Skeleton variant="rounded" height={160} />
        <Skeleton variant="rounded" height={240} />
      </>
    );
  }
  const missing = error instanceof ApiError && error.status === 404;
  return (
    <>
      <BackLink to={backTo} label={backLabel} />
      <EmptyState
        icon={<SearchOffOutlinedIcon />}
        title={missing ? 'Transaction not found' : 'This could not be loaded'}
        text={missing ? 'It may have been removed, or it is not one you can see.' : describeError(error)}
      />
    </>
  );
}
