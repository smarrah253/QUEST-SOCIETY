export interface CreateOrderInput {
  orderId: number;
  amountCents: number;
  currency: string;
}

export interface CreateOrderResult {
  providerOrderId: string;
}

export interface CaptureOrderInput {
  providerOrderId: string;
}

export interface CaptureOrderResult {
  providerOrderId: string;
  providerTransactionId: string;
  status: "COMPLETED" | "PENDING" | "FAILED";
  amountCents: number;
}

export interface VerifiedWebhookEvent {
  eventType: string;
  providerOrderId: string;
  providerTransactionId: string;
  amountCents: number;
  status: "COMPLETED" | "PENDING" | "FAILED" | "REFUNDED";
  raw: unknown;
}

/**
 * Every payment provider (PayPal today, others later) implements this
 * interface so checkout UI, the order state machine, and the webhook
 * handler never need to branch on which provider is active.
 */
export interface PaymentProvider {
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  captureOrder(input: CaptureOrderInput): Promise<CaptureOrderResult>;
  verifyWebhookSignature(
    headers: Headers,
    rawBody: string,
  ): Promise<VerifiedWebhookEvent | null>;
}
