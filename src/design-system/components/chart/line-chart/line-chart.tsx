// src/design-system/components/chart/line-chart/line-chart.tsx

import type { CartesianChartProps } from "@/design-system/components/chart/chart.type";
import {
  ChartTooltip,
  ChartTooltipContent,
} from "@/design-system/components/chart/chart-tooltip/chart-tooltip";
import { Chart, useChart } from "@chakra-ui/charts";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

export const LineChart = (props: CartesianChartProps) => {
  // Props
  const {
    data,
    series,
    xAxisKey,
    height = "260px",
    showGrid = true,
    showLegend = false,
    showTooltip = true,
  } = props;

  // Hooks
  const chart = useChart({ data, series });

  return (
    <Chart.Root w={"full"} h={height} chart={chart}>
      <ResponsiveContainer width={"100%"} height={"100%"}>
        <RechartsLineChart
          data={chart.data}
          margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        >
          {showGrid && (
            <CartesianGrid
              stroke={chart.color("border.muted")}
              strokeDasharray={"3 3"}
              vertical={false}
            />
          )}

          <XAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: chart.color("fg.subtle") }}
            dataKey={chart.key(xAxisKey)}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: chart.color("fg.subtle") }}
          />
          {showTooltip && (
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          )}

          {showLegend && <Legend content={<Chart.Legend />} />}
          {chart.series.map((item) => {
            const strokeColor = chart.color(item.color);
            return (
              <Line
                key={item.name}
                type={"monotone"}
                isAnimationActive={false}
                dataKey={chart.key(item.name)}
                stroke={strokeColor}
                strokeWidth={1.5}
                dot={false}
                activeDot={{ r: 3.5, strokeWidth: 1.5, stroke: strokeColor }}
              />
            );
          })}
        </RechartsLineChart>
      </ResponsiveContainer>
    </Chart.Root>
  );
};
