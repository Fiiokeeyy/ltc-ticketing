import { redirect } from "next/navigation";
import { desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { transactions, events, ticketScans } from "@/db/schema";
import { getCurrentSession } from "@/actions/authActions";
import { expireStalePendingTransactions } from "@/actions/transactionActions";
import UserDashboardClient from "@/components/dashboard/UserDashboardClient";
import LiveSync from "@/components/LiveSync";
import type { DashboardOrderItem } from "@/components/dashboard/TicketOrderCard";

export const dynamic = "force-dynamic";

async function loadDashboardOrders(userId: string, email: string) {
  await expireStalePendingTransactions();

  const rows = await db
    .select({
      id: transactions.id,
      eventId: transactions.eventId,
      eventTitle: events.title,
      eventShowDate: events.showDate,
      ticketCategory: transactions.ticketCategory,
      ticketQuantity: transactions.ticketQuantity,
      totalAmount: transactions.totalAmount,
      paymentMethod: transactions.paymentMethod,
      status: transactions.status,
      createdAt: transactions.createdAt,
    })
    .from(transactions)
    .leftJoin(events, eq(transactions.eventId, events.id))
    .where(
      or(
        eq(transactions.userId, userId),
        eq(transactions.customerEmail, email),
      ),
    )
    .orderBy(desc(transactions.createdAt));

  const verifiedIds = rows
    .filter((r) => r.status === "verified")
    .map((r) => r.id);

  const scanMap = new Map<string, { count: number; lastScannedAt: Date }>();
  if (verifiedIds.length > 0) {
    const scans = await db
      .select({
        transactionId: ticketScans.transactionId,
        scannedAt: ticketScans.scannedAt,
      })
      .from(ticketScans)
      .where(inArray(ticketScans.transactionId, verifiedIds));

    for (const s of scans) {
      const existing = scanMap.get(s.transactionId);
      if (!existing) {
        scanMap.set(s.transactionId, { count: 1, lastScannedAt: s.scannedAt });
      } else {
        scanMap.set(s.transactionId, {
          count: existing.count + 1,
          lastScannedAt:
            s.scannedAt > existing.lastScannedAt
              ? s.scannedAt
              : existing.lastScannedAt,
        });
      }
    }
  }

  const orders: DashboardOrderItem[] = rows.map((row) => {
    const scanInfo = scanMap.get(row.id);
    return {
      id: row.id,
      eventId: row.eventId,
      eventTitle: row.eventTitle ?? "Pertunjukan Teater LTC",
      eventShowDate: row.eventShowDate
        ? row.eventShowDate.toISOString()
        : row.createdAt.toISOString(),
      ticketCategory: row.ticketCategory,
      ticketQuantity: row.ticketQuantity,
      totalAmount: row.totalAmount,
      paymentMethod: row.paymentMethod,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      scannedCount: scanInfo?.count ?? 0,
      lastScannedAt: scanInfo?.lastScannedAt.toISOString() ?? null,
    };
  });

  return { orders, serverNowMs: Date.now() };
}

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?from=/dashboard");
  }

  if (session.role === "admin") {
    redirect("/admin");
  }
  if (session.role === "gate") {
    redirect("/admin/scanner");
  }

  const { orders, serverNowMs } = await loadDashboardOrders(
    session.userId,
    session.email,
  );

  return (
    <>
      <LiveSync topics={["transactions", "events"]} intervalMs={6000} />
      <UserDashboardClient
        user={{
          name: session.name,
          email: session.email,
          phone: session.phone ?? "",
          role: session.role,
        }}
        orders={orders}
        serverNowMs={serverNowMs}
      />
    </>
  );
}
