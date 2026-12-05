import { redirect } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { transactions, events } from "@/db/schema";
import { getCurrentSession } from "@/actions/authActions";
import { expireStalePendingTransactions } from "@/actions/transactionActions";
import UserDashboardClient from "@/components/dashboard/UserDashboardClient";
import type { DashboardOrderItem } from "@/components/dashboard/TicketOrderCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?from=/dashboard");
  }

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
        eq(transactions.userId, session.userId),
        eq(transactions.customerEmail, session.email),
      ),
    )
    .orderBy(desc(transactions.createdAt));

  const orders: DashboardOrderItem[] = rows.map((row) => ({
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
  }));

  return (
    <UserDashboardClient
      user={{
        name: session.name,
        email: session.email,
        phone: session.phone ?? "",
        role: session.role,
      }}
      orders={orders}
    />
  );
}
