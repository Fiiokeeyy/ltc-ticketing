"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { eq, and, gte, lt, sql } from "drizzle-orm";
import { transactions, events, tickets, paymentMethods } from "@/db/schema";
import { sendStatusUpdateEmail, sendPaymentEmail } from "@/lib/mailer";
import { requireSession } from "@/actions/authActions";

const ORDER_EXPIRY_MS = 24 * 60 * 60 * 1000;
const MAX_TICKETS_PER_ORDER = 10;

interface CreateTransactionData {
  eventId: string;
  customerName: string;
  customerEmail?: string;
  customerWhatsapp: string;
  ticketCategory: string;
  ticketQuantity: number;
  totalAmount?: number;
  paymentMethod: string;
}

/**
 * Releases quota for any pending_payment transactions older than 24 hours.
 */
export async function expireStalePendingTransactions() {
  try {
    const cutoff = new Date(Date.now() - ORDER_EXPIRY_MS);
    const staleOrders = await db
      .select({
        id: transactions.id,
        eventId: transactions.eventId,
        ticketCategory: transactions.ticketCategory,
        ticketQuantity: transactions.ticketQuantity,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.status, "pending_payment"),
          lt(transactions.createdAt, cutoff),
        ),
      );

    for (const order of staleOrders) {
      await db.transaction(async (tx) => {
        const updated = await tx
          .update(transactions)
          .set({ status: "cancelled" })
          .where(
            and(
              eq(transactions.id, order.id),
              eq(transactions.status, "pending_payment"),
            ),
          )
          .returning({ id: transactions.id });

        if (updated.length > 0) {
          await tx
            .update(tickets)
            .set({
              stockQuota: sql`${tickets.stockQuota} + ${order.ticketQuantity}`,
            })
            .where(
              and(
                eq(tickets.eventId, order.eventId),
                eq(tickets.categoryName, order.ticketCategory),
              ),
            );
        }
      });
    }
  } catch (error) {
    console.error("Error expiring stale transactions:", error);
  }
}

export async function createTransaction(data: CreateTransactionData) {
  try {
    const auth = await requireSession();
    if (!auth.ok) {
      return {
        success: false,
        error: "Silakan login terlebih dahulu untuk memesan tiket.",
      };
    }
    const { session } = auth;

    // 1. Validate inputs strictly on server
    const customerName = data.customerName?.trim() || session.name;
    const customerWhatsapp = data.customerWhatsapp?.trim() || "";
    const customerEmail = session.email.toLowerCase();
    const qty = Number(data.ticketQuantity);

    if (customerName.length < 2) {
      return { success: false, error: "Nama pemesan minimal 2 karakter." };
    }
    if (customerWhatsapp.length < 9 || customerWhatsapp.length > 20) {
      return {
        success: false,
        error: "Nomor WhatsApp harus antara 9 hingga 20 karakter.",
      };
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_TICKETS_PER_ORDER) {
      return {
        success: false,
        error: `Jumlah tiket harus antara 1 hingga ${MAX_TICKETS_PER_ORDER} tiket per transaksi.`,
      };
    }

    // Release expired holds before checking stock
    await expireStalePendingTransactions();

    // 2. Verify event exists and has not passed
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, data.eventId))
      .limit(1);

    if (!event) {
      return { success: false, error: "Pertunjukan tidak ditemukan." };
    }
    if (event.isArchived) {
      return {
        success: false,
        error: "Pertunjukan ini sudah diarsipkan dan tidak membuka pemesanan.",
      };
    }
    if (new Date(event.showDate).getTime() < Date.now()) {
      return {
        success: false,
        error: "Jadwal pertunjukan ini sudah berlalu dan tidak dapat dipesan.",
      };
    }

    // 3. Verify payment method is active
    const [pm] = await db
      .select()
      .from(paymentMethods)
      .where(
        and(
          eq(paymentMethods.id, data.paymentMethod),
          eq(paymentMethods.isActive, true),
        ),
      )
      .limit(1);

    if (!pm) {
      return {
        success: false,
        error: "Metode pembayaran tidak valid atau sedang tidak aktif.",
      };
    }

    // 4. Fetch authoritative ticket price & category from DB
    const [ticketInfo] = await db
      .select()
      .from(tickets)
      .where(
        and(
          eq(tickets.eventId, data.eventId),
          eq(tickets.categoryName, data.ticketCategory),
        ),
      )
      .limit(1);

    if (!ticketInfo) {
      return { success: false, error: "Kategori tiket tidak ditemukan." };
    }

    // Authoritative server-calculated total
    const serverTotalAmount = ticketInfo.price * qty;
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    // 5. Atomic quota decrement + order insert
    const txResult = await db.transaction(async (tx) => {
      const updated = await tx
        .update(tickets)
        .set({ stockQuota: sql`${tickets.stockQuota} - ${qty}` })
        .where(and(eq(tickets.id, ticketInfo.id), gte(tickets.stockQuota, qty)))
        .returning({ id: tickets.id });

      if (updated.length === 0) {
        return { ok: false as const };
      }

      await tx.insert(transactions).values({
        id: orderId,
        userId: session.userId,
        eventId: data.eventId,
        customerName,
        customerEmail,
        customerWhatsapp,
        ticketCategory: ticketInfo.categoryName,
        ticketQuantity: qty,
        totalAmount: serverTotalAmount,
        paymentMethod: pm.id,
        paymentProofUrl: null,
        status: "pending_payment",
        createdAt: new Date(),
      });

      return { ok: true as const };
    });

    if (!txResult.ok) {
      return {
        success: false,
        error: "Kuota tiket tidak mencukupi untuk jumlah yang dipilih.",
      };
    }

    // 6. Send payment instruction email (non-blocking)
    try {
      await sendPaymentEmail({
        orderId,
        customerName,
        customerEmail,
        eventTitle: event.title,
        eventShowDate: event.showDate,
        ticketCategory: ticketInfo.categoryName,
        ticketQuantity: qty,
        totalAmount: serverTotalAmount,
        paymentMethod: pm.id,
        paymentDetails: {
          id: pm.id,
          name: pm.name,
          type: pm.type,
          instruction: pm.instruction,
          accountNumber: pm.accountNumber,
          accountName: pm.accountName,
        },
      });
    } catch (emailError) {
      console.error("⚠️ Failed to send payment email:", emailError);
    }

    revalidatePath(`/checkout/${data.eventId}`);
    revalidatePath("/dashboard");
    revalidatePath("/tiket");

    return {
      success: true,
      orderId,
    };
  } catch (error) {
    console.error("Error creating transaction:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat membuat pesanan.",
    };
  }
}

