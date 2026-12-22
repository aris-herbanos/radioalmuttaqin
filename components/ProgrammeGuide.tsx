"use client";

import Link from "next/link";
import { useState } from "react";
import { Radio, ArrowUpRight } from "lucide-react";
import { useAudio } from "@/context/AudioContext";
import { dayNames, schedulesForDay, type Programme } from "@/lib/schedule";

export default function ProgrammeGuide({
  compact = false,
  initial,
  initialDay = "",
}: {
  compact?: boolean;
  initial?: Programme[];
  initialDay?: string;
}) {
  const { broadcast } = useAudio();
  const [filter, setFilter] = useState("today");
  const today = broadcast?.scheduleDay || initialDay;
  const day = filter === "today" ? today : filter;
  const rows = broadcast?.allSchedules ?? initial;
  const entries = schedulesForDay(
    rows ?? [],
    day,
    today,
    broadcast?.activeScheduleIndex,
  );
  const unavailable = broadcast?.scheduleUnavailable;
  return (
    <section
      aria-label="Jadwal siaran"
      className={
        compact
          ? "flex flex-col h-full bg-slate-900 rounded-3xl overflow-hidden"
          : "mx-auto max-w-3xl"
      }
    >
      <div className={compact ? "bg-emerald-950 px-5 py-5" : "mb-6"}>
        <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold tracking-widest uppercase">
          <Radio size={18} />{" "}
          {compact ? "Jadwal siaran" : "Radio Suara Al Muttaqin"} · WIB
        </div>
        {compact ? (
          <h2 className="mt-2 text-xl font-bold text-white">
            Hari ini{today && ", " + dayNames[today]}
          </h2>
        ) : (
          <>
            <h1 className="station-title mt-4 mb-6">
              Jadwal <span>Siaran</span>
            </h1>
            <div
              className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
              role="group"
              aria-label="Pilih hari"
            >
              {Object.entries({
                today: "Hari ini",
                ...dayNames,
                all: "Semua",
              }).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className={
                    "cursor-pointer min-h-11 px-1 sm:px-4 py-2 text-sm rounded-full " +
                    (filter === key
                      ? "bg-teal-300 text-slate-950 font-bold"
                      : "bg-white/10 text-slate-100 hover:bg-white/20")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div
        className={
          compact
            ? "flex-1 overflow-y-auto p-4 space-y-3 max-h-[510px] lg:max-h-none"
            : "space-y-3"
        }
      >
        {unavailable && (
          <p role="status" className="text-amber-200 text-sm">
            Pembaruan jadwal tertunda. Mencoba lagi otomatis.
          </p>
        )}
        {!entries.length && !unavailable && (
          <p className="py-6 text-center text-slate-300">
            {!rows
              ? "Memuat jadwal…"
              : "Belum ada acara terjadwal untuk pilihan ini."}
          </p>
        )}
        {entries.map(({ row, index, live }) => (
          <article
            key={row._key || index}
            aria-current={live ? "time" : undefined}
            className={
              "rounded-2xl border p-4 text-white " +
              (live
                ? "bg-teal-950 border-teal-400"
                : "bg-white/5 border-white/10")
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm text-teal-200">
                {row.startTime} – {row.endTime} WIB
              </span>
              {live && (
                <span className="rounded-full bg-teal-300 text-slate-950 px-2 py-1 text-xs font-bold">
                  Sedang siaran
                </span>
              )}
            </div>
            <h3 className="font-bold mt-2 text-lg break-words">
              {row.eventName}
            </h3>
            {row.speaker && (
              <p className="text-slate-300 text-sm break-words">
                {row.speaker}
              </p>
            )}
            <p className="text-xs mt-2 text-slate-300">
              {dayNames[row.day] || "Setiap hari"}
              {row.endTime < row.startTime ? " · sampai hari berikutnya" : ""}
            </p>
          </article>
        ))}
      </div>
      {compact && (
        <Link
          href="/jadwal"
          className="flex justify-between p-5 border-t border-white/10 text-teal-200 font-semibold"
        >
          Jadwal lengkap <ArrowUpRight size={20} />
        </Link>
      )}
    </section>
  );
}
