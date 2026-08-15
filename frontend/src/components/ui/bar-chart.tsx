"use client";

import { useMemo } from "react";

interface DataPoint {
  month: string;
  count: number;
  revenue?: number;
}

interface Props {
  data: DataPoint[];
  variant?: "users" | "bookings";
  height?: number;
}

const BAR_MAX_WIDTH = 40;

export default function BarChart({ data, variant = "users", height = 180 }: Props) {
  const maxVal = useMemo(() => Math.max(...data.map((d) => d.count), 1), [data]);

  const color = variant === "users" ? "from-indigo-500/80 to-indigo-400/60" : "from-amber-500/80 to-amber-400/60";
  const hoverColor = variant === "users" ? "bg-indigo-500" : "bg-amber-500";
  const labelColor = variant === "users" ? "text-indigo-300" : "text-amber-300";

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${Math.max(data.length * 50, 200)} ${height + 30}`}
        className="w-full min-w-[200px]"
        preserveAspectRatio="xMidYMid meet"
      >
        {data.map((d, i) => {
          const x = i * 50 + 10;
          const barH = (d.count / maxVal) * (height - 10);
          const y = height - barH;

          return (
            <g key={d.month}>
              <rect
                x={x}
                y={y}
                width={BAR_MAX_WIDTH}
                height={Math.max(barH, 2)}
                rx={4}
                className={`fill-current ${color} hover:opacity-80 transition-opacity cursor-pointer`}
              />
              <text
                x={x + BAR_MAX_WIDTH / 2}
                y={height + 14}
                textAnchor="middle"
                className="fill-current text-[9px] text-muted"
              >
                {d.month}
              </text>
              <title>
                {d.month}: {d.count}{d.revenue ? ` (PKR ${d.revenue.toLocaleString()})` : ""}
              </title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
