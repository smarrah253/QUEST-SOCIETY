"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney } from "@/lib/format";
import { createVariantAction, updateVariantAction } from "@/app/actions/admin/products";

export interface VariantData {
  id: number;
  sku: string;
  size: string;
  color: string;
  priceCents: number;
  inventoryQuantity: number;
}

export function VariantManager({ productId, variants }: { productId: number; variants: VariantData[] }) {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ sku: "", size: "", color: "", price: "", stock: "" });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createVariantAction({
          productId,
          sku: form.sku,
          size: form.size,
          color: form.color,
          priceCents: Math.round(parseFloat(form.price) * 100),
          inventoryQuantity: parseInt(form.stock, 10) || 0,
        });
        setForm({ sku: "", size: "", color: "", price: "", stock: "" });
        toast.success("Variant added");
      } catch {
        toast.error("Could not add variant");
      }
    });
  }

  function handleStockChange(variantId: number, quantity: number) {
    startTransition(async () => {
      await updateVariantAction(variantId, { inventoryQuantity: quantity });
    });
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>SKU</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Color</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Stock</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variants.map((v) => (
            <TableRow key={v.id}>
              <TableCell>{v.sku}</TableCell>
              <TableCell>{v.size}</TableCell>
              <TableCell>{v.color}</TableCell>
              <TableCell>{formatMoney(v.priceCents)}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min={0}
                  defaultValue={v.inventoryQuantity}
                  className="w-20"
                  onBlur={(e) => handleStockChange(v.id, parseInt(e.target.value, 10) || 0)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <form onSubmit={handleAdd} className="grid grid-cols-2 gap-2 sm:grid-cols-6">
        <Input placeholder="SKU" value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} required />
        <Input placeholder="Size" value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))} required />
        <Input placeholder="Color" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} required />
        <Input placeholder="Price" type="number" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} required />
        <Input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} required />
        <Button type="submit" disabled={isPending}>Add variant</Button>
      </form>
    </div>
  );
}
