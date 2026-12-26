import { Box, Link, useMediaQuery, useTheme } from '@mui/material';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import type { SearchSortParams, SkipLimitPage } from '../../entities/team/member.interface';
import type { TransactionSummary } from '../../entities/transaction/transaction.interface';
import { formatCalendarDate } from '../date-time';
import { describeError } from '../http';
import { DataView, type Column } from '../layout/DataView';
import { SearchBox, useListControls } from '../layout/list-controls';
import { RefreshButton } from '../layout/RefreshButton';
import { Secondary } from '../layout/Secondary';
import { useMoney } from '../money';
import { useInfiniteQuery } from '../query';
import { TransactionStatusChip } from './TransactionBits';
import { Alert } from '@mui/material';

interface Props<T extends TransactionSummary> {
  label: string;
  /** Where each row leads: the transaction's id is added to this path. */
  basePath: string;
  /** Identifies the list and its filters, so a change of filter loads fresh pages. */
  queryKey: readonly unknown[];
  fetchPage: (params: { skip: number; limit: number } & SearchSortParams) => Promise<SkipLimitPage<T>>;
  /** An investee already knows who the investee is. */
  showInvestee?: boolean;
  /** Filters, shown with the refresh button at the top of the list. */
  filters?: ReactNode;
  emptyText: string;
}

/** The one transaction list: staff, investors and investees all read the same columns (README sec. 4). */
export function TransactionList<T extends TransactionSummary>({ label, basePath, queryKey, fetchPage, showInvestee = true, filters, emptyText }: Props<T>) {
  const { format } = useMoney();
  const [pageSize, setPageSize] = useState(25);
  const controls = useListControls();
  const query = useInfiniteQuery({
    queryKey: [...queryKey, pageSize, controls.key],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchPage({ skip: pageParam, limit: pageSize, ...controls.params }),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });
  const pages = query.data?.pages.map((page) => page.items) ?? [];
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const refreshButton = <RefreshButton onClick={() => void query.refetch()} busy={query.isFetching} />;

  const columns: Column<T>[] = [
    {
      key: 'transaction',
      header: 'Transaction',
      sortKey: 'commodity',
      flex: 1.6,
      minWidth: 220,
      cell: (row) => (
        <>
          <Link component={RouterLink} to={`${basePath}/${row._id}`} sx={{ fontWeight: 600 }}>
            {row.commodityName}
          </Link>{' '}
          <Secondary>· {row.activity}</Secondary>
        </>
      ),
    },
    ...(showInvestee ? [{ key: 'investee', header: 'Investee', sortKey: 'investee', cell: (row: T) => row.investeeName } satisfies Column<T>] : []),
    { key: 'start', header: 'Start', minWidth: 120, secondary: true, cell: (row) => formatCalendarDate(row.startDate) },
    { key: 'status', header: 'Status', sortKey: 'status', minWidth: 110, cell: (row) => <TransactionStatusChip status={row.status} /> },
    { key: 'deployed', align: 'right' as const, header: 'Deployed', minWidth: 150, secondary: true, cell: (row) => format(row.totals.deployed) },
    { key: 'repaid', align: 'right' as const, header: 'Repaid', minWidth: 150, secondary: true, cell: (row) => format(row.totals.repaid) },
    { key: 'outstanding', align: 'right' as const, header: 'Outstanding', minWidth: 150, cell: (row) => format(row.totals.outstanding) },
  ];

  return (
    <>
      {query.isError ? <Alert severity="error">{describeError(query.error)}</Alert> : null}
      <DataView
        detailTitle={(row) => `${row.commodityName} · ${row.activity}`}
        detailDescription="Everything on this transaction at a glance."
        label={label}
        columns={columns}
        getKey={(row) => row._id}
        pages={pages}
        total={query.data?.pages[0]?.total}
        hasNextPage={Boolean(query.hasNextPage)}
        loading={query.isPending}
        fetchingNext={query.isFetchingNextPage}
        onLoadNext={() => void query.fetchNextPage()}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        resetKey={`${queryKey.join('-')}-${pageSize}-${controls.key}`}
        sort={controls.sort}
        onSortChange={controls.setSort}
        toolbar={
          phone ? (
            // A phone: the search box and refresh button share one line, and the filters share the next.
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SearchBox label="Search transactions" value={controls.typed} onChange={controls.setTyped} />
                {refreshButton}
              </Box>
              {filters ? <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>{filters}</Box> : null}
            </>
          ) : (
            <>
              <SearchBox label="Search transactions" value={controls.typed} onChange={controls.setTyped} />
              {filters}
              {refreshButton}
            </>
          )
        }
        emptyText={emptyText}
      />
    </>
  );
}
