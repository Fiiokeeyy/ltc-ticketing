"use server";

import { db } from "@/db";
import { testimonials } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getApprovedTestimonials() {
  try {
    const approvedTestimonials = await db
      .select({
        id: testimonials.id,
        name: testimonials.name,
        rating: testimonials.rating,
        message: testimonials.message,
        createdAt: testimonials.createdAt,
      })
      .from(testimonials)
      .where(eq(testimonials.status, "approved"))
      .orderBy(testimonials.createdAt);

    return {
      success: true,
      data: approvedTestimonials,
    };
  } catch (error) {
    console.error("Error fetching approved testimonials:", error);
    return {
      success: false,
      error: "Gagal memuat ulasan.",
      data: [],
    };
  }
}

export async function submitTestimonial() {
  return {
    success: false,
    message: "Pengiriman ulasan publik telah dinonaktifkan.",
  };
}

export async function updateTestimonialStatus() {
  return {
    success: false,
    message: "Moderasi ulasan telah dinonaktifkan.",
  };
}
