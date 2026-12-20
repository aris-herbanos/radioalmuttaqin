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
  speaker?: string;
  broadcastMode?: string;
  youtubeVideoId?: string;
  relayAudioUrl?: string;
  playlist?: { audioUrl?: string; trackTitle?: string; speaker?: string }[];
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
  // Keep Studio order for overlapping blocks, independently of display order.
  for (const row of rows) {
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
