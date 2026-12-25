import { Box, Button, Typography } from '@mui/material';

interface LoadMoreProps {
  shown: number;
  /** Known for skip/limit lists; unknown for cursor lists. */
  total?: number;
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
}

/** Lists load a page at a time with a "Load more" button and no page figures (web.md 7.1e). */
export function LoadMore({ shown, total, hasMore, loading, onLoadMore }: LoadMoreProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      {hasMore ? (
        <Button variant="outlined" onClick={onLoadMore} disabled={loading}>
          {loading ? 'Loading…' : 'Load more'}
        </Button>
      ) : null}
      <Typography variant="body2" color="text.secondary">
        {total === undefined ? `Showing ${shown}` : `Showing ${shown} of ${total}`}
      </Typography>
    </Box>
  );
}
