"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, CalendarDays, Send, BookOpen, Play, Square, Loader2 } from "lucide-react";
import { useAudio } from "@/context/AudioContext";

const tabs = [
  ["/", "Beranda", House],
  ["/jadwal", "Jadwal", CalendarDays],
  ["/request", "Request", Send],
  ["/blog", "Artikel", BookOpen],
] as const;

export default function MobileDock() {
  const path = usePathname();
  const { state, broadcast, toggleLivePlayback } = useAudio();
  const active = state === "playing" || state === "connecting";
  const loading = state === "loading" || state === "connecting";
  const Icon = loading ? Loader2 : active ? Square : Play;
  const label = active ? "Hentikan radio" : state === "error" ? "Coba lagi" : "Dengarkan radio";
  return (
    <nav className="mobile-dock" aria-label="Navigasi cepat">
      {active && <span className="dock-title truncate">{broadcast?.title || "Radio Suara Al Muttaqin"}</span>}
      {tabs.map(([href, text, Glyph], i) => (
        <Link key={href} href={href === "/" ? "/#live" : href}
          style={{gridColumn: i < 2 ? i + 1 : i + 2, gridRow: 2}}
          aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>
          <Glyph size={21} aria-hidden /> <span>{text}</span>
        </Link>
      ))}
      <button onClick={toggleLivePlayback} aria-label={label} title={label}
        disabled={state === "offline" || state === "loading"}>
        <span className="dock-play-icon"><Icon size={22} fill={loading ? "none" : "currentColor"} className={loading ? "animate-spin" : ""} aria-hidden /></span>
        <span className="dock-play-label">{active ? "Stop" : state === "offline" ? "Offline" : loading ? "Memuat" : "Putar"}</span>
      </button>
    </nav>
  );
}
