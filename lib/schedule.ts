import { minutes, scheduleOffset } from "./radioClock";

export const dayNames: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};
export type Programme = {
  _key?: string;
  day: string;
  startTime: string;
  endTime: string;
  eventName: string;
  flyerUrl?: string | null;
  flyerLink?: string | null;
  speaker?: string;
  broadcastMode?: string;
  youtubeVideoId?: string;
  relayAudioUrl?: string;
  playlist?: {
    durationSeconds?: number;
    audioUrl?: string;
    trackTitle?: string;
    speaker?: string;
  }[];
};

export function jakartaDay(now: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
  })
    .format(now)
    .toLowerCase();
}

export function prepareSchedule(rows: Programme[]) {
  return rows
    .filter((row) => row?.eventName?.trim())
    .map((row) => ({
      ...row,
      day: row.day?.trim().toLowerCase() || "everyday",
      startTime: row.startTime?.trim().replace(".", ":").padStart(5, "0"),
      endTime: row.endTime?.trim().replace(".", ":").padStart(5, "0"),
    }))
    .filter(
      (row) =>
        (row.day === "everyday" ||
          Object.prototype.hasOwnProperty.call(dayNames, row.day)) &&
        Number.isFinite(minutes(row.startTime)) &&
        (row.endTime === "24:00" || Number.isFinite(minutes(row.endTime))) &&
        row.startTime !== row.endTime,
    );
}

export function schedulesForDay(
  rows: Programme[],
  day: string,
  today: string,
  active?: number,
) {
  return rows
    .map((row, index) => ({
      row,
      index,
      live: index === active && (day === today || day === "all"),
    }))
    .filter(
      ({ row, live }) =>
        day === "all" ||
        row.day === "everyday" ||
        row.day === day ||
        (day === today && live),
    )
    .sort((a, b) =>
      day === today && a.live !== b.live
        ? Number(b.live) - Number(a.live)
        : minutes(a.row.startTime) - minutes(b.row.startTime),
    );
}

export function findProgramme(
  rows: Programme[],
  day: string,
  now: number,
  unavailable: string | null,
) {
  // Match the Laravel relay without changing the order used for guide indexes.
  const ranked = [...rows].sort(
    (a, b) =>
      Number(a.day === "everyday") - Number(b.day === "everyday") ||
      minutes(b.startTime) - minutes(a.startTime),
  );
  for (const row of ranked) {
    const offset = scheduleOffset(row, day, now);
    if (offset === null) continue;
    if (
      row.broadcastMode === "youtube_live" &&
      (!row.youtubeVideoId?.trim() || row.youtubeVideoId.trim() === unavailable)
    )
      continue;
    if (row.broadcastMode === "relay_stream" && !row.relayAudioUrl?.trim())
      continue;
    return { row, offset };
  }
  return null;
}

// Prepare the next minute ahead of time so playback need not wait for a poll.
export function nextMinuteChange(
  rows: Programme[],
  now: Date,
  minute: number,
  unavailable: string | null,
) {
  const at = Math.floor(now.getTime() / 60000) * 60000 + 60000;
  const day = jakartaDay(new Date(at));
  const next = (minute + 1) % 1440;
  const current = findProgramme(rows, jakartaDay(now), minute, unavailable);
  const match = findProgramme(rows, day, next, unavailable);
  // A failed stream can be retried in a new slot, even with the same video ID.
  const preferred = unavailable ? findProgramme(rows, day, next, null) : match;
  const target = preferred?.offset === 0 ? preferred : match;
  if (target?.row === current?.row && target?.offset !== 0) return null;
  return { at, day, match: target };
}

export function trackPosition(
  tracks: { durationSeconds?: number; audioUrl?: string }[],
  elapsed: number,
) {
  const lengths = tracks.map(({ durationSeconds: n }) =>
    typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : 3600,
  );
  let offset = elapsed % lengths.reduce((a, b) => a + b, 0);
  for (const [index, seconds] of lengths.entries()) {
    if (offset < seconds) return { index, offset, remaining: seconds - offset };
    offset -= seconds;
  }
  throw new Error("Playlist kosong atau waktu tidak valid");
}

