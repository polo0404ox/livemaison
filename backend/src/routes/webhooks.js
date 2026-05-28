import crypto from "crypto";
import express from "express";
import { config } from "../config.js";
import { triggerDonationAlert } from "../socket/handlers.js";

export function buildWebhookRouter(io) {
  const router = express.Router();

  router.post("/paypal", express.json({ type: "*/*" }), (req, res) => {
    const body = req.body || {};

    const eventType = body.event_type || "";
    const resource = body.resource || {};
    const customName = resource.custom || resource.invoice_id || "Visiteur";
    const amount = resource.amount?.value || "";
    const currency = resource.amount?.currency_code || "EUR";

    const signatureHeaders = {
      transmissionId: req.header("paypal-transmission-id") || "",
      transmissionTime: req.header("paypal-transmission-time") || "",
      certUrl: req.header("paypal-cert-url") || "",
      authAlgo: req.header("paypal-auth-algo") || "",
      transmissionSig: req.header("paypal-transmission-sig") || ""
    };

    // Vérification minimale locale. Pour la prod stricte, valider via API PayPal.
    const hasPaypalHeaders = Object.values(signatureHeaders).every(Boolean);
    if (!hasPaypalHeaders && config.paypalWebhookId) {
      return res.status(401).json({ ok: false, error: "Signature PayPal absente." });
    }

    if (eventType === "PAYMENT.CAPTURE.COMPLETED") {
      triggerDonationAlert(io, {
        username: customName,
        amount,
        currency
      });
    }

    return res.status(200).json({
      ok: true,
      received: true,
      eventType,
      eventId: body.id || crypto.randomUUID()
    });
  });

  return router;
}
