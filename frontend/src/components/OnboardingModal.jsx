import { Sparkles } from "lucide-react";
import { useState } from "react";

export default function OnboardingModal({ onValidate }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const trimmed = value.trim().slice(0, 24);
    if (!trimmed) {
      setError("Merci d'entrer votre prénom.");
      return;
    }
    onValidate(trimmed);
  }

  return (
    <div className="absolute inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-mystic-300/30 bg-mystic-900/90 p-6 shadow-aura"
      >
        <div className="mb-3 flex items-center gap-2 text-gold">
          <Sparkles className="size-5" />
          <span className="text-sm font-semibold uppercase tracking-widest">
            Cercle Spirituel
          </span>
        </div>
        <h2 className="text-xl font-bold text-white">Bienvenue au Live</h2>
        <p className="mt-1 text-sm text-purple-100/85">
          Entrez votre prénom pour rejoindre le chat en direct.
        </p>
        <label className="mt-5 block text-xs uppercase tracking-wider text-purple-200/80">
          Prénom
        </label>
        <input
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Ex: Camille"
          className="mt-2 w-full rounded-xl border border-mystic-300/35 bg-black/45 px-4 py-3 text-white outline-none ring-gold/60 placeholder:text-purple-300/50 focus:ring-2"
        />
        {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
        <button
          type="submit"
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-mystic-500 to-purple-500 py-3 font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:brightness-110"
        >
          Entrer dans le Live
        </button>
      </form>
    </div>
  );
}
