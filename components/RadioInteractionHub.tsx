"use client";

import { useState } from "react";
import { useAudio } from "@/context/AudioContext";
import ProgrammeGuide from "./ProgrammeGuide";

function Artwork({
  urls,
  title,
  speaker,
  detail,
}: {
  urls: string[];
  title: string;
  speaker: string;
  detail: string;
}) {
  const [index, setIndex] = useState(0);
  const src = urls[index];
  if (src)
    return (
      <div className="radio-artwork flex min-h-0 min-w-0 flex-1 items-center justify-center bg-black/25">
        {/* External HTTPS posters and Sanity assets share a non-cropping frame. */}
        <img
          key={src}
          src={src}
          alt={title + (speaker ? " — " + speaker : "")}
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setIndex(index + 1)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto px-6 py-6 text-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="mb-5 h-16 w-16 shrink-0 text-amber-200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        {[0, 22.5, 45, 67.5].map((angle) => (
          <rect
            key={angle}
            x="18"
            y="18"
            width="64"
            height="64"
            transform={"rotate(" + angle + " 50 50)"}
          />
        ))}
        <path
          d="M34 46v8m8-15v22m8-30v38m8-30v22m8-15v8"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <h2 className="max-w-xl break-words font-serif text-3xl leading-tight text-amber-100 md:text-5xl">
        {title}
      </h2>
      {detail && (
        <p className="mt-4 max-w-lg text-base text-emerald-50 md:text-xl">
          {detail}
        </p>
      )}
      {speaker && (
        <p className="mt-6 border-t border-amber-200/40 pt-4 text-sm font-semibold text-white md:text-lg">
          {speaker}
        </p>
      )}
    </div>
  );
}

export default function RadioInteractionHub() {
  const { broadcast } = useAudio();
  const row = broadcast?.active
    ? broadcast.allSchedules?.[broadcast.activeScheduleIndex ?? -1]
    : undefined;
  const title =
    row?.eventName?.trim() || broadcast?.title || "Radio Suara Al Muttaqin";
  const detail =
    row && broadcast?.title.trim() !== title ? broadcast?.title || "" : "";
  const speaker = row?.speaker?.trim() || broadcast?.artist || "";
  const urls: string[] = [];
  if (row?.flyerUrl?.startsWith("https://cdn.sanity.io/"))
    urls.push(row.flyerUrl + "?w=1200&fit=max&auto=format&q=80");
  if (row?.flyerLink?.startsWith("https://")) urls.push(row.flyerLink);
  return (
    <section className="radio-programme-hub mx-auto my-4 sm:my-6 max-w-7xl px-3 sm:px-6 font-sans">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:gap-6 lg:h-[700px] lg:grid-cols-12">
        <div className="min-h-0 min-w-0 lg:col-span-4">
          <ProgrammeGuide compact />
        </div>
        <article
          aria-label="Informasi siaran saat ini"
          className={(!urls.length ? "hidden lg:flex " : "flex ") + "order-first h-[clamp(250px,86vw,420px)] min-w-0 flex-col overflow-hidden rounded-3xl border border-emerald-800 bg-gradient-to-br from-teal-900 via-slate-900 to-slate-950 text-white shadow-xl lg:order-none lg:col-span-8 lg:h-auto lg:min-h-0"}
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-4 py-3 text-xs font-semibold">
            <span className="flex items-center gap-2 uppercase tracking-widest">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              {broadcast?.active
                ? "Sedang mengudara"
                : broadcast
                  ? "Radio Al Muttaqin"
                  : "Memuat siaran…"}
            </span>
            {row && (
              <span className="rounded-full bg-black/20 px-3 py-1.5 tabular-nums">
                {row.startTime}–{row.endTime} WIB
              </span>
            )}
          </header>
          <Artwork
            key={JSON.stringify([row?._key, ...urls])}
            urls={urls}
            title={title}
            detail={detail}
            speaker={speaker}
          />
          <footer
            aria-live="polite"
            className="border-t border-white/15 px-4 py-3 text-center text-sm text-emerald-100"
          >
            {urls.length
              ? [title, speaker].filter(Boolean).join(" · ")
              : "Radio Suara Al Muttaqin · Jepara"}
          </footer>
        </article>
      </div>
    </section>
  );
}
