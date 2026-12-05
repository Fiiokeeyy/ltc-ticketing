"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { TrendingUp } from "lucide-react";

interface RevenueData {
  eventName: string;
  revenue: number;
  ticketsSold?: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  totalRevenue: number;
}

const BAR_COLORS = ["#f97316", "#111827", "#fb923c", "#3f3f46", "#ea580c"];

export default function RevenueChart({ data, totalRevenue }: RevenueChartProps) {
  return (
    <div className="neu-out flex h-full flex-col rounded-3xl bg-white p-6 sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-orange-600 uppercase">
            Pendapatan Terverifikasi
          </p>
          <p className="font-mono mt-1 text-2xl font-extrabold text-[#111827] sm:text-3xl">
            Rp {totalRevenue.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Distribusi pendapatan per judul pertunjukan pada periode terpilih
          </p>
        </div>
        <div className="neu-in flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-orange-500">
          <TrendingUp className="h-5 w-5" />
        </div>
      </div>

      <div className="min-h-[300px] flex-1">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={data}
              margin={{ top: 12, right: 12, left: 4, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="eventName"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#52525b", fontSize: 12, fontWeight: 600 }}
                tickMargin={12}
                tickFormatter={(value: string) =>
                  value.length > 18 ? `${value.slice(0, 18)}...` : value
                }
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                width={72}
                tickFormatter={(value: number) => {
                  if (value >= 1_000_000) {
                    return `Rp ${(value / 1_000_000).toFixed(1)}Jt`;
                  }
                  if (value >= 1_000) {
                    return `Rp ${(value / 1_000).toFixed(0)}rb`;
                  }
                  return `Rp ${value}`;
                }}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const item = payload[0].payload as RevenueData;
                  return (
                    <div className="rounded-2xl bg-[#111827] px-4 py-3 text-white shadow-xl">
                      <p className="text-xs font-bold text-zinc-300">
                        {item.eventName}
                      </p>
                      <p className="font-mono mt-1 text-base font-extrabold text-orange-400">
                        Rp {Number(item.revenue).toLocaleString("id-ID")}
                      </p>
                      {typeof item.ticketsSold === "number" && (
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          {item.ticketsSold} tiket terverifikasi
                        </p>
                      )}
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="revenue"
                maxBarSize={56}
                radius={[10, 10, 0, 0]}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={BAR_COLORS[index % BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="neu-in flex h-[300px] items-center justify-center rounded-2xl p-6 text-center">
            <div>
              <p className="text-sm font-bold text-[#111827]">
                Belum Ada Pendapatan Terverifikasi
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Grafik akan muncul setelah transaksi terverifikasi pada periode ini.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
