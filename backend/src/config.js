import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  paypalWebhookId: process.env.PAYPAL_WEBHOOK_ID || "",
  consultationUrl: process.env.PAYPAL_CONSULTATION_URL || "https://cabinetdivin"
};
