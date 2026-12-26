import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import { axisClasses } from '@mui/x-charts/ChartsAxis';
import { LineChart } from '@mui/x-charts/LineChart';
import type { MarketPrice } from '../../entities/price/price.interface';
import { formatCalendarDate } from '../date-time';
import { formatMoney, useMoney } from '../money';

const CHART_HEIGHT = 200;

/**
 * The price history of one commodity (README sec. 5): price per tonne over time, in the currency it is quoted
 * in. Prices are plotted as the backend's whole minor units and every label is formatted from them, so no
 * figure is ever rebuilt with floating-point maths. A price set by hand and a live price are separate lines,
 * each named by its label (R29). A benchmark is not a contract or local price (R31).
 */
export function PriceHistoryChart({ price }: { price: MarketPrice }) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const { exponents } = useMoneyExponents();
  const points = price.history;
  if (points.length === 0) {
    return (
      <Typography color="textSecondary">
        No price history yet.
      </Typography>
    );
  }

  const dates = [...new Set(points.map((point) => point.observedDate))].sort();
  const labels = [...new Set(points.map((point) => point.label))];
  const colors = [theme.palette.primary.main, theme.palette.secondary.main, theme.palette.text.secondary];
  const currency = points[0]!.price.currency;
  const show = (amount: number) => formatMoney({ amount, currency }, exponents);
  // A phone has less width, so fewer dates are named along the bottom and the money labels take less room.
  const labelStep = Math.max(1, Math.ceil(dates.length / (phone ? 3 : 5)));
  const first = dates[0]!;
  const last = dates[dates.length - 1]!;

  const summary = points.length === 1 ? `One price so far, for ${formatCalendarDate(first)}.` : `${points.length} prices, from ${formatCalendarDate(first)} to ${formatCalendarDate(last)}.`;
  // A line needs two points; a single price is just stated.
  if (points.length === 1) {
    return (
      <Typography color="textSecondary">
        {summary} Per tonne, as quoted in {currencyName(currency)}.
      </Typography>
    );
  }

  return (
    <Box>
      <LineChart
        height={CHART_HEIGHT}
        xAxis={[{ scaleType: 'point', data: dates, disableLine: true, disableTicks: true, tickLabelInterval: (_value: string, index: number) => index % labelStep === 0, valueFormatter: (value: string) => formatCalendarDate(value) }]}
        yAxis={[{ valueFormatter: (value: number | null) => (value === null ? '' : show(value)), width: phone ? 76 : 96, disableLine: true, disableTicks: true }]}
        series={labels.map((label, index) => ({
          id: label,
          label,
          color: colors[index % colors.length],
          curve: 'monotoneX' as const,
          showMark: ({ index }: { index: number }) => index === dates.length - 1,
          connectNulls: true,
          data: dates.map((date) => points.find((point) => point.observedDate === date && point.label === label)?.price.amount ?? null),
          valueFormatter: (value: number | null) => (value === null ? '' : `${show(value)} per tonne`),
        }))}
        hideLegend={labels.length === 1}
        grid={{ horizontal: true }}
        margin={{ left: 8, right: 16, top: 12, bottom: 8 }}
        sx={{
          '& .MuiLineElement-root': { strokeWidth: 2 },
          '& .MuiChartsGrid-line': { stroke: theme.palette.divider, strokeDasharray: '3 4' },
          [`& .${axisClasses.tickLabel}`]: { fontSize: 12, fill: theme.palette.text.secondary },
        }}
        aria-label={`${price.commodityName} price history`}
      />
      <Typography color="textSecondary">
        {summary} Per tonne, as quoted in {currencyName(currency)}.
      </Typography>
    </Box>
  );
}

/** The currency in words, so a dollar quote is never mistaken for naira. */
function currencyName(code: string): string {
  return code === 'USD' ? 'US dollars (not converted to naira)' : code === 'NGN' ? 'naira' : code;
}

/** The decimal places per currency come from the backend's session, like every other money display. */
function useMoneyExponents() {
  const { decimalsOf } = useMoney();
  return { exponents: { NGN: decimalsOf('NGN'), USD: decimalsOf('USD') } as Record<string, number> };
}
