import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

export interface OrderConfirmationEmailProps {
  orderNumber: string;
  customerName: string;
  items: { name: string; variantLabel: string; quantity: number; unitPriceCents: number }[];
  totalCents: number;
  currency: string;
}

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

export default function OrderConfirmationEmail({
  orderNumber,
  customerName,
  items,
  totalCents,
  currency,
}: OrderConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your Quest Society order #{orderNumber} is confirmed</Preview>
      <Body style={{ fontFamily: "Helvetica, Arial, sans-serif", backgroundColor: "#f6f6f6" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "32px", margin: "32px auto", maxWidth: "480px" }}>
          <Heading style={{ fontSize: "20px" }}>Thanks for your order, {customerName}.</Heading>
          <Text>Order #{orderNumber} is confirmed and being prepared.</Text>
          <Hr />
          {items.map((item, i) => (
            <Text key={i}>
              {item.quantity} x {item.name} ({item.variantLabel}) — {formatMoney(item.unitPriceCents * item.quantity, currency)}
            </Text>
          ))}
          <Hr />
          <Text style={{ fontWeight: "bold" }}>Total: {formatMoney(totalCents, currency)}</Text>
          <Text style={{ color: "#888", fontSize: "12px", marginTop: "32px" }}>Quest Society</Text>
        </Container>
      </Body>
    </Html>
  );
}
