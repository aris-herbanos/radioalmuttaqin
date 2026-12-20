"use client";

import { Play, Radio, Square } from "lucide-react";
import { useAudio } from "@/context/AudioContext";

export default function LivePlayer() {
  const { state, broadcast, toggleLivePlayback } = useAudio();
  const active = state === "playing" || state === "connecting";
  return (
    <aside
      aria-label="Pemutar mini"
      className="fixed bottom-0 inset-x-0 z-50 bg-[#061a24]/95 backdrop-blur-lg text-white border-t border-teal-200/20"
    >
      <div className="mx-auto max-w-6xl flex items-center gap-4 px-5 py-3">
        <Radio className="text-teal-300 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-xs tracking-wider text-teal-200">
            RADIO SUARA AL MUTTAQIN
          </p>
          <p className="truncate font-semibold">
            {state === "error"
              ? "Gagal terhubung"
              : broadcast?.title || "Memuat siaran…"}
          </p>
        </div>
        <button
          aria-label={active ? "Stop radio" : "Dengarkan"}
          onClick={toggleLivePlayback}
          disabled={state === "offline" || state === "loading"}
          className="p-3 bg-teal-300 text-slate-950 rounded-full cursor-pointer disabled:opacity-50"
        >
          {active ? (
            <Square fill="currentColor" size={20} />
          ) : (
            <Play fill="currentColor" size={20} />
          )}
        </button>
      </div>
    </aside>
  );
}
