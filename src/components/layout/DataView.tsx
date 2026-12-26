import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { alpha, Box, Card, CircularProgress, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Select, Skeleton, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { DataGrid, type GridColDef, type GridSortModel, type GridValidRowModel } from '@mui/x-data-grid';
import { useState, type ReactNode } from 'react';
import { ResponsiveDialog } from './ResponsiveDialog';
import { EmptyNote } from './EmptyNote';
import { LabelledValue } from './LabelledValue';
import { ListCard } from './ListCard';
import type { SortState } from './list-controls';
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
  /** Left out of the grid on a large screen so it never scrolls sideways; shown in the row's details window instead. */
  secondary?: boolean;
  /** Money and other figures line up on the right, header and cells alike. */
  align?: 'right';
  /** The name the server sorts this column by. A column with none cannot be sorted. */
  sortKey?: string;
}

export interface RowAction {
  label: string;
  /** Shown beside the label in the menu, and alone when the row has just this one action. */
  icon: ReactNode;
  onClick: () => void;
  danger?: boolean;
  /** Why the action cannot be used right now. When set the action is disabled and the reason is shown with it. */
  disabledReason?: string;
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
  /** The heading and the line under it in the window that shows a row's every column. Used when a column is `secondary`. */
  detailTitle?: (row: Row) => string;
  detailDescription?: string;
  /** What to say when there is nothing to list. */
  emptyText: string;
  /** The column the server sorts by, when any of the columns can be sorted. */
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
}

const PAGE_SIZES = [25, 50, 100];
const SKELETON_ROWS = 4;
const MAX_INLINE_ACTIONS = 1;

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

function Grid<Row>({ label, columns, getKey, actions, busyKey, pages, total, hasNextPage, loading, fetchingNext, onLoadNext, pageSize, onPageSizeChange, resetKey, toolbar, emptyText, detailTitle, detailDescription, sort, onSortChange }: DataViewProps<Row>) {
  const [state, setState] = useState({ key: resetKey, page: 0 });
  let page = state.page;
  if (state.key !== resetKey) {
    // Filters or page size changed: start again from the first page.
    setState({ key: resetKey, page: 0 });
    page = 0;
  }

  const rows = pages[page] ?? [];
  const [detail, setDetail] = useState<Row | null>(null);
  const hasDetails = columns.some((column) => column.secondary);
  const gridColumns: GridColDef[] = columns.filter((column) => !column.secondary).map((column) => ({
    field: column.key,
    headerName: column.header,
    flex: column.flex ?? 1,
    minWidth: column.minWidth ?? 140,
    sortable: column.sortKey !== undefined,
    ...(column.align ? { align: column.align, headerAlign: column.align } : {}),
    renderCell: (params) => <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', ...(column.align ? { width: '100%', textAlign: column.align } : {}) }}>{column.cell(params.row as Row)}</Box>,
  }));
  // A row that can be opened gets an eye first, ahead of its own actions.
  const rowActions = (row: Row): RowAction[] => [
    ...(hasDetails ? [{ label: 'View details', icon: <VisibilityIcon />, onClick: () => setDetail(row) }] : []),
    ...(actions?.(row) ?? []),
  ];
  if (actions || hasDetails) {
    gridColumns.push({
      field: '__actions',
      headerName: '',
      sortable: false,
      width: 64,
      align: 'right',
      renderCell: (params) => <RowMenu actions={rowActions(params.row as Row)} busy={busyKey !== undefined && getKey(params.row as Row) === busyKey} />,
    });
  }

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
        getRowHeight={() => 'auto'}
        onRowClick={hasDetails ? (params) => setDetail(params.row as Row) : undefined}
        loading={loading || (!loadedPage && fetchingNext)}
        sortingMode="server"
        sortModel={sortModelOf(columns, sort)}
        onSortModelChange={(model) => onSortChange?.(sortStateOf(columns, model[0]))}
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
        sx={{ flex: 1, minHeight: 0, mx: 2, ...(hasDetails ? { '& .MuiDataGrid-row': { cursor: 'pointer' } } : {}) }}
      />
      <RowDetails columns={columns} row={detail} title={detailTitle ?? (() => 'Details')} description={detailDescription} onClose={() => setDetail(null)} />
    </ListCard>
  );
}

/** Every column of one row, label and value, in the same dialog the forms use; opened by clicking a row whose list keeps some columns out of the grid. */
function RowDetails<Row>({ columns, row, title, description, onClose }: { columns: Column<Row>[]; row: Row | null; title: (row: Row) => string; description?: string; onClose: () => void }) {
  // The dialog stays mounted while it closes, so it keeps the last row to avoid a blank flash.
  const [shown, setShown] = useState<Row | null>(null);
  if (row !== null && row !== shown) setShown(row);
  const current = row ?? shown;
  return (
    <ResponsiveDialog open={row !== null} onClose={onClose} title={current === null ? 'Details' : title(current)} description={description}>
      {current === null ? null : (
        <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, columnGap: 3 }}>
          {columns.map((column) => (
            <LabelledValue key={column.key} label={column.header}>
              {column.cell(current)}
            </LabelledValue>
          ))}
        </Box>
      )}
    </ResponsiveDialog>
  );
}

/** The grid's own description of the sort, from the server's names. */
function sortModelOf<Row>(columns: Column<Row>[], sort: SortState | undefined): GridSortModel {
  const column = columns.find((item) => item.sortKey !== undefined && item.sortKey === sort?.sortBy);
  return column ? [{ field: column.key, sort: sort?.sortDirection ?? 'asc' }] : [];
}

