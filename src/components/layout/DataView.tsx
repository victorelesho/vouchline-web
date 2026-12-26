import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { alpha, Box, Button, Card, CircularProgress, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Select, Skeleton, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { DataGrid, type GridColDef, type GridValidRowModel } from '@mui/x-data-grid';
import { useState, type ReactNode } from 'react';
import { EmptyNote } from './EmptyNote';
import { ListCard } from './ListCard';
import { LoadMore } from './LoadMore';

declare module '@mui/x-data-grid' {
  interface FooterPropsOverrides {
    from: number;
    to: number;
    total: number | undefined;
    hasNext: boolean;
    page: number;
    pageCount: number | undefined;
    pageSize: number;
    pageSizes: number[];
    onPage: (page: number) => void;
    onPageSize: (size: number) => void;
  }
  interface NoRowsOverlayPropsOverrides {
    text: string;
  }
}

export interface Column<Row> {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Share of the width on a large screen. Defaults to 1. */
  flex?: number;
  minWidth?: number;
}

export interface RowAction {
  label: string;
  /** Shown beside the label in the menu, and alone when the row has just this one action. */
  icon: ReactNode;
  onClick: () => void;
  danger?: boolean;
}

interface DataViewProps<Row> {
  label: string;
  columns: Column<Row>[];
  getKey: (row: Row) => string;
  actions?: (row: Row) => RowAction[];
  /** The key of the row whose action is running: its menu shows a spinner and cannot be used meanwhile. */
  busyKey?: string;
  /** The pages loaded so far, in order. The grid shows one; a phone shows them all. */
  pages: Row[][];
  /** Known for skip/limit lists; leave out for cursor lists. */
  total?: number;
  hasNextPage: boolean;
  /** True while the first page loads. */
  loading: boolean;
  fetchingNext: boolean;
  onLoadNext: () => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  /** Changes whenever the filters or the page size change, so the grid returns to its first page. */
  resetKey: string;
  /** Filters and tabs, shown at the top of the card (a large screen) or above the cards (a phone). */
  toolbar?: ReactNode;
  /** What to say when there is nothing to list. */
  emptyText: string;
}

const PAGE_SIZES = [25, 50, 100];
const SKELETON_ROWS = 4;

/**
 * One list for both screen sizes. A large screen gets one card holding the filters, a data grid
 * whose header and footer stay put while the rows scroll between them, and a footer with the
 * paging controls; a phone gets cards and a "Load more" button (web.md 7.1e). Both read the same
 * pages, so the data layer is the same.
 */
export function DataView<Row>(props: DataViewProps<Row>) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return phone ? <Cards {...props} /> : <Grid {...props} />;
}

function Grid<Row>({ label, columns, getKey, actions, busyKey, pages, total, hasNextPage, loading, fetchingNext, onLoadNext, pageSize, onPageSizeChange, resetKey, toolbar, emptyText }: DataViewProps<Row>) {
  const [state, setState] = useState({ key: resetKey, page: 0 });
  let page = state.page;
  if (state.key !== resetKey) {
    // Filters or page size changed: start again from the first page.
    setState({ key: resetKey, page: 0 });
    page = 0;
  }

  const gridColumns: GridColDef[] = columns.map((column) => ({
    field: column.key,
    headerName: column.header,
    flex: column.flex ?? 1,
    minWidth: column.minWidth ?? 140,
    renderCell: (params) => <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{column.cell(params.row as Row)}</Box>,
  }));
  if (actions) {
    gridColumns.push({
      field: '__actions',
      headerName: '',
      width: 64,
      align: 'right',
      renderCell: (params) => <RowMenu actions={actions(params.row as Row)} busy={busyKey !== undefined && getKey(params.row as Row) === busyKey} />,
    });
  }

  const rows = pages[page] ?? [];
  const loadedPage = page < pages.length;
  const hasNext = total === undefined ? page < pages.length - 1 || hasNextPage : (page + 1) * pageSize < total;
  const loadedCount = pages.flat().length;
  const knownTotal = total ?? (hasNextPage ? undefined : loadedCount);

  const goTo = (next: number) => {
    setState({ key: resetKey, page: next });
    if (next >= pages.length && hasNextPage) onLoadNext();
  };

  return (
    <ListCard toolbar={toolbar}>
      <DataGrid
        aria-label={label}
        columns={gridColumns}
        rows={rows as GridValidRowModel[]}
        getRowId={(row) => getKey(row as Row)}
        loading={loading || (!loadedPage && fetchingNext)}
        paginationMode="server"
        rowCount={knownTotal ?? -1}
        paginationMeta={{ hasNextPage: hasNext }}
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={(model) => {
          if (model.pageSize !== pageSize) onPageSizeChange(model.pageSize);
          else goTo(model.page);
        }}
        slots={{ footer: GridFooter, noRowsOverlay: NoRows }}
        slotProps={{
          footer: {
            from: rows.length === 0 ? 0 : page * pageSize + 1,
            to: page * pageSize + rows.length,
            total: knownTotal,
            hasNext,
            page,
            pageCount: knownTotal === undefined ? undefined : Math.max(1, Math.ceil(knownTotal / pageSize)),
            pageSize,
            pageSizes: PAGE_SIZES,
            onPage: goTo,
            onPageSize: onPageSizeChange,
          },
          noRowsOverlay: { text: emptyText },
        }}
        sx={{ flex: 1, minHeight: 0, mx: 2 }}
      />
    </ListCard>
  );
}

