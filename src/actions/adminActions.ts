"use server";

import { db } from "@/db";
import { transactions, events, tickets } from "@/db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { sendETicketEmail, sendStatusUpdateEmail } from "@/lib/mailer";
import { requireSession } from "@/actions/authActions";

interface ActionResult {
  success: boolean;
  message: string;
}

/**
 * Verify payment for a transaction (Admin Only)
 */
export async function verifyPayment(orderId: string): Promise<ActionResult> {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, message: auth.error };
    }

    if (!orderId || orderId.trim().length === 0) {
      return {
        success: false,
        message: "ID pesanan tidak valid.",
      };
    }

    const existingTransaction = await db
      .select({
        id: transactions.id,
        eventId: transactions.eventId,
        customerName: transactions.customerName,
        customerEmail: transactions.customerEmail,
        ticketCategory: transactions.ticketCategory,
        ticketQuantity: transactions.ticketQuantity,
        totalAmount: transactions.totalAmount,
        paymentMethod: transactions.paymentMethod,
        paymentProofUrl: transactions.paymentProofUrl,
        status: transactions.status,
        eventTitle: events.title,
        eventShowDate: events.showDate,
      })
      .from(transactions)
      .leftJoin(events, eq(transactions.eventId, events.id))
      .where(eq(transactions.id, orderId))
      .limit(1);

    if (existingTransaction.length === 0) {
      return {
        success: false,
        message: "Transaksi tidak ditemukan.",
      };
    }

    const transaction = existingTransaction[0];

    if (transaction.status === "verified") {
      return {
        success: false,
        message: "Transaksi sudah diverifikasi sebelumnya.",
      };
    }

    if (transaction.status === "cancelled") {
      return {
        success: false,
        message: "Transaksi yang sudah dibatalkan tidak dapat diverifikasi.",
      };
    }

    if (!transaction.paymentProofUrl) {
      return {
        success: false,
        message: "Bukti pembayaran belum diupload.",
      };
    }

    await db
      .update(transactions)
      .set({ status: "verified" })
      .where(eq(transactions.id, orderId));

    try {
      await sendETicketEmail({
        orderId: transaction.id,
        customerName: transaction.customerName,
        customerEmail: transaction.customerEmail,
        eventTitle: transaction.eventTitle ?? "Pertunjukan LTC Indonesia",
        eventShowDate: transaction.eventShowDate,
        ticketCategory: transaction.ticketCategory,
        ticketQuantity: transaction.ticketQuantity,
        totalAmount: transaction.totalAmount,
        paymentMethod: transaction.paymentMethod,
      });
    } catch (emailError) {
      console.error("Failed to send e-ticket email:", emailError);
    }

    revalidatePath("/admin/transactions");
    revalidatePath("/admin");
    revalidatePath("/dashboard");

    return {
      success: true,
      message:
        "Pembayaran berhasil diverifikasi dan e-tiket telah dikirim ke email pelanggan.",
    };
  } catch (error) {
    console.error("Error verifying payment:", error);
    return {
      success: false,
      message: "Terjadi kesalahan saat memverifikasi pembayaran.",
    };
  }
}

/**
 * Reject payment for a transaction (Admin Only)
 */
export async function rejectPayment(orderId: string): Promise<ActionResult> {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, message: auth.error };
    }

    if (!orderId || orderId.trim().length === 0) {
      return {
        success: false,
        message: "ID pesanan tidak valid.",
      };
    }

    const txRows = await db
      .select({
        transaction: transactions,
        eventTitle: events.title,
      })
      .from(transactions)
      .leftJoin(events, eq(transactions.eventId, events.id))
      .where(eq(transactions.id, orderId))
      .limit(1);

    if (txRows.length === 0) {
      return { success: false, message: "Transaksi tidak ditemukan." };
    }

    const { transaction, eventTitle } = txRows[0];

    if (
      transaction.status !== "pending_payment" &&
      transaction.status !== "pending_verification"
    ) {
      return {
        success: false,
        message: "Transaksi ini sudah berstatus final dan tidak dapat ditolak.",
      };
    }

    // Atomic status transition + quota restore (prevents double-refund)
    const rejected = await db.transaction(async (tx) => {
      const updated = await tx
        .update(transactions)
        .set({ status: "rejected" })
        .where(
          and(
            eq(transactions.id, orderId),
            inArray(transactions.status, [
              "pending_payment",
              "pending_verification",
            ]),
          ),
        )
        .returning({ id: transactions.id });

      if (updated.length === 0) return false;

      await tx
        .update(tickets)
        .set({
          stockQuota: sql`${tickets.stockQuota} + ${transaction.ticketQuantity}`,
        })
        .where(
          and(
            eq(tickets.eventId, transaction.eventId),
            eq(tickets.categoryName, transaction.ticketCategory),
          ),
        );

      return true;
    });

    if (!rejected) {
      return {
        success: false,
        message: "Transaksi sudah diproses sebelumnya.",
      };
    }

    sendStatusUpdateEmail(
      {
        orderId: transaction.id,
        customerName: transaction.customerName,
        customerEmail: transaction.customerEmail,
        eventTitle: eventTitle ?? "Event LTC Indonesia",
        ticketCategory: transaction.ticketCategory,
        ticketQuantity: transaction.ticketQuantity,
        totalAmount: transaction.totalAmount,
        paymentMethod:
          (transaction.paymentMethod as
            | "qris"
            | "mybca"
            | "blu"
            | "superbank") || "qris",
      },
      "rejected",
    ).catch(console.error);

    revalidatePath("/admin/transactions");
    revalidatePath("/admin");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Pembayaran ditolak.",
    };
  } catch (error) {
    console.error("Error rejecting payment:", error);
    return {
      success: false,
      message: "Terjadi kesalahan saat menolak pembayaran.",
    };
  }
}
