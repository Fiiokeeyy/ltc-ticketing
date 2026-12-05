"use server";

import { db } from "@/db";
import { transactions, events, ticketScans } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { requireSession } from "@/actions/authActions";

export interface ScanResult {
  success: boolean;
  message: string;
  data?: {
    customerName: string;
    eventTitle: string;
    ticketCategory: string;
    ticketQuantity: number;
    ticketIndex: string;
  };
}

const SHOW_SCAN_GRACE_MS = 24 * 60 * 60 * 1000;

export async function verifyTicket(qrData: string): Promise<ScanResult> {
  try {
    const auth = await requireSession(["admin", "gate"]);
    if (!auth.ok) {
      return { success: false, message: auth.error };
    }

    if (!qrData) {
      return { success: false, message: "QR Code tidak terbaca" };
    }

    const lastDashIndex = qrData.lastIndexOf("-");
    if (lastDashIndex === -1) {
      return { success: false, message: "Format QR Code tidak valid" };
    }

    const transactionId = qrData.substring(0, lastDashIndex).trim();
    const ticketIndexStr = qrData.substring(lastDashIndex + 1).trim();
    const ticketIndexNum = Number(ticketIndexStr);

    if (
      !transactionId ||
      !Number.isInteger(ticketIndexNum) ||
      ticketIndexNum < 1
    ) {
      return { success: false, message: "Indeks tiket pada QR Code tidak valid" };
    }

    const [transaction] = await db
      .select({
        id: transactions.id,
        status: transactions.status,
        customerName: transactions.customerName,
        ticketCategory: transactions.ticketCategory,
        ticketQuantity: transactions.ticketQuantity,
        eventTitle: events.title,
        eventShowDate: events.showDate,
      })
      .from(transactions)
      .leftJoin(events, eq(transactions.eventId, events.id))
      .where(eq(transactions.id, transactionId))
      .limit(1);

    if (!transaction) {
      return {
        success: false,
        message: "Tiket Tidak Valid (Data tidak ditemukan)",
      };
    }

    if (transaction.status !== "verified") {
      return { success: false, message: "Pembayaran Belum Lunas" };
    }

    if (ticketIndexNum > transaction.ticketQuantity) {
      return {
        success: false,
        message: "Nomor lembar tiket melebihi jumlah pembelian",
      };
    }

    if (
      transaction.eventShowDate &&
      Date.now() > new Date(transaction.eventShowDate).getTime() + SHOW_SCAN_GRACE_MS
    ) {
      return {
        success: false,
        message: "Jadwal pertunjukan untuk tiket ini sudah berakhir",
      };
    }

    // Check if already scanned (anti-replay)
    const [existingScan] = await db
      .select({ scannedAt: ticketScans.scannedAt })
      .from(ticketScans)
      .where(
        and(
          eq(ticketScans.transactionId, transaction.id),
          eq(ticketScans.ticketIndex, ticketIndexNum),
        ),
      )
      .limit(1);

    if (existingScan) {
      const scanTimeStr = new Date(existingScan.scannedAt).toLocaleString(
        "id-ID",
        {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        },
      );
      return {
        success: false,
        message: `Tiket sudah pernah digunakan pada ${scanTimeStr} WIB`,
      };
    }

    // Record scan atomically (unique constraint protects concurrent scans)
    try {
      await db.insert(ticketScans).values({
        id: createId(),
        transactionId: transaction.id,
        ticketIndex: ticketIndexNum,
        scannedBy: auth.session.email,
        scannedAt: new Date(),
      });
    } catch {
      return {
        success: false,
        message: "Tiket sudah pernah digunakan sebelumnya",
      };
    }

    return {
      success: true,
      message: "Valid",
      data: {
        customerName: transaction.customerName,
        eventTitle: transaction.eventTitle || "Event Tidak Diketahui",
        ticketCategory: transaction.ticketCategory,
        ticketQuantity: transaction.ticketQuantity,
        ticketIndex: String(ticketIndexNum),
      },
    };
  } catch (error) {
    console.error("Scan Error:", error);
    return {
      success: false,
      message: "Terjadi kesalahan sistem saat memverifikasi tiket",
    };
  }
}
