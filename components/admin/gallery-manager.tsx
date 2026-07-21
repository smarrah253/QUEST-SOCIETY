"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MediaUploader } from "@/components/admin/media-uploader";
import {
  createGalleryItemAction,
  updateGalleryItemAction,
  deleteGalleryItemAction,
} from "@/app/actions/admin/gallery";

export interface GalleryItemData {
  id: number;
  title: string;
  mediaType: "image" | "video";
  url: string;
  category: "event" | "press" | "brand";
  isPublished: boolean;
}

export function GalleryManager({ items }: { items: GalleryItemData[] }) {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    title: "",
    category: "event" as GalleryItemData["category"],
    mediaType: "image" as GalleryItemData["mediaType"],
    url: "",
  });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.url) {
      toast.error("Upload a file first");
      return;
    }
    startTransition(async () => {
      await createGalleryItemAction({
        title: form.title,
        mediaType: form.mediaType,
        url: form.url,
        category: form.category,
        sortOrder: 0,
        isPublished: true,
      });
      setForm({ title: "", category: "event", mediaType: "image", url: "" });
      toast.success("Added to gallery");
    });
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="max-w-md space-y-3 rounded-md border p-4">
        <Input
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
        />
        <div className="flex gap-2">
          <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v as GalleryItemData["category"] }))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="event">Event</SelectItem>
              <SelectItem value="press">Press</SelectItem>
              <SelectItem value="brand">Brand</SelectItem>
            </SelectContent>
          </Select>
          <Select value={form.mediaType} onValueChange={(v) => setForm((f) => ({ ...f, mediaType: v as GalleryItemData["mediaType"] }))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="video">Video</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <MediaUploader
          accept={form.mediaType === "video" ? "video/*" : "image/*"}
          label={form.url ? "Replace file" : "Upload file"}
          onUploaded={(url) => setForm((f) => ({ ...f, url }))}
        />
        <Button type="submit" disabled={isPending}>Add to gallery</Button>
      </form>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="space-y-2">
            <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
              {item.mediaType === "image" ? (
                <Image src={item.url} alt={item.title} fill className="object-cover" />
              ) : (
                <video src={item.url} className="h-full w-full object-cover" />
              )}
            </div>
            <p className="truncate text-sm">{item.title}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => startTransition(() => updateGalleryItemAction(item.id, { isPublished: !item.isPublished }))}
              >
                {item.isPublished ? "Unpublish" : "Publish"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => startTransition(() => deleteGalleryItemAction(item.id))}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
