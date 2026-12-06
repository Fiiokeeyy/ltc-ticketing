"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface RevenueData {
  eventName: string;
  revenue: number;
  ticketsSold?: number;
}

interface TrendPoint {
  label: string;
  revenue: number;
  ticketsSold: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  trendData?: TrendPoint[];
  totalRevenue: number;
}

function formatCompactRupiah(value: number) {
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)}Jt`;
  }
  if (value >= 1_000) {
    return `Rp ${(value / 1_000).toFixed(0)}rb`;
  }
  return `Rp ${value}`;
}

export default function RevenueChart({
  data,
  trendData = [],
  totalRevenue,
}: RevenueChartProps) {
  const [chartMode, setChartMode] = useState<"trend" | "event">(
    trendData.length > 0 ? "trend" : "event",
  );

  const effectiveMode =
    chartMode === "trend" && trendData.length === 0 && data.length > 0
      ? "event"
      : chartMode;

  const eventSeries = data.map((item) => ({
    label: item.eventName,
    revenue: item.revenue,
    ticketsSold: item.ticketsSold ?? 0,
  }));

  const activeSeries = effectiveMode === "trend" ? trendData : eventSeries;
  const gradientId =
    effectiveMode === "trend" ? "ltcTrendAreaFill" : "ltcEventAreaFill";

  return (
    <div className="neu-out flex h-full flex-col rounded-3xl bg-white p-6 sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
        <div>
          <h3 className="font-display text-lg font-bold text-[#111827] sm:text-xl">
            Tren Pendapatan &amp; Penjualan Tiket
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Agregasi order terverifikasi senilai{" "}
            <span className="font-sans font-bold tabular-nums text-[#111827]">
              Rp {totalRevenue.toLocaleString("id-ID")}
            </span>{" "}
            pada periode terpilih
          </p>
        </div>

        {/* Neomorphic Mode Switcher */}
        <div className="neu-in inline-flex rounded-xl p-1">
          <button
            type="button"
            onClick={() => setChartMode("trend")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              effectiveMode === "trend"
                ? "neu-sm text-[#111827]"
                : "text-zinc-500 hover:text-[#111827]"
            }`}
          >
            Tren Waktu
          </button>
          <button
            type="button"
            onClick={() => setChartMode("event")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              effectiveMode === "event"
                ? "neu-sm text-[#111827]"
                : "text-zinc-500 hover:text-[#111827]"
            }`}
          >
            Per Event
          </button>
        </div>
      </div>

      <div className="min-h-[300px] flex-1">
        {activeSeries.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart
              data={activeSeries}
              margin={{ top: 16, right: 18, left: 4, bottom: 16 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
                tickMargin={12}
                tickFormatter={(value: string) =>
                  value.length > 18 ? `${value.slice(0, 18)}...` : value
                }
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                width={74}
                tickFormatter={formatCompactRupiah}
              />
              <Tooltip
                cursor={{
                  stroke: "#fb923c",
                  strokeWidth: 1.5,
                  strokeDasharray: "4 4",
                }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const item = payload[0].payload as TrendPoint;
                  return (
                    <div className="rounded-2xl bg-[#111827] px-4 py-3 text-white shadow-xl">
                      <p className="text-xs font-bold text-zinc-300">
                        {item.label}
                      </p>
                      <p className="font-sans mt-1 text-base font-extrabold tabular-nums text-orange-400">
                        Rp {Number(item.revenue).toLocaleString("id-ID")}
                      </p>
                      <p className="font-sans mt-0.5 text-[11px] tabular-nums text-zinc-400">
                        {item.ticketsSold} tiket terverifikasi
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#f97316"
                strokeWidth={2.75}
                fill={`url(#${gradientId})`}
                dot={{
                  r: 4.5,
                  fill: "#f97316",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: "#ea580c",
                  stroke: "#ffffff",
                  strokeWidth: 2.5,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="neu-in flex h-[300px] items-center justify-center rounded-2xl text-center">
            <p className="max-w-xs text-sm text-zinc-500">
              Belum ada transaksi terverifikasi pada periode ini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
