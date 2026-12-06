"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { CountingNumber } from "@/components/motion/MotionPrimitives";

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
        <h3 className="font-display text-lg font-bold text-[#111827] sm:text-xl">
          Distribusi Status Transaksi
        </h3>
        <p className="mt-0.5 text-xs text-zinc-500">
          Komposisi seluruh pesanan pada periode terpilih
        </p>
      </div>

      {/* Neomorphic Sculpted Donut Track + Raised Center Hub */}
      <div className="relative mx-auto my-2 flex h-[236px] w-[236px] items-center justify-center">
        {/* Outer Raised Neomorphic Bezel */}
        <div
          aria-hidden="true"
          className="neu-out absolute h-[214px] w-[214px] rounded-full"
        />
        {/* Recessed Circular Groove Channel */}
        <div
          aria-hidden="true"
          className="neu-in absolute h-[192px] w-[192px] rounded-full"
        />

        {totalCount > 0 ? (
          <>
            {/* Inner Raised Neomorphic White Center Disc (sits cleanly inside donut hole) */}
            <div className="neu-out pointer-events-none absolute z-[1] flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full text-center">
              <span className="font-sans text-2xl font-extrabold tabular-nums text-[#111827]">
                <CountingNumber value={totalCount} formatId />
              </span>
              <span className="mt-0.5 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                Total Order
              </span>
            </div>

            <div className="relative z-10 h-[236px] w-[236px]">
              <ResponsiveContainer width="100%" height={236}>
                <PieChart>
                  <defs>
                    <filter
                      id="ltcDonutRelief"
                      x="-20%"
                      y="-20%"
                      width="140%"
                      height="140%"
                    >
                      <feDropShadow
                        dx="0"
                        dy="3"
                        stdDeviation="3"
                        floodColor="#0f172a"
                        floodOpacity="0.16"
                      />
                    </filter>
                  </defs>
                  <Pie
                    data={nonZeroData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={86}
                    paddingAngle={4}
                    cornerRadius={8}
                    dataKey="value"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth={1.5}
                    style={{ filter: "url(#ltcDonutRelief)" }}
                  >
                    {nonZeroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    wrapperStyle={{ zIndex: 30 }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) {
                        return null;
                      }
                      const entry = payload[0].payload as {
                        name: string;
                        value: number;
                      };
                      const pct =
                        totalCount > 0
                          ? Math.round((entry.value / totalCount) * 100)
                          : 0;
                      return (
                        <div className="rounded-xl bg-[#111827] px-3 py-2 text-xs text-white shadow-xl">
                          <p className="font-bold">{entry.name}</p>
                          <p className="font-sans tabular-nums text-orange-400">
                            {entry.value} ({pct}%)
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <div className="neu-out relative z-10 flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full text-center">
            <span className="font-sans text-2xl font-bold tabular-nums text-zinc-400">
              0
            </span>
            <span className="mt-0.5 text-[10px] font-semibold text-zinc-500">
              Belum ada order
            </span>
          </div>
        )}
      </div>

      {/* Custom Aligned Neomorphic Breakdown List */}
      <div className="mt-4 space-y-2 border-t border-zinc-100 pt-4">
        {STATUS_META.map((item) => {
          const count = data[item.key];
          const pct =
            totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition-colors hover:bg-[#eef1f6]/60"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white shadow-xs"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-zinc-700">
                  {item.label}
                </span>
              </div>
              <div className="font-sans flex items-center gap-2.5 tabular-nums">
                <span className="font-bold text-[#111827]">{count}</span>
                <span className="neu-in min-w-[42px] rounded-lg px-1.5 py-0.5 text-center text-[11px] font-semibold text-zinc-600">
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