export async function getTransactionById(orderId: string) {
  try {
    const auth = await requireSession();
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }
    const { session } = auth;

    await expireStalePendingTransactions();

    const result = await db
      .select({
        transaction: transactions,
        event: events,
      })
      .from(transactions)
      .leftJoin(events, eq(transactions.eventId, events.id))
      .where(eq(transactions.id, orderId))
      .limit(1);

    if (result.length === 0) {
      return {
        success: false,
        error: "Transaction not found",
      };
    }

    const row = result[0];
    const isOwner =
      row.transaction.userId === session.userId ||
      row.transaction.customerEmail.toLowerCase() === session.email.toLowerCase();

    if (session.role !== "admin" && !isOwner) {
      return {
        success: false,
        error: "Akses ditolak.",
      };
    }

    return {
      success: true,
      data: row,
    };
  } catch (error) {
    console.error("Error fetching transaction:", error);
    return {
      success: false,
      error: "Failed to fetch transaction",
    };
  }
}

export async function cancelTransaction(orderId: string) {
  try {
    const auth = await requireSession();
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }
    const { session } = auth;

    const existing = await db
      .select({
        transaction: transactions,
        eventTitle: events.title,
      })
      .from(transactions)
      .leftJoin(events, eq(transactions.eventId, events.id))
      .where(eq(transactions.id, orderId))
      .limit(1);

    if (existing.length === 0) {
      return {
        success: false,
        error: "Pesanan tidak ditemukan.",
      };
    }

    const { transaction, eventTitle } = existing[0];
    const isOwner =
      transaction.userId === session.userId ||
      transaction.customerEmail.toLowerCase() === session.email.toLowerCase();

    if (session.role !== "admin" && !isOwner) {
      return { success: false, error: "Akses ditolak." };
    }

    if (transaction.status !== "pending_payment") {
      return {
        success: false,
        error: "Hanya pesanan yang menunggu pembayaran yang dapat dibatalkan.",
      };
    }

    // Atomic cancel + quota restore
    const cancelled = await db.transaction(async (tx) => {
      const updated = await tx
        .update(transactions)
        .set({ status: "cancelled" })
        .where(
          and(
            eq(transactions.id, orderId),
            eq(transactions.status, "pending_payment"),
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

    if (!cancelled) {
      return {
        success: false,
        error: "Pesanan sudah diproses atau dibatalkan sebelumnya.",
      };
    }

    sendStatusUpdateEmail(
      {
        orderId: transaction.id,
        customerName: transaction.customerName,
        customerEmail: transaction.customerEmail,
        eventTitle: eventTitle || "Event LTC Indonesia",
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
      "cancelled",
    ).catch(console.error);

    revalidatePath(`/checkout/${transaction.eventId}`);
    revalidatePath(`/payment/${orderId}`);
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Error cancelling transaction:", error);
    return {
      success: false,
      error: "Failed to cancel transaction",
    };
  }
}
