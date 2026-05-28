import { Crown, Shield, ShieldX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

function Badge({ role }) {
  if (role === "admin") {
    return <Crown className="size-3.5 text-gold" />;
  }
  if (role === "moderator") {
    return <Shield className="size-3.5 text-cyan-300" />;
  }
  return null;
}

export default function ChatOverlay({
  messages,
  me,
  onSend,
  onPromote,
  onBan,
  blocked
}) {
  const [text, setText] = useState("");
  const [contextUser, setContextUser] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const canModerate = useMemo(
    () => me?.role === "admin" || me?.role === "moderator",
    [me?.role]
  );

  function submit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <div className="absolute bottom-0 left-0 z-30 flex w-full flex-col px-3 pb-4 md:w-[70%]">
      <div className="max-h-72 overflow-y-auto rounded-xl bg-black/25 p-2 backdrop-blur-sm">
        {messages.map((message) => (
          <button
            key={message.id}
            type="button"
            onClick={() => setContextUser(message.username)}
            className="mb-1 block rounded px-2 py-1 text-left hover:bg-white/10"
          >
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-white">
              <Badge role={message.role} />
              {message.username}:
            </span>
            <span className="text-sm text-purple-100">{message.text}</span>
          </button>
        ))}
        <div ref={bottomRef} />
      </div>

      {contextUser && canModerate && contextUser !== me?.username ? (
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-black/45 p-2 text-xs">
          <p className="mr-2 text-white">Actions sur {contextUser}</p>
          {me?.role === "admin" ? (
            <button
              onClick={() => onPromote(contextUser)}
              className="rounded bg-cyan-500/30 px-2 py-1 text-cyan-100"
            >
              Nommer modérateur
            </button>
          ) : null}
          <button
            onClick={() => onBan(contextUser)}
            className="inline-flex items-center gap-1 rounded bg-rose-500/30 px-2 py-1 text-rose-100"
          >
            <ShieldX className="size-3.5" />
            Bannir
          </button>
          <button
            onClick={() => setContextUser(null)}
            className="rounded bg-white/10 px-2 py-1 text-white"
          >
            Fermer
          </button>
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-2 flex gap-2">
        <input
          value={text}
          disabled={blocked}
          onChange={(event) => setText(event.target.value)}
          placeholder={blocked ? "Vous êtes bloqué." : "Écrire un message..."}
          className="h-10 flex-1 rounded-full border border-white/20 bg-black/45 px-4 text-sm text-white placeholder:text-purple-200/70 outline-none ring-gold/50 focus:ring-2"
        />
        <button
          type="submit"
          disabled={blocked}
          className="rounded-full bg-mystic-500 px-4 text-sm font-semibold text-white shadow-lg disabled:opacity-50"
        >
          Envoyer
        </button>
      </form>
    </div>
  );
}
