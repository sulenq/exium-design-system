// src/design-system/components/chart/sparkline/sparkline.tsx

import type { SparklineProps } from "@/design-system/components/chart/chart.type";
import { Chart, useChart } from "@chakra-ui/charts";
import { useId } from "react";
import {
  Area,
  AreaChart as RechartsAreaChart,
  ResponsiveContainer,
  YAxis,
} from "recharts";

export const Sparkline = (props: SparklineProps) => {
  // Props
  const {
    data,
    dataKey,
    color = "blue.solid",
    height = "60px",
    width = "200px",
  } = props;

  // Hooks
  const rawId = useId();
  const gradientId = `sparkline-fill-${rawId.replace(/:/g, "")}`;
  const chart = useChart({
    data,
    series: [{ name: dataKey, color }],
  });

  // Derived Values
  const resolvedColor = chart.color(color);

  return (
    <Chart.Root w={width} h={height} chart={chart} pointerEvents={"none"}>
      <ResponsiveContainer width={"100%"} height={"100%"}>
        <RechartsAreaChart
          data={chart.data}
          margin={{ top: 2, right: 0, left: 0, bottom: 2 }}
        >
          <YAxis hide={true} domain={["dataMin", "dataMax"]} />

          <defs>
            <linearGradient id={gradientId} x1={"0"} y1={"0"} x2={"0"} y2={"1"}>
              <stop
                offset={"0%"}
                stopColor={resolvedColor}
                stopOpacity={0.14}
              />

              <stop offset={"100%"} stopColor={resolvedColor} stopOpacity={0} />
            </linearGradient>
          </defs>

          <Area
            type={"monotone"}
            isAnimationActive={false}
            dataKey={chart.key(dataKey)}
            dot={false}
            activeDot={false}
            fill={`url(#${gradientId})`}
            fillOpacity={1}
            stroke={resolvedColor}
            strokeWidth={1.25}
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </Chart.Root>
  );
};