function NoRows({ text }: { text: string }) {
  return (
    <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', p: 2 }}>
      <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
        {text}
      </Typography>
    </Box>
  );
}

/** The footer inside the card: where you are on the left, how many rows and which page on the right. */
function GridFooter({ from, to, total, hasNext, page, pageCount, pageSize, pageSizes, onPage, onPageSize }: {
  from: number;
  to: number;
  total: number | undefined;
  hasNext: boolean;
  page: number;
  pageCount: number | undefined;
  pageSize: number;
  pageSizes: number[];
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}) {
  const edge = (theme: { palette: { text: { primary: string } } }) => `1px solid ${alpha(theme.palette.text.primary, 0.14)}`;
  return (
    <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', px: 4, mx: -2, minHeight: 60, borderTop: `1px solid ${alpha(theme.palette.text.primary, 0.08)}` })}>
      <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>
        {total === undefined ? `${from}–${to}` : `${from}–${to} of ${total}`}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', fontSize: '0.875rem' }}>
          Rows
          <Select variant="standard" disableUnderline size="small" value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))} inputProps={{ 'aria-label': 'Rows per page' }} sx={{ fontSize: '0.875rem', color: 'text.primary', fontWeight: 600 }}>
            {pageSizes.map((size) => (
              <MenuItem key={size} value={size}>
                {size}
              </MenuItem>
            ))}
          </Select>
        </Box>
        <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>
          Page <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{page + 1}</Box>
          {pageCount === undefined ? '' : ` of ${pageCount}`}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton aria-label="Previous page" disabled={page === 0} onClick={() => onPage(page - 1)} sx={(theme) => ({ border: edge(theme), borderRadius: 1, width: 36, height: 36 })}>
            <ChevronLeftIcon color="inherit" />
          </IconButton>
          <IconButton aria-label="Next page" disabled={!hasNext} onClick={() => onPage(page + 1)} sx={(theme) => ({ border: edge(theme), borderRadius: 1, width: 36, height: 36 })}>
            <ChevronRightIcon color="inherit" />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
}

export function RowMenu({ actions, busy = false }: { actions: RowAction[]; busy?: boolean }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (actions.length === 0) return null;
  if (busy) return <CircularProgress size={20} aria-label="Working" sx={{ m: '8px' }} />;
  const [only] = actions;
  // One action needs no menu: show its icon.
  if (actions.length === 1 && only) {
    return (
      <Tooltip title={only.label}>
        <IconButton aria-label={only.label} onClick={only.onClick}>
          {only.icon}
        </IconButton>
      </Tooltip>
    );
  }
  return (
    <>
      <IconButton aria-label="Actions" aria-haspopup="menu" onClick={(event) => setAnchor(event.currentTarget)}>
        <MoreVertIcon color="inherit" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        {actions.map((action) => (
          <MenuItem
            key={action.label}
            onClick={() => {
              setAnchor(null);
              action.onClick();
            }}
          >
            <ListItemIcon>{action.icon}</ListItemIcon>
            <ListItemText primary={action.label} slotProps={{ primary: { color: action.danger ? 'error' : undefined } }} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function Cards<Row>({ label, columns, getKey, actions, busyKey, pages, total, hasNextPage, loading, fetchingNext, onLoadNext, toolbar, emptyText }: DataViewProps<Row>) {
  const rows = pages.flat();
  const [first, ...rest] = columns;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {toolbar ? <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>{toolbar}</Box> : null}
      {!loading && rows.length === 0 ? <EmptyNote text={emptyText} /> : null}
      <Box component="ul" aria-label={label} sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {loading
          ? Array.from({ length: SKELETON_ROWS }, (_, index) => <Skeleton key={index} variant="rounded" height={92} sx={{ borderRadius: 1.25 }} />)
          : rows.map((row) => (
              <Card component="li" key={getKey(row)} sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {first ? <Box sx={{ fontWeight: 600 }}>{first.cell(row)}</Box> : null}
                {rest.map((column) => (
                  <Box key={column.key} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', color: 'text.secondary', fontSize: '0.8125rem' }}>
                    <span>{column.header}</span>
                    <Box sx={{ textAlign: 'right', color: 'text.primary', fontSize: '0.875rem' }}>{column.cell(row)}</Box>
                  </Box>
                ))}
                {actions ? (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mx: -1, mt: 0.5 }}>
                    {actions(row).map((action) => (
                      <Button key={action.label} size="small" color={action.danger ? 'error' : 'primary'} disabled={busyKey === getKey(row)} startIcon={busyKey === getKey(row) ? <CircularProgress size={14} color="inherit" /> : undefined} onClick={action.onClick}>
                        {action.label}
                      </Button>
                    ))}
                  </Box>
                ) : null}
              </Card>
            ))}
      </Box>
      {rows.length > 0 ? <LoadMore shown={rows.length} total={total} hasMore={hasNextPage} loading={fetchingNext} onLoadMore={onLoadNext} /> : null}
    </Box>
  );
}
