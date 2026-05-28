import { Eye, Radio, Sparkles } from "lucide-react";

export default function LiveHeader({ streamer, viewerCount }) {
  return (
    <div className="absolute left-0 right-0 top-0 z-30 flex items-start justify-between p-4">
      <div className="flex items-center gap-3 rounded-full bg-black/45 px-3 py-2 backdrop-blur-md">
        <img
          src={streamer.avatarUrl}
          alt={streamer.displayName}
          className="size-11 rounded-full border border-white/25 object-cover"
        />
        <div>
          <p className="text-sm font-semibold text-white">{streamer.displayName}</p>
          <p className="flex items-center gap-1 text-xs text-rose-300">
            <Radio className="size-3.5" />
            EN DIRECT
          </p>
        </div>
      </div>

      <div className="rounded-full bg-black/45 px-3 py-2 text-xs text-white backdrop-blur-md">
        <p className="flex items-center gap-1.5">
          <Eye className="size-3.5 text-purple-200" />
          <span>{viewerCount} spectateurs</span>
        </p>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-gold">
          <Sparkles className="size-3" />
          Énergie active
        </p>
      </div>
    </div>
  );
}
