"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MediaUploader } from "@/components/admin/media-uploader";
import { createProductAction, updateProductAction } from "@/app/actions/admin/products";

export interface ProductFormValues {
  id?: number;
  name: string;
  slug: string;
  description: string;
  status: "draft" | "active" | "archived";
  isFeatured: boolean;
  primaryImageUrl: string;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProductForm({ initial }: { initial?: ProductFormValues }) {
  const [values, setValues] = useState<ProductFormValues>(
    initial ?? { name: "", slug: "", description: "", status: "draft", isFeatured: false, primaryImageUrl: "" },
  );
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function update<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        name: values.name,
        slug: values.slug,
        description: values.description || undefined,
        status: values.status,
        isFeatured: values.isFeatured,
        primaryImageUrl: values.primaryImageUrl || undefined,
      };
      try {
        if (values.id) {
          await updateProductAction(values.id, payload);
          toast.success("Product updated");
        } else {
          const created = await createProductAction(payload);
          toast.success("Product created");
          router.push(`/admin/products/${created.id}`);
          return;
        }
        router.refresh();
      } catch {
        toast.error("Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={values.name}
          onChange={(e) => {
            update("name", e.target.value);
            if (!values.id) update("slug", slugify(e.target.value));
          }}
          required
        />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" value={values.slug} onChange={(e) => update("slug", slugify(e.target.value))} required />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={values.description} onChange={(e) => update("description", e.target.value)} rows={4} />
      </div>
      <div>
        <Label>Primary image</Label>
        <div className="flex items-center gap-3">
          {values.primaryImageUrl && (
            <div className="relative h-16 w-14 overflow-hidden rounded bg-muted">
              <Image src={values.primaryImageUrl} alt="" fill className="object-cover" />
            </div>
          )}
          <MediaUploader onUploaded={(url) => update("primaryImageUrl", url)} />
        </div>
      </div>
      <div>
        <Label>Status</Label>
        <Select value={values.status} onValueChange={(v) => update("status", v as ProductFormValues["status"])}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={values.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} />
        Feature on homepage
      </label>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : values.id ? "Save changes" : "Create product"}
      </Button>
    </form>
  );
}
