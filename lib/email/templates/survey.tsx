import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";

export interface SurveyEmailProps {
  customerName: string;
  orderNumber: string;
  surveyUrl: string;
}

export default function SurveyEmail({ customerName, orderNumber, surveyUrl }: SurveyEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>How was your Quest Society order?</Preview>
      <Body style={{ fontFamily: "Helvetica, Arial, sans-serif", backgroundColor: "#f6f6f6" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "32px", margin: "32px auto", maxWidth: "480px" }}>
          <Heading style={{ fontSize: "20px" }}>Hey {customerName}, how&apos;s everything fitting?</Heading>
          <Text>
            It&apos;s been a week since order #{orderNumber} arrived. We&apos;d love two minutes of your
            feedback to help us keep improving.
          </Text>
          <Button
            href={surveyUrl}
            style={{ backgroundColor: "#111", color: "#fff", padding: "12px 20px", borderRadius: "4px" }}
          >
            Share your feedback
          </Button>
          <Text style={{ color: "#888", fontSize: "12px", marginTop: "32px" }}>Quest Society</Text>
        </Container>
      </Body>
    </Html>
  );
}
