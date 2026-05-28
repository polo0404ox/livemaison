import crypto from "crypto";
import {
  addMessage,
  banUser,
  getMessages,
  getPublicState,
  getRole,
  isBanned,
  registerConnection,
  setRole,
  unregisterConnection
} from "../store/liveState.js";

function makeId() {
  return crypto.randomUUID();
}

function sanitizeUsername(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 24);
}

function sanitizeMessage(value) {
  return String(value || "").trim().slice(0, 280);
}

export function attachSocketHandlers(io) {
  let streamerSocketId = null;

  io.on("connection", (socket) => {
    socket.on("viewer:join", (payload = {}, ack) => {
      const username = sanitizeUsername(payload.username);
      if (!username) {
        ack?.({ ok: false, message: "Prénom invalide." });
        return;
      }

      if (isBanned(username)) {
        ack?.({ ok: false, message: "Utilisateur banni." });
        return;
      }

      registerConnection(socket.id, username);
      socket.data.username = username;
      socket.data.role = getRole(username);

      socket.emit("chat:bootstrap", {
        messages: getMessages(),
        role: socket.data.role,
        publicState: getPublicState()
      });

      io.emit("live:viewer-count", { viewerCount: getPublicState().viewerCount });
      ack?.({ ok: true, role: socket.data.role });
    });

    socket.on("chat:send", (payload = {}, ack) => {
      const username = socket.data.username;
      if (!username) {
        ack?.({ ok: false, message: "Session non initialisée." });
        return;
      }

      if (isBanned(username)) {
        ack?.({ ok: false, message: "Vous avez été banni." });
        return;
      }

      const text = sanitizeMessage(payload.text);
      if (!text) {
        ack?.({ ok: false, message: "Message vide." });
        return;
      }

      const message = {
        id: makeId(),
        username,
        role: socket.data.role || "viewer",
        text,
        createdAt: new Date().toISOString()
      };

      addMessage(message);
      io.emit("chat:new-message", message);
      ack?.({ ok: true });
    });

    socket.on("mod:promote", (payload = {}, ack) => {
      const actorRole = socket.data.role || "viewer";
      if (actorRole !== "admin") {
        ack?.({ ok: false, message: "Action réservée à l'admin." });
        return;
      }

      const username = sanitizeUsername(payload.username);
      if (!username) {
        ack?.({ ok: false, message: "Utilisateur invalide." });
        return;
      }

      setRole(username, "moderator");
      io.emit("mod:role-updated", { username, role: "moderator" });
      ack?.({ ok: true });
    });

    socket.on("mod:ban", (payload = {}, ack) => {
      const actorRole = socket.data.role || "viewer";
      if (actorRole !== "admin" && actorRole !== "moderator") {
        ack?.({ ok: false, message: "Action réservée à la modération." });
        return;
      }

      const username = sanitizeUsername(payload.username);
      if (!username) {
        ack?.({ ok: false, message: "Utilisateur invalide." });
        return;
      }

      banUser(username);
      io.emit("mod:user-banned", { username });

      for (const [id, s] of io.of("/").sockets) {
        if ((s.data.username || "").toLowerCase() === username.toLowerCase()) {
          s.emit("mod:kicked", { message: "Vous avez été banni du live." });
          s.disconnect(true);
        }
      }

      ack?.({ ok: true });
    });

    socket.on("disconnect", () => {
      if (socket.id === streamerSocketId) {
        streamerSocketId = null;
        io.emit("live:stream-offline");
      }
      unregisterConnection(socket.id);
      io.emit("live:viewer-count", { viewerCount: getPublicState().viewerCount });
    });

    socket.on("streamer:start", (_payload = {}, ack) => {
      const actorRole = socket.data.role || "viewer";
      if (actorRole !== "admin") {
        ack?.({ ok: false, message: "Action réservée à l'admin." });
        return;
      }
      streamerSocketId = socket.id;
      io.emit("live:stream-online");
      ack?.({ ok: true });
    });

    socket.on("streamer:stop", (_payload = {}, ack) => {
      if (socket.id === streamerSocketId) {
        streamerSocketId = null;
        io.emit("live:stream-offline");
      }
      ack?.({ ok: true });
    });

    socket.on("viewer:want-stream", (_payload = {}, ack) => {
      if (!streamerSocketId) {
        ack?.({ ok: false, message: "Aucun live en cours." });
        return;
      }
      io.to(streamerSocketId).emit("webrtc:viewer-joined", {
        viewerSocketId: socket.id
      });
      ack?.({ ok: true });
    });

    socket.on("webrtc:offer", (payload = {}) => {
      if (!payload.targetSocketId || !payload.sdp) return;
      io.to(payload.targetSocketId).emit("webrtc:offer", {
        fromSocketId: socket.id,
        sdp: payload.sdp
      });
    });

    socket.on("webrtc:answer", (payload = {}) => {
      if (!payload.targetSocketId || !payload.sdp) return;
      io.to(payload.targetSocketId).emit("webrtc:answer", {
        fromSocketId: socket.id,
        sdp: payload.sdp
      });
    });

    socket.on("webrtc:ice-candidate", (payload = {}) => {
      if (!payload.targetSocketId || !payload.candidate) return;
      io.to(payload.targetSocketId).emit("webrtc:ice-candidate", {
        fromSocketId: socket.id,
        candidate: payload.candidate
      });
    });
  });
}

export function triggerDonationAlert(io, donation) {
  io.emit("gift:trigger", {
    id: makeId(),
    username: donation.username || "Un visiteur",
    amount: donation.amount || "",
    currency: donation.currency || "EUR",
    message: `${donation.username || "Un visiteur"} vient de faire une offrande ! ✨🔮`
  });
}

export function bootstrapAdmin(io, adminUsername) {
  setRole(adminUsername, "admin");
  io.emit("mod:role-updated", { username: adminUsername, role: "admin" });
}
