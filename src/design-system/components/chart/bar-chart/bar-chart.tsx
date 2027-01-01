// src/design-system/components/chart/bar-chart/bar-chart.tsx

import type { CartesianChartProps } from "@/design-system/components/chart/chart.type";
import {
  ChartTooltip,
  ChartTooltipContent,
} from "@/design-system/components/chart/chart-tooltip/chart-tooltip";
import { Chart, useChart } from "@chakra-ui/charts";
import { useId } from "react";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

export const BarChart = (props: CartesianChartProps) => {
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
  const rawId = useId();
  const safeId = rawId.replace(/:/g, "");
  const chart = useChart({ data, series });

  return (
    <Chart.Root w={"full"} h={height} chart={chart}>
      <ResponsiveContainer width={"100%"} height={"100%"}>
        <RechartsBarChart
          data={chart.data}
          margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        >
          <defs>
            {chart.series.map((item) => {
              const barColor = chart.color(item.color);
              const gradientId = `bar-grad-${safeId}-${String(item.name)}`;
              return (
                <linearGradient
                  key={gradientId}
                  id={gradientId}
                  x1={"0"}
                  y1={"0"}
                  x2={"0"}
                  y2={"1"}
                >
                  <stop offset={"0%"} stopColor={barColor} stopOpacity={1} />

                  <stop
                    offset={"100%"}
                    stopColor={barColor}
                    stopOpacity={0.68}
                  />
                </linearGradient>
              );
            })}
          </defs>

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
            <ChartTooltip
              cursor={{ fill: chart.color("bg.muted"), opacity: 0.45 }}
              content={<ChartTooltipContent />}
            />
          )}

          {showLegend && <Legend content={<Chart.Legend />} />}
          {chart.series.map((item) => {
            const gradientId = `bar-grad-${safeId}-${String(item.name)}`;
            return (
              <Bar
                key={item.name}
                isAnimationActive={false}
                dataKey={chart.key(item.name)}
                fill={`url(#${gradientId})`}
                radius={item.stackId ? [3, 3, 3, 3] : [6, 6, 0, 0]}
                maxBarSize={36}
                stackId={item.stackId}
              />
            );
          })}
        </RechartsBarChart>
      </ResponsiveContainer>
    </Chart.Root>
  );
};
