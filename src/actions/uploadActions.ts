"use server";

import { v2 as cloudinary } from "cloudinary";
import { db } from "@/db";
import { transactions } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/actions/authActions";

const ORDER_EXPIRY_MS = 24 * 60 * 60 * 1000;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function validateCloudinaryConfig() {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Cloudinary configuration is missing. Please check your environment variables.",
    );
  }
}

export async function uploadPaymentProof(formData: FormData, orderId: string) {
  try {
    const auth = await requireSession();
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }
    const { session } = auth;

    // 1. Verify transaction existence, ownership, status, and 24h expiry
    const [tx] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, orderId))
      .limit(1);

    if (!tx) {
      return { success: false, error: "Pesanan tidak ditemukan." };
    }

    const isOwner =
      tx.userId === session.userId ||
      tx.customerEmail.toLowerCase() === session.email.toLowerCase();

    if (session.role !== "admin" && !isOwner) {
      return {
        success: false,
        error: "Akses ditolak. Anda tidak berhak mengunggah bukti untuk pesanan ini.",
      };
    }

    if (tx.status !== "pending_payment") {
      return {
        success: false,
        error:
          tx.status === "rejected"
            ? "Pesanan yang ditolak tidak dapat diunggah ulang karena kuota telah dikembalikan. Silakan buat pesanan baru."
            : "Status pesanan ini tidak dapat menerima bukti pembayaran.",
      };
    }

    const isExpired =
      Date.now() > new Date(tx.createdAt).getTime() + ORDER_EXPIRY_MS;
    if (isExpired) {
      return {
        success: false,
        error: "Batas waktu pembayaran 24 jam telah berakhir.",
      };
    }

    validateCloudinaryConfig();

    const file = formData.get("file") as File;
    if (!file) {
      return { success: false, error: "No file provided" };
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return { success: false, error: "File size exceeds 5MB limit" };
    }

    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/pdf",
    ];
    if (!validTypes.includes(file.type)) {
      return {
        success: false,
        error: "Invalid file type. Only JPG, PNG, and PDF are allowed",
      };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "ltc-ticketing/payment-proofs",
            resource_type: "auto",
            public_id: `proof-${orderId}-${Date.now()}`,
            transformation: [
              { width: 1200, height: 1600, crop: "limit" },
              { quality: "auto" },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else if (result) resolve(result);
            else reject(new Error("Upload failed without error"));
          },
        );

        uploadStream.end(buffer);
      },
    );

    await db
      .update(transactions)
      .set({
        paymentProofUrl: uploadResult.secure_url,
        status: "pending_verification",
      })
      .where(
        and(
          eq(transactions.id, orderId),
          eq(transactions.status, "pending_payment"),
        ),
      );

    revalidatePath(`/payment/${orderId}`);
    revalidatePath("/dashboard");

    return {
      success: true,
      url: uploadResult.secure_url,
      message: "Payment proof uploaded successfully",
    };
  } catch (error) {
    console.error("Error uploading payment proof:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: "Failed to upload payment proof. Please try again.",
    };
  }
}

export async function uploadQrisImage(formData: FormData) {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    validateCloudinaryConfig();

    const file = formData.get("file") as File;
    if (!file) {
      return { success: false, error: "No file provided" };
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return { success: false, error: "File size exceeds 5MB limit" };
    }

    const validTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!validTypes.includes(file.type)) {
      return {
        success: false,
        error: "Invalid file type. Only JPG, and PNG are allowed",
      };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "ltc-ticketing/qris",
            resource_type: "image",
            public_id: `qris-${Date.now()}`,
            transformation: [
              { width: 800, height: 800, crop: "limit" },
              { quality: "auto" },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else if (result) resolve(result);
            else reject(new Error("Upload failed without error"));
          },
        );

        uploadStream.end(buffer);
      },
    );

    return {
      success: true,
      url: uploadResult.secure_url,
      message: "QRIS image uploaded successfully",
    };
  } catch (error) {
    console.error("Error uploading QRIS image:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: "Failed to upload QRIS image. Please try again.",
    };
  }
}

export async function uploadPosterImage(formData: FormData) {
  try {
    const auth = await requireSession(["admin"]);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    validateCloudinaryConfig();

    const file = formData.get("file") as File;
    if (!file) {
      return { success: false, error: "No file provided" };
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return { success: false, error: "File size exceeds 5MB limit" };
    }

    const validTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!validTypes.includes(file.type)) {
      return {
        success: false,
        error: "Invalid file type. Only JPG, and PNG are allowed",
      };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "ltc-ticketing/posters",
            resource_type: "image",
            public_id: `poster-${Date.now()}`,
            transformation: [
              { width: 1200, height: 1600, crop: "limit" },
              { quality: "auto" },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else if (result) resolve(result);
            else reject(new Error("Upload failed without error"));
          },
        );

        uploadStream.end(buffer);
      },
    );

    return {
      success: true,
      url: uploadResult.secure_url,
      message: "Poster image uploaded successfully",
    };
  } catch (error) {
    console.error("Error uploading Poster image:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: "Failed to upload Poster image. Please try again.",
    };
  }
}
