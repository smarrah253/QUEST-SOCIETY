import { paypalProvider } from "./paypal";
import type { PaymentProvider } from "./types";

/**
 * Single lookup point for the active payment provider. Checkout, the webhook
 * handler, and admin refund tooling should all import from here instead of
 * reaching into a specific provider file directly.
 */
export const paymentProvider: PaymentProvider = paypalProvider;

export type * from "./types";
