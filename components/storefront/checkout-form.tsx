"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ShippingForm {
  email: string;
  phone: string;
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const initialForm: ShippingForm = {
  email: "",
  phone: "",
  name: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
};

function isFormComplete(form: ShippingForm) {
  return (
    form.email && form.name && form.line1 && form.city && form.state && form.postalCode && form.country
  );
}

export function CheckoutForm({ paypalClientId }: { paypalClientId: string }) {
  const [form, setForm] = useState<ShippingForm>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function update<K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const complete = isFormComplete(form);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="line1">Address</Label>
          <Input id="line1" value={form.line1} onChange={(e) => update("line1", e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="line2">Apt / suite (optional)</Label>
          <Input id="line2" value={form.line2} onChange={(e) => update("line2", e.target.value)} />
        </div>
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Input id="state" value={form.state} onChange={(e) => update("state", e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="postalCode">ZIP code</Label>
          <Input id="postalCode" value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <Input id="country" value={form.country} onChange={(e) => update("country", e.target.value.toUpperCase())} maxLength={2} required />
        </div>
      </div>

      {!complete && <p className="text-sm text-muted-foreground">Fill in your shipping details to continue to payment.</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className={!complete ? "pointer-events-none opacity-40" : undefined}>
        <PayPalScriptProvider options={{ clientId: paypalClientId, currency: "USD", components: "buttons" }}>
          <PayPalButtons
            style={{ layout: "vertical" }}
            disabled={!complete}
            createOrder={async () => {
              setError(null);
              const res = await fetch("/api/checkout/create-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  email: form.email,
                  phone: form.phone || undefined,
                  address: {
                    name: form.name,
                    line1: form.line1,
                    line2: form.line2 || undefined,
                    city: form.city,
                    state: form.state,
                    postalCode: form.postalCode,
                    country: form.country,
                  },
                }),
              });
              const data = await res.json();
              if (!res.ok) {
                setError(data.error ?? "Could not start checkout");
                throw new Error(data.error ?? "Could not start checkout");
              }
              return data.providerOrderId;
            }}
            onApprove={async (data) => {
              const res = await fetch("/api/checkout/capture", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ providerOrderId: data.orderID }),
              });
              const result = await res.json();
              if (!res.ok) {
                setError(result.error ?? "Payment could not be completed");
                return;
              }
              router.push(`/checkout/confirmation/${result.orderId}`);
            }}
            onError={() => setError("Something went wrong with PayPal. Please try again.")}
          />
        </PayPalScriptProvider>
      </div>
    </div>
  );
}
