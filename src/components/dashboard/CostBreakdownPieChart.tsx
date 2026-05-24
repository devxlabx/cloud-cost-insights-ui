"use client";

/**
 * Pie chart showing cost distribution by service category.
 * @author Yassim BEN HADDOU
 */

import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface PieDatum {
  name: string;
  value: number;
}

interface CostBreakdownPieChartProps {
  data: PieDatum[];
  colors: string[];
}

export function CostBreakdownPieChart({
  data,
  colors,
}: CostBreakdownPieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="46%"
          outerRadius={90}
          dataKey="value"
          label={({ name, value }: { name: string; value: number }) =>
            `${name} ${value}%`
          }
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${entry.name}`}
              fill={colors[index % colors.length]}
            />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [`${value}%`, "Share"]} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value: string) => (
            <span className="text-xs">{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
