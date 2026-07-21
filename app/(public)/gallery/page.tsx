import Image from "next/image";
import { listPublishedGalleryMedia } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const media = await listPublishedGalleryMedia();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Gallery</h1>
      {media.length === 0 ? (
        <p className="text-muted-foreground">Nothing to show yet — check back soon.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {media.map((item) => (
            <div key={item.id} className="relative aspect-square overflow-hidden rounded-md bg-muted">
              {item.mediaType === "image" ? (
                <Image src={item.url} alt={item.title} fill className="object-cover" sizes="33vw" />
              ) : (
                <video
                  src={item.url}
                  poster={item.thumbnailUrl ?? undefined}
                  controls
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
