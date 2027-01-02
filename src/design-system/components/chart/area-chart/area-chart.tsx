// src/design-system/components/chart/area-chart/area-chart.tsx

import type { CartesianChartProps } from "@/design-system/components/chart/chart.type";
import {
  ChartTooltip,
  ChartTooltipContent,
} from "@/design-system/components/chart/chart-tooltip/chart-tooltip";
import { Chart, useChart } from "@chakra-ui/charts";
import { useId } from "react";
import {
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

export const AreaChart = (props: CartesianChartProps) => {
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
        <RechartsAreaChart
          data={chart.data}
          margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        >
          <defs>
            {chart.series.map((item) => {
              const strokeColor = chart.color(item.color);
              const gradientId = `area-grad-${safeId}-${String(item.name)}`;
              return (
                <linearGradient
                  key={gradientId}
                  id={gradientId}
                  x1={"0"}
                  y1={"0"}
                  x2={"0"}
                  y2={"1"}
                >
                  <stop
                    offset={"0%"}
                    stopColor={strokeColor}
                    stopOpacity={0.36}
                  />

                  <stop
                    offset={"100%"}
                    stopColor={strokeColor}
                    stopOpacity={0.02}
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
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          )}

          {showLegend && <Legend content={<Chart.Legend />} />}
          {chart.series.map((item) => {
            const strokeColor = chart.color(item.color);
            const gradientId = `area-grad-${safeId}-${String(item.name)}`;
            return (
              <Area
                key={item.name}
                type={"monotone"}
                isAnimationActive={false}
                dataKey={chart.key(item.name)}
                fill={`url(#${gradientId})`}
                fillOpacity={1}
                stroke={strokeColor}
                strokeWidth={1.5}
                activeDot={{ r: 3.5, strokeWidth: 1.5, stroke: strokeColor }}
                stackId={item.stackId}
              />
            );
          })}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </Chart.Root>
  );
};
