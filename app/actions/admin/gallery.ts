"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { galleryMedia } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/require-admin";

const gallerySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  mediaType: z.enum(["image", "video"]),
  url: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  category: z.enum(["event", "press", "brand"]),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.coerce.boolean().default(false),
});

export async function createGalleryItemAction(input: z.infer<typeof gallerySchema>) {
  await requireAdmin();
  const data = gallerySchema.parse(input);
  const [created] = await db.insert(galleryMedia).values(data).returning();
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return created;
}

export async function updateGalleryItemAction(id: number, input: Partial<z.infer<typeof gallerySchema>>) {
  await requireAdmin();
  await db.update(galleryMedia).set({ ...input, updatedAt: new Date() }).where(eq(galleryMedia.id, id));
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}

export async function deleteGalleryItemAction(id: number) {
  await requireAdmin();
  await db.delete(galleryMedia).where(eq(galleryMedia.id, id));
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}
