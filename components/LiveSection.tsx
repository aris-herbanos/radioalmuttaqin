"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Moon,
  Play,
  Radio,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAudio } from "@/context/AudioContext";
import styles from "./radio.module.css";

const descriptions = {
  ready: "Siap diputar",
  loading: "Memuat siaran",
  error: "Koneksi gagal",
  playing: "Sedang diputar",
  connecting: "Menghubungkan",
  offline: "Di luar jam siaran",
};

export default function LiveSection() {
  const {
    state,
    broadcast,
    toggleLivePlayback,
    volume,
    setVolume,
    sleepUntil,
    setSleepUntil,
  } = useAudio();
  const programme =
    broadcast?.allSchedules?.[broadcast.activeScheduleIndex ?? -1];
  const previous = useRef(0.8);
  const active = state === "playing" || state === "connecting";
  const Action = active ? Square : Play;
  const label = active
    ? "Hentikan"
    : state === "error"
      ? "Coba lagi"
      : "Putar radio";

  return (
    <section id="live" className={styles.sky}>
      <div className={styles.layout}>
        <div>
          <p className={styles.eyebrow}>
            <Radio size={19} /> Jepara · Jawa Tengah
          </p>
          <h1>
            Radio Suara
            <br />
            <span>Al Muttaqin</span>
          </h1>
          <p className="text-slate-300 sm:text-lg">
            Menginspirasi hati, menguatkan iman.
          </p>
          <Link href="/jadwal" className={styles.link}>
            <CalendarDays size={18} /> Jadwal siaran <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className={styles.panel}>
          <div className={styles.panelStatus + " flex flex-wrap justify-between items-center gap-2 text-xs font-medium text-teal-100"}>
            <span role="status" className="flex gap-2 items-center">
              <i className={state === "playing" ? styles.light : styles.dot} />
              {descriptions[state]}
            </span>
            <span className="font-mono tracking-widest">
              {broadcast?.type === "youtube_live" ? "YOUTUBE" : "RADIO"}
            </span>
          </div>
          <div id="radio-dial" className={styles.dial} data-playing={state === "playing"}>
            <div className={styles.wave} aria-hidden="true">
              {Array.from({ length: 81 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    height:
                      5 +
                      Math.round(
                        72 * Math.abs(Math.sin(i * 0.22) * Math.cos(i * 1.72)),
                      ),
                    animationDelay: (i % 13) * -0.13 + "s",
                  }}
                />
              ))}
            </div>
            <button
              onClick={toggleLivePlayback}
              aria-label={label}
              title={label}
              disabled={state === "offline" || state === "loading"}
            >
              <Action size={35} fill="currentColor" aria-hidden="true" />
              <span className={styles.playLabel}>{state === "loading" ? "Memuat" : state === "offline" ? "Offline" : active ? "Stop" : state === "error" ? "Ulangi" : "Putar"}</span>
            </button>
          </div>
          {programme && programme.eventName !== broadcast?.title && (
            <p className="mb-1 text-sm font-semibold text-teal-200">
              {programme.eventName}
            </p>
          )}
          <h2 className="text-xl font-bold text-balance break-words">
            {broadcast?.title || "Radio Suara Al Muttaqin"}
          </h2>
          <p className={styles.programmeDetail + " text-sm text-slate-300 mt-1"}>
            {state === "error"
              ? "Tekan putar untuk mencoba lagi"
              : broadcast?.artist ||
                broadcast?.program_title ||
                "Radio Suara Al Muttaqin"}
          </p>
          <div className={styles.controls}>
            <button
              aria-label={volume ? "Bisukan" : "Aktifkan suara"}
              onClick={() => {
                if (volume) previous.current = volume;
                setVolume(volume ? 0 : previous.current);
              }}
            >
              {volume ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <input
              aria-label="Volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
            />
            <span className="text-xs font-mono w-9">
              {Math.round(volume * 100)}%
            </span>
            <label className={styles.timer}>
              <Moon size={16} />
              <select
                aria-label="Timer tidur"
                value={sleepUntil ? "on" : "0"}
                onChange={(e) =>
                  setSleepUntil(
                    Number(e.target.value)
                      ? Date.now() + Number(e.target.value) * 60000
                      : 0,
                  )
                }
              >
                {sleepUntil > 0 && (
                  <option disabled value="on">
                    {new Date(sleepUntil).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </option>
                )}
                <option value="0">{sleepUntil ? "Batalkan" : "Timer"}</option>
                {[15, 30, 60, 90].map((n) => (
                  <option key={n} value={n}>
                    {n} menit
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
