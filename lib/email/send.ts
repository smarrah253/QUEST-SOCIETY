import { resend, FROM_EMAIL } from "./client";
import OrderConfirmationEmail, { type OrderConfirmationEmailProps } from "./templates/order-confirmation";
import SurveyEmail, { type SurveyEmailProps } from "./templates/survey";

export async function sendOrderConfirmationEmail(to: string, props: OrderConfirmationEmailProps) {
  return resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: `Order #${props.orderNumber} confirmed`,
    react: OrderConfirmationEmail(props),
  });
}

export async function sendSurveyEmail(to: string, props: SurveyEmailProps) {
  return resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: "How was your Quest Society order?",
    react: SurveyEmail(props),
  });
}
