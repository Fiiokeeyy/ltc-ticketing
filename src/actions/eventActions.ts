"use server";

import { db } from "@/db";
import { events, tickets, transactions } from "@/db/schema";
import { and, eq, lt, sql } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/actions/authActions";

interface TicketCategory {
  categoryName: string;
  price: number;
  stockQuota: number;
}

interface AddEventData {
  title: string;
  description: string;
  posterUrl: string;
  showDate: Date;
  tickets: TicketCategory[];
}

function validateEventInput(data: {
  title: string;
  showDate: Date;
  tickets?: TicketCategory[];
}): string | null {
  if (!data.title || data.title.trim().length < 2) {
    return "Judul pertunjukan minimal 2 karakter.";
  }
  const parsedDate = new Date(data.showDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Tanggal pertunjukan tidak valid.";
  }
  if (data.tickets) {
    if (data.tickets.length === 0) {
      return "Minimal harus ada 1 kategori tiket.";
    }
    for (const t of data.tickets) {
      if (!t.categoryName || t.categoryName.trim().length === 0) {
        return "Nama kategori tiket tidak boleh kosong.";
      }
      if (!Number.isFinite(Number(t.price)) || Number(t.price) < 0) {
        return "Harga tiket tidak boleh negatif.";
      }
      if (!Number.isInteger(Number(t.stockQuota)) || Number(t.stockQuota) < 0) {
        return "Kuota stok tiket harus berupa bilangan bulat minimal 0.";
      }
    }
  }
  return null;
}

export async function addEvent(data: AddEventData) {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    if (!data.tickets || data.tickets.length === 0) {
      return { success: false, error: "Minimal harus ada 1 kategori tiket." };
    }

    const validationError = validateEventInput(data);
    if (validationError) {
      return { success: false, error: validationError };
    }

    await db.transaction(async (tx) => {
      const eventId = createId();

      // 1. Insert Event
      await tx.insert(events).values({
        id: eventId,
        title: data.title,
        description: data.description,
        posterUrl: data.posterUrl,
        showDate: data.showDate,
        createdAt: new Date(),
      });

      // 2. Insert Tickets
      const ticketValues = data.tickets.map((ticket) => ({
        id: createId(),
        eventId: eventId,
        categoryName: ticket.categoryName,
        price: ticket.price,
        stockQuota: ticket.stockQuota,
      }));

      await tx.insert(tickets).values(ticketValues);
    });

    revalidateEventRoutes();
    return { success: true };
  } catch (error) {
    console.error("Error adding event:", error);
    return { success: false, error: "Gagal menambahkan event dan tiket." };
  }
}

function revalidateEventRoutes(eventId?: string) {
  revalidatePath("/admin/events");
  revalidatePath("/admin");
  revalidatePath("/tiket");
  revalidatePath("/");
  if (eventId) {
    revalidatePath(`/checkout/${eventId}`);
  }
}

interface UpdateEventData {
  title: string;
  description: string;
  posterUrl: string;
  showDate: Date;
  tickets?: TicketCategory[];
}

export async function updateEvent(id: string, data: UpdateEventData) {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    const validationError = validateEventInput(data);
    if (validationError) {
      return { success: false, error: validationError };
    }

    await db.transaction(async (tx) => {
      const nextIsArchived = new Date(data.showDate).getTime() < Date.now();

      // 1. Update event (future date reactivates automatically; past date marks archived/completed)
      await tx
        .update(events)
        .set({
          title: data.title,
          description: data.description,
          posterUrl: data.posterUrl,
          showDate: data.showDate,
          isArchived: nextIsArchived,
        })
        .where(eq(events.id, id));

      // 2. Update tickets
      if (data.tickets) {
        // Delete all old tickets
        await tx.delete(tickets).where(eq(tickets.eventId, id));

        // Insert new ones
        if (data.tickets.length > 0) {
          const ticketValues = data.tickets.map((ticket) => ({
            id: createId(),
            eventId: id,
            categoryName: ticket.categoryName,
            price: ticket.price,
            stockQuota: ticket.stockQuota,
          }));

          await tx.insert(tickets).values(ticketValues);
        }
      }
    });

    revalidateEventRoutes(id);
    return { success: true };
  } catch (error) {
    console.error("Error updating event:", error);
    return { success: false, error: "Gagal memperbarui event." };
  }
}

export async function deleteEvent(id: string) {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    const [txCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(transactions)
      .where(eq(transactions.eventId, id));

    if (Number(txCount?.count ?? 0) > 0) {
      return {
        success: false,
        error:
          "Pertunjukan tidak dapat dihapus karena sudah memiliki riwayat transaksi.",
      };
    }

    await db.delete(events).where(eq(events.id, id));

    revalidateEventRoutes(id);
    return { success: true };
  } catch (error) {
    console.error("Error deleting event:", error);
    // If the error is due to foreign key constraint (onDelete: restrict)
    if (
      error instanceof Error &&
      (error.message.includes("FOREIGN KEY") ||
        error.message.includes("constraint"))
    ) {
      return {
        success: false,
        error:
          "Gagal menghapus event karena sudah ada transaksi/tiket yang terhubung.",
      };
    }
    return { success: false, error: "Terjadi kesalahan saat menghapus event." };
  }
}

export async function toggleArchiveEvent(id: string, isArchived: boolean) {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    const [target] = await db
      .select({ id: events.id, showDate: events.showDate })
      .from(events)
      .where(eq(events.id, id))
      .limit(1);

    if (!target) {
      return { success: false, error: "Pertunjukan tidak ditemukan." };
    }

    if (new Date(target.showDate).getTime() < Date.now()) {
      await db
        .update(events)
        .set({ isArchived: true })
        .where(eq(events.id, id));
      revalidateEventRoutes(id);
      return {
        success: false,
        error:
          "Pertunjukan yang tanggalnya sudah berlalu otomatis berstatus Selesai & Diarsipkan. Ubah tanggal ke jadwal mendatang melalui Edit untuk mengaktifkannya kembali.",
      };
    }

    await db.update(events).set({ isArchived }).where(eq(events.id, id));

    revalidateEventRoutes(id);
    return { success: true };
  } catch (error) {
    console.error("Error archiving event:", error);
    return {
      success: false,
      error: "Gagal memperbarui status arsip pertunjukan.",
    };
  }
}

/**
 * Auto-archive any past-date events so database state matches automatic "Selesai & Diarsipkan" status.
 */
export async function syncCompletedEventsArchive() {
  const now = new Date();
  await db
    .update(events)
    .set({ isArchived: true })
    .where(and(lt(events.showDate, now), eq(events.isArchived, false)));
}
