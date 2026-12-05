import { db } from "@/db";
import { transactions, events, ticketScans } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { NextResponse, NextRequest } from "next/server";
import { getTransactionDateFilter } from "@/lib/dateFilter";
import { expireStalePendingTransactions } from "@/actions/transactionActions";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await expireStalePendingTransactions();

    const { searchParams } = new URL(request.url);
    const monthStr = searchParams.get("month");
    const yearStr = searchParams.get("year");

    const conditions = getTransactionDateFilter(monthStr, yearStr);

    const [allTransactions, allEvents] = await Promise.all([
      db.select().from(transactions).where(conditions),
      db.select().from(events),
    ]);

    const verifiedTxs = allTransactions.filter((t) => t.status === "verified");
    const verifiedIds = verifiedTxs.map((t) => t.id);

    const verifiedTicketsCount = verifiedTxs.reduce(
      (sum, t) => sum + t.ticketQuantity,
      0,
    );

    const scannedTicketsCount =
      verifiedIds.length > 0
        ? (
            await db
              .select({ id: ticketScans.id })
              .from(ticketScans)
              .where(inArray(ticketScans.transactionId, verifiedIds))
          ).length
        : 0;

    const totalTickets = allTransactions
      .filter((t) => t.status !== "cancelled" && t.status !== "rejected")
      .reduce((sum, t) => sum + t.ticketQuantity, 0);

    const pendingVerification = allTransactions.filter(
      (t) => t.status === "pending_verification",
    ).length;

    const totalRevenue = verifiedTxs.reduce((sum, t) => sum + t.totalAmount, 0);

    const statusData = {
      verified: verifiedTxs.length,
      pending_verification: pendingVerification,
      pending_payment: allTransactions.filter(
        (t) => t.status === "pending_payment",
      ).length,
      rejected: allTransactions.filter((t) => t.status === "rejected").length,
      cancelled: allTransactions.filter((t) => t.status === "cancelled").length,
    };

    const revenueMap = new Map<
      string,
      { eventName: string; revenue: number; ticketsSold: number }
    >();

    for (const e of allEvents) {
      revenueMap.set(e.id, {
        eventName: e.title,
        revenue: 0,
        ticketsSold: 0,
      });
    }

    for (const t of verifiedTxs) {
      const current = revenueMap.get(t.eventId);
      if (current) {
        current.revenue += t.totalAmount;
        current.ticketsSold += t.ticketQuantity;
      }
    }

    const revenueByEvent = Array.from(revenueMap.values())
      .filter((item) => item.revenue > 0)
      .sort((a, b) => b.revenue - a.revenue);

    return NextResponse.json({
      totalTickets,
      verifiedTicketsCount,
      scannedTicketsCount,
      pendingVerification,
      totalRevenue,
      totalTransactions: allTransactions.length,
      statusData,
      revenueByEvent,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 },
    );
  }
}
