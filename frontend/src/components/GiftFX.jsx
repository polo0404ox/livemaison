import confetti from "canvas-confetti";
import { useEffect } from "react";

function playGiftSound() {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const now = context.currentTime;
  const frequencies = [523.25, 659.25, 783.99];
  frequencies.forEach((freq, index) => {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(context.destination);

    const start = now + index * 0.09;
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
    osc.start(start);
    osc.stop(start + 0.5);
  });
}

export default function GiftFX({ alert, onDone }) {
  useEffect(() => {
    if (!alert) return;

    const burst = () =>
      confetti({
        particleCount: 140,
        spread: 75,
        origin: { y: 0.25 },
        colors: ["#f5c542", "#f3dd8e", "#ffffff", "#b388ff"]
      });

    burst();
    const second = setTimeout(burst, 300);
    const third = setTimeout(burst, 650);
    playGiftSound();
    const clear = setTimeout(onDone, 3000);

    return () => {
      clearTimeout(second);
      clearTimeout(third);
      clearTimeout(clear);
    };
  }, [alert, onDone]);

  if (!alert) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40">
      <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-gold/20 via-purple-400/10 to-transparent" />
      <div className="absolute left-1/2 top-1/3 w-[90%] -translate-x-1/2 rounded-2xl border border-gold/40 bg-black/50 p-4 text-center shadow-glow backdrop-blur-md">
        <p className="text-lg font-extrabold text-gold">{alert.message}</p>
        <p className="mt-1 text-sm text-purple-100">
          Offrande confirmée: {alert.amount || "-"} {alert.currency}
        </p>
      </div>
    </div>
  );
}
