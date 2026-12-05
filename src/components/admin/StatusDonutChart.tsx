"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface StatusData {
  verified: number;
  pending_verification: number;
  pending_payment: number;
  rejected: number;
  cancelled: number;
}

interface StatusDonutChartProps {
  data: StatusData;
}

const STATUS_META = [
  {
    key: "verified" as const,
    label: "Terverifikasi",
    color: "#f97316",
  },
  {
    key: "pending_verification" as const,
    label: "Perlu Verifikasi",
    color: "#111827",
  },
  {
    key: "pending_payment" as const,
    label: "Menunggu Bayar",
    color: "#94a3b8",
  },
  {
    key: "rejected" as const,
    label: "Ditolak",
    color: "#d97706",
  },
  {
    key: "cancelled" as const,
    label: "Dibatalkan",
    color: "#dc2626",
  },
];

export default function StatusDonutChart({ data }: StatusDonutChartProps) {
  const totalCount =
    data.verified +
    data.pending_verification +
    data.pending_payment +
    data.rejected +
    data.cancelled;

  const nonZeroData = STATUS_META.map((item) => ({
    name: item.label,
    value: data[item.key],
    color: item.color,
  })).filter((d) => d.value > 0);

  return (
    <div className="neu-out flex h-full flex-col justify-between rounded-3xl bg-white p-6 sm:p-7">
      <div className="mb-4 border-b border-zinc-100 pb-4">
        <p className="text-[11px] font-bold tracking-wider text-orange-600 uppercase">
          Komposisi Pesanan
        </p>
        <h3 className="font-display mt-1 text-xl font-bold text-[#111827]">
          Status Transaksi
        </h3>
      </div>

      {/* Center Donut with Total Overlay */}
      <div className="relative mx-auto flex h-[220px] w-full max-w-[240px] items-center justify-center">
        {totalCount > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={nonZeroData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={86}
                  paddingAngle={4}
                  cornerRadius={6}
                  dataKey="value"
                  stroke="none"
                >
                  {nonZeroData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const entry = payload[0].payload as {
                      name: string;
                      value: number;
                    };
                    const pct =
                      totalCount > 0
                        ? Math.round((entry.value / totalCount) * 100)
                        : 0;
                    return (
                      <div className="rounded-xl bg-[#111827] px-3 py-2 text-xs text-white shadow-lg">
                        <p className="font-bold">{entry.name}</p>
                        <p className="font-mono text-orange-400">
                          {entry.value} ({pct}%)
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-2xl font-extrabold text-[#111827]">
                {totalCount}
              </span>
              <span className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                Total Order
              </span>
            </div>
          </>
        ) : (
          <div className="neu-in flex h-44 w-44 flex-col items-center justify-center rounded-full text-center">
            <span className="font-mono text-xl font-bold text-zinc-400">0</span>
            <span className="text-[11px] font-medium text-zinc-500">
              Belum ada order
            </span>
          </div>
        )}
      </div>

      {/* Custom Aligned Breakdown List */}
      <div className="mt-4 space-y-2 border-t border-zinc-100 pt-4">
        {STATUS_META.map((item) => {
          const count = data[item.key];
          const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-zinc-700">
                  {item.label}
                </span>
              </div>
              <div className="font-mono flex items-center gap-2">
                <span className="font-bold text-[#111827]">{count}</span>
                <span className="w-9 text-right text-[11px] text-zinc-500">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
