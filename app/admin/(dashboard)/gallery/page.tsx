import { db } from "@/lib/db/client";
import { galleryMedia } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { GalleryManager } from "@/components/admin/gallery-manager";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const items = await db.select().from(galleryMedia).orderBy(desc(galleryMedia.createdAt));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight">Gallery</h1>
      <GalleryManager items={items} />
    </div>
  );
}
