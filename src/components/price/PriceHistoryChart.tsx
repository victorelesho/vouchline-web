import { Box, Typography, useTheme } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import type { MarketPrice } from '../../entities/price/price.interface';
import { formatCalendarDate } from '../date-time';
import { formatMoney, useMoney } from '../money';

const CHART_HEIGHT = 240;

/**
 * The price history of one commodity (README sec. 5): price per tonne over time, in the currency it is quoted
 * in. Prices are plotted as the backend's whole minor units and every label is formatted from them, so no
 * figure is ever rebuilt with floating-point maths. A price set by hand and a live price are separate lines,
 * each named by its label (R29). A benchmark is not a contract or local price (R31).
 */
export function PriceHistoryChart({ price }: { price: MarketPrice }) {
  const theme = useTheme();
  const { exponents } = useMoneyExponents();
  const points = price.history;
  if (points.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No price history yet.
      </Typography>
    );
  }

  const dates = [...new Set(points.map((point) => point.observedDate))].sort();
  const labels = [...new Set(points.map((point) => point.label))];
  const colors = [theme.palette.primary.main, theme.palette.secondary.main, theme.palette.text.secondary];
  const currency = points[0]!.price.currency;
  const show = (amount: number) => formatMoney({ amount, currency }, exponents);
  const first = dates[0]!;
  const last = dates[dates.length - 1]!;

  return (
    <Box>
      <LineChart
        height={CHART_HEIGHT}
        xAxis={[{ scaleType: 'point', data: dates, valueFormatter: (value: string) => formatCalendarDate(value) }]}
        yAxis={[{ valueFormatter: (value: number | null) => (value === null ? '' : show(value)), width: 110 }]}
        series={labels.map((label, index) => ({
          id: label,
          label,
          color: colors[index % colors.length],
          showMark: true,
          connectNulls: true,
          data: dates.map((date) => points.find((point) => point.observedDate === date && point.label === label)?.price.amount ?? null),
          valueFormatter: (value: number | null) => (value === null ? '' : `${show(value)} per tonne`),
        }))}
        margin={{ left: 8, right: 16, top: 16, bottom: 8 }}
        aria-label={`${price.commodityName} price history`}
      />
      <Typography variant="body2" color="text.secondary">
        {points.length === 1 ? `One price so far, for ${formatCalendarDate(first)}.` : `${points.length} prices, from ${formatCalendarDate(first)} to ${formatCalendarDate(last)}.`} Per tonne in {currency}.
      </Typography>
    </Box>
  );
}

/** The decimal places per currency come from the backend's session, like every other money display. */
function useMoneyExponents() {
  const { decimalsOf } = useMoney();
  return { exponents: { NGN: decimalsOf('NGN'), USD: decimalsOf('USD') } as Record<string, number> };
}
