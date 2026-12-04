"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import type { Market } from "@/lib/markets";
import { buildSparkSeries } from "@/lib/marketResearch";
import { formatUsd } from "@/lib/markets";

export function MarketChart({
  market,
  accent = "#000000",
  height = 180,
}: {
  market: Market;
  accent?: string;
  height?: number;
}) {
  const data = buildSparkSeries(market);

  return (
    <div className="w-full" style={{ height }} aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`fill-${market.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity={0.28} />
              <stop offset="100%" stopColor={accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis domain={["dataMin", "dataMax"]} hide />
          <Tooltip
            cursor={{ stroke: accent, strokeOpacity: 0.25 }}
            contentStyle={{
              background: "rgba(18,18,18,0.95)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 0,
              fontSize: 12,
              padding: "8px 10px",
              color: "#fff",
            }}
            formatter={(value) => [
              formatUsd(Number(value), market.price > 100 ? 0 : 2),
              "Illustrative",
            ]}
            labelFormatter={() => "Synthetic path"}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={accent}
            strokeWidth={1.5}
            fill={`url(#fill-${market.id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
