"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Play, Radio, Square } from "lucide-react";
import { useAudio } from "@/context/AudioContext";

export default function LivePlayer() {
  const { state, broadcast, toggleLivePlayback } = useAudio();
  const active = state === "playing" || state === "connecting";
  const path = usePathname();
  const [showMini, setShowMini] = useState(false);

  useEffect(() => {
    if (path !== "/") return;
    const dial = document.getElementById("radio-dial");
    if (!dial || !("IntersectionObserver" in window)) {
      setShowMini(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setShowMini(!entry.isIntersecting),
      { rootMargin: "-80px 0px 0px" },
    );
    observer.observe(dial);
    return () => observer.disconnect();
  }, [path]);

  if (path === "/" && !showMini) return null;
  return (
    <aside
      aria-label="Pemutar mini"
      className="hidden md:block fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] inset-x-3 mx-auto max-w-2xl rounded-3xl shadow-2xl z-40 bg-[#061a24]/95 backdrop-blur-lg text-white border border-teal-200/20"
    >
      <div className="mx-auto max-w-6xl flex items-center gap-2 px-3 py-2 sm:gap-4 sm:px-5 sm:py-3">
        <Radio className="text-teal-300 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs truncate tracking-wider text-teal-200">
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
