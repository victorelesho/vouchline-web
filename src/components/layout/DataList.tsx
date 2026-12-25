import {
  Box,
  Card,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { ReactNode } from 'react';

export interface Column<Row> {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
}

interface DataListProps<Row> {
  /** The first column is the row's title on a phone. */
  columns: Column<Row>[];
  rows: Row[];
  getKey: (row: Row) => string;
  /** Buttons for a row. Rendered at the end of the row, or at the bottom of the card on a phone. */
  actions?: (row: Row) => ReactNode;
  loading?: boolean;
  label: string;
}

const SKELETON_ROWS = 4;

/** A table on a large screen; the same rows as cards on a phone (web.md 7.1e). */
export function DataList<Row>({ columns, rows, getKey, actions, loading, label }: DataListProps<Row>) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const [first, ...rest] = columns;

  if (phone) {
    return (
      <Box component="ul" aria-label={label} sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {loading
          ? Array.from({ length: SKELETON_ROWS }, (_, index) => <Skeleton key={index} variant="rounded" height={96} />)
          : rows.map((row) => (
              <Card component="li" key={getKey(row)} sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                {first ? <Box sx={{ fontWeight: 600 }}>{first.cell(row)}</Box> : null}
                {rest.map((column) => (
                  <Box key={column.key} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      {column.header}
                    </Typography>
                    <Box sx={{ textAlign: 'right' }}>{column.cell(row)}</Box>
                  </Box>
                ))}
                {actions ? <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mx: -1 }}>{actions(row)}</Box> : null}
              </Card>
            ))}
      </Box>
    );
  }

  return (
    <Card>
      <TableContainer>
        <Table aria-label={label}>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.key}>{column.header}</TableCell>
              ))}
              {actions ? (
                <TableCell>
                  <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
                    Actions
                  </Box>
                </TableCell>
              ) : null}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={columns.length + (actions ? 1 : 0)}>
                      <Skeleton variant="text" height={32} />
                    </TableCell>
                  </TableRow>
                ))
              : rows.map((row) => (
                  <TableRow key={getKey(row)} hover>
                    {columns.map((column) => (
                      <TableCell key={column.key}>{column.cell(row)}</TableCell>
                    ))}
                    {actions ? (
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end', flexWrap: 'wrap' }}>{actions(row)}</Box>
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}