function sortStateOf<Row>(columns: Column<Row>[], item: GridSortModel[number] | undefined): SortState {
  const column = item ? columns.find((candidate) => candidate.key === item.field) : undefined;
  return column?.sortKey && item?.sort ? { sortBy: column.sortKey, sortDirection: item.sort } : {};
}

function NoRows({ text }: { text: string }) {
  return (
    <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', p: 2 }}>
      <Typography color="textSecondary" sx={{ textAlign: 'center' }}>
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
      <Typography color="textSecondary" sx={{ fontSize: '0.875rem' }}>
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
        <Typography color="textSecondary" sx={{ fontSize: '0.875rem' }}>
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
  const theme = useTheme();
  // A phone needs a 44px tap target; a grid row stays compact.
  const size = useMediaQuery(theme.breakpoints.down('sm')) ? 'medium' : 'small';
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (actions.length === 0) return null;
  if (busy) return <CircularProgress size={20} aria-label="Working" sx={{ m: '8px' }} />;
  // One action shows as an icon with a tooltip; two or more go in the three-dot menu.
  if (actions.length <= MAX_INLINE_ACTIONS) {
    return (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        {actions.map((action) => (
          <Tooltip key={action.label} title={action.disabledReason ?? action.label}>
            <span>
              <IconButton
                size={size}
                aria-label={action.label}
                color={action.danger ? 'error' : 'default'}
                disabled={action.disabledReason !== undefined}
                onClick={(event) => {
                  event.stopPropagation();
                  action.onClick();
                }}
              >
                {action.icon}
              </IconButton>
            </span>
          </Tooltip>
        ))}
      </Box>
    );
  }
  return (
    <>
      <IconButton size={size} aria-label="Actions" aria-haspopup="menu" onClick={(event) => {
          event.stopPropagation();
          setAnchor(event.currentTarget);
        }}>
        <MoreVertIcon color="inherit" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} onClick={(event) => event.stopPropagation()} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        {actions.map((action) => (
          <MenuItem
            key={action.label}
            disabled={action.disabledReason !== undefined}
            onClick={() => {
              setAnchor(null);
              action.onClick();
            }}
          >
            <ListItemIcon>{action.icon}</ListItemIcon>
            <ListItemText primary={action.label} secondary={action.disabledReason} slotProps={{ primary: { color: action.danger ? 'error' : undefined } }} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/** A phone has no column headers to tap, so the sort is chosen here: one list of every column, each both ways. */
function SortPicker<Row>({ columns, sort, onChange }: { columns: Column<Row>[]; sort: SortState | undefined; onChange: (sort: SortState) => void }) {
  const options = columns.flatMap((column) =>
    column.sortKey
      ? [
          { value: `${column.sortKey}|asc`, label: `${column.header}, A to Z` },
          { value: `${column.sortKey}|desc`, label: `${column.header}, Z to A` },
        ]
      : [],
  );
  const value = sort?.sortBy ? `${sort.sortBy}|${sort.sortDirection ?? 'asc'}` : '';
  return (
    <Select
      size="small"
      displayEmpty
      value={value}
      onChange={(event) => {
        const [sortBy, sortDirection] = String(event.target.value).split('|');
        onChange(sortBy ? { sortBy, sortDirection: sortDirection === 'desc' ? 'desc' : 'asc' } : {});
      }}
      inputProps={{ 'aria-label': 'Sort by' }}
      renderValue={(selected) => (selected ? (options.find((option) => option.value === selected)?.label ?? '') : 'Sort by')}
    >
      <MenuItem value="">Default order</MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </Select>
  );
}

function Cards<Row>({ label, columns, getKey, actions, busyKey, pages, total, hasNextPage, loading, fetchingNext, onLoadNext, toolbar, emptyText, sort, onSortChange }: DataViewProps<Row>) {
  const rows = pages.flat();
  const [first, ...rest] = columns;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {toolbar ? <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>{toolbar}</Box> : null}
      {onSortChange && columns.some((column) => column.sortKey) ? <SortPicker columns={columns} sort={sort} onChange={onSortChange} /> : null}
      {!loading && rows.length === 0 ? <EmptyNote text={emptyText} /> : null}
      <Box component="ul" aria-label={label} sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {loading
          ? Array.from({ length: SKELETON_ROWS }, (_, index) => <Skeleton key={index} variant="rounded" height={92} sx={{ borderRadius: 1.25 }} />)
          : rows.map((row) => (
              <Card component="li" key={getKey(row)} sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, minHeight: 44, mt: -0.5, mb: -0.5 }}>
                  {first ? <Box sx={{ fontWeight: 600, minWidth: 0 }}>{first.cell(row)}</Box> : <span />}
                  {actions ? <RowMenu actions={actions(row)} busy={busyKey !== undefined && busyKey === getKey(row)} /> : null}
                </Box>
                {rest.map((column) => (
                  <Box key={column.key} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', color: 'text.secondary', fontSize: '0.8125rem' }}>
                    <span>{column.header}</span>
                    <Box sx={{ textAlign: 'right', color: 'text.primary', fontSize: '0.875rem' }}>{column.cell(row)}</Box>
                  </Box>
                ))}
              </Card>
            ))}
      </Box>
      {rows.length > 0 ? <LoadMore shown={rows.length} total={total} hasMore={hasNextPage} loading={fetchingNext} onLoadMore={onLoadNext} /> : null}
    </Box>
  );
}
