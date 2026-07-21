import "server-only";
import { db } from "@/lib/db/client";
import { galleryMedia } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";

export async function listPublishedGalleryMedia() {
  return db
    .select()
    .from(galleryMedia)
    .where(eq(galleryMedia.isPublished, true))
    .orderBy(asc(galleryMedia.sortOrder));
}
