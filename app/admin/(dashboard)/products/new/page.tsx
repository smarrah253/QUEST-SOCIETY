import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight">New product</h1>
      <ProductForm />
    </div>
  );
}
