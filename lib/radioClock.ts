const weekdays = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export function minutes(value?: string) {
  const match = /^(\d{1,2})[:.](\d{2})(?:\s.*)?$/.exec(value?.trim() ?? "");
  if (!match || +match[1] > 23 || +match[2] > 59) return NaN;
  return +match[1] * 60 + +match[2];
}

// The weekday identifies when a programme starts, including overnight shows.
export function scheduleOffset(
  schedule: { day?: string; startTime?: string; endTime?: string },
  day: string,
  now: number,
) {
  const start = minutes(schedule.startTime);
  const end = schedule.endTime === "24:00" ? 1440 : minutes(schedule.endTime);
  if (!Number.isFinite(start + end) || start === end) return null;
  const pastMidnight = end < start && now < end;
  const startDay = pastMidnight
    ? weekdays[(weekdays.indexOf(day) + 6) % 7]
    : day;
  const scheduledDay = schedule.day?.trim().toLowerCase();
  if (scheduledDay !== "everyday" && scheduledDay !== startDay) return null;
  const elapsed = now - start + (pastMidnight ? 1440 : 0);
  const duration = end > start ? end - start : 1440 - start + end;
  return elapsed >= 0 && elapsed < duration ? elapsed : null;
}

const prayers = {
  Fajr: "Subuh",
  Dhuhr: "Dzuhur",
  Asr: "Ashar",
  Maghrib: "Maghrib",
  Isha: "Isya",
};

export function currentPrayer(
  timings: Record<string, string>,
  seconds: number,
) {
  for (const [key, name] of Object.entries(prayers)) {
    const elapsed = seconds - minutes(timings[key]) * 60;
    // public/audio/adzan.mp3 is 223.57 seconds long.
    if (elapsed >= 0 && elapsed < 224) return { name, elapsed };
  }
  return null;
}
