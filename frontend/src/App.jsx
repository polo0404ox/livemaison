import { MessageCircleHeart } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ChatOverlay from "./components/ChatOverlay";
import GiftFX from "./components/GiftFX";
import LiveHeader from "./components/LiveHeader";
import LiveWebRTC from "./components/LiveWebRTC";
import OnboardingModal from "./components/OnboardingModal";
import { socket } from "./services/socket";

const sessionNameKey = "live-session-name";

const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function App() {
  const [username, setUsername] = useState(
    () => window.sessionStorage.getItem(sessionNameKey) || ""
  );
  const [role, setRole] = useState("viewer");
  const [blocked, setBlocked] = useState(false);
  const [messages, setMessages] = useState([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [consultationUrl, setConsultationUrl] = useState("https://cabinetdivin");
  const [giftAlert, setGiftAlert] = useState(null);
  const streamer = useMemo(
    () => ({
      displayName: "Maman Voyante",
      avatarUrl:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&fit=crop"
    }),
    []
  );

  useEffect(() => {
    fetch(`${apiBase}/api/config`)
      .then((res) => res.json())
      .then((data) => {
        if (data.consultationUrl) setConsultationUrl(data.consultationUrl);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!username) return;
    if (!socket.connected) socket.connect();

    socket.emit("viewer:join", { username }, (result) => {
      if (!result?.ok) {
        setBlocked(true);
        return;
      }
      setRole(result.role || "viewer");
    });

    socket.on("chat:bootstrap", (payload) => {
      setMessages(payload.messages || []);
      setRole(payload.role || "viewer");
      setViewerCount(payload.publicState?.viewerCount || 0);
    });

    socket.on("chat:new-message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("live:viewer-count", (payload) => {
      setViewerCount(payload.viewerCount || 0);
    });

    socket.on("mod:role-updated", ({ username: target, role: nextRole }) => {
      if (target?.toLowerCase() === username.toLowerCase()) {
        setRole(nextRole);
      }
      setMessages((prev) =>
        prev.map((message) =>
          message.username.toLowerCase() === (target || "").toLowerCase()
            ? { ...message, role: nextRole }
            : message
        )
      );
    });

    socket.on("mod:user-banned", ({ username: bannedUsername }) => {
      setMessages((prev) =>
        prev.filter(
          (message) =>
            message.username.toLowerCase() !== (bannedUsername || "").toLowerCase()
        )
      );
    });

    socket.on("mod:kicked", () => {
      setBlocked(true);
    });

    socket.on("gift:trigger", (payload) => {
      setGiftAlert(payload);
      setMessages((prev) => [
        ...prev,
        {
          id: payload.id,
          username: "Système",
          role: "admin",
          text: payload.message,
          createdAt: new Date().toISOString()
        }
      ]);
    });

    return () => {
      socket.removeAllListeners();
    };
  }, [username]);

  function onValidateName(value) {
    window.sessionStorage.setItem(sessionNameKey, value);
    setUsername(value);
  }

  function onSend(text) {
    socket.emit("chat:send", { text });
  }

  function onPromote(target) {
    socket.emit("mod:promote", { username: target });
  }

  function onBan(target) {
    socket.emit("mod:ban", { username: target });
  }

  return (
    <main className="flex h-screen items-center justify-center overflow-hidden bg-black p-0 md:p-4">
      <section className="relative h-screen w-full overflow-hidden bg-black shadow-aura md:h-[95vh] md:max-w-[430px] md:rounded-[2.2rem] md:border md:border-purple-300/20">
        <LiveWebRTC role={role} />
        <div className="mystic-vignette absolute inset-0" />
        <LiveHeader streamer={streamer} viewerCount={viewerCount} />
        <ChatOverlay
          messages={messages}
          me={{ username, role }}
          blocked={blocked}
          onSend={onSend}
          onPromote={onPromote}
          onBan={onBan}
        />

        <a
          href={consultationUrl}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold to-amber-500 px-4 py-3 text-sm font-extrabold text-black shadow-glow transition hover:scale-[1.02]"
        >
          <MessageCircleHeart className="size-4" />
          Paiement PayPal / Consultation
        </a>

        <GiftFX alert={giftAlert} onDone={() => setGiftAlert(null)} />
        {!username ? <OnboardingModal onValidate={onValidateName} /> : null}
      </section>
    </main>
  );
}
