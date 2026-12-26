import { Alert, Box, Button } from '@mui/material';
import { useState } from 'react';
import { describeError } from '../../../components/http';
import type { TaskPage } from '../../../entities/alert/alert.interface';

export interface MorePages<T> {
  items: T[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  loadMore: () => void;
}

/**
 * A Tasks list that shows the first page the page loaded with, then adds a page each time more is asked for.
 * When the first page is loaded again (a refresh), the extra pages are dropped, so nothing is shown twice.
 */
export function useMorePages<T>(first: TaskPage<T> | undefined, fetchMore: (cursor: string) => Promise<TaskPage<T>>): MorePages<T> {
  const [extra, setExtra] = useState<{ base: TaskPage<T> | undefined; items: T[]; cursor: string | null | undefined }>({ base: first, items: [], cursor: undefined });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = extra.base === first ? extra : { base: first, items: [] as T[], cursor: undefined };
  const cursor = current.cursor === undefined ? (first?.nextCursor ?? null) : current.cursor;

  const loadMore = () => {
    if (!cursor || loading) return;
    setLoading(true);
    setError(null);
    fetchMore(cursor)
      .then((page) => setExtra({ base: first, items: [...current.items, ...page.items], cursor: page.nextCursor }))
      .catch((failure: unknown) => setError(describeError(failure)))
      .finally(() => setLoading(false));
  };
  return { items: [...(first?.items ?? []), ...current.items], hasMore: cursor !== null, loading, error, loadMore };
}

/** "Show more" under a list, only while there is more. */
export function MoreButton<T>({ page, label }: { page: MorePages<T>; label: string }) {
  if (!page.hasMore && !page.error) return null;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
      {page.error ? <Alert severity="error">{page.error}</Alert> : null}
      {page.hasMore ? (
        <Button variant="outlined" onClick={page.loadMore} disabled={page.loading}>
          {page.loading ? 'Loading…' : label}
        </Button>
      ) : null}
    </Box>
  );
}
