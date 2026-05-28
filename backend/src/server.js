import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import http from "http";
import morgan from "morgan";
import { Server } from "socket.io";
import { config } from "./config.js";
import { buildWebhookRouter } from "./routes/webhooks.js";
import { attachSocketHandlers, bootstrapAdmin } from "./socket/handlers.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: config.clientOrigin,
    methods: ["GET", "POST"]
  }
});

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
app.use(morgan("dev"));
app.use(cors({ origin: config.clientOrigin }));
app.use(
  "/api",
  rateLimit({
    windowMs: 60_000,
    max: 200
  })
);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "livemaison-backend" });
});

app.get("/api/config", (_req, res) => {
  res.json({
    consultationUrl: config.consultationUrl
  });
});

app.use("/api/webhooks", buildWebhookRouter(io));

attachSocketHandlers(io);
bootstrapAdmin(io, "Maman Voyante");

server.listen(config.port, () => {
  console.log(`Backend live on http://localhost:${config.port}`);
});
