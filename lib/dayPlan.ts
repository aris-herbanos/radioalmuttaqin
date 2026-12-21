import { minutes } from "./radioClock";
import { dayNames, type Programme } from "./schedule";

export const week = Object.keys(dayNames);
export const clock = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
export function dayPlan(rows: Partial<Programme>[], day: string) {
  const previous = week[(week.indexOf(day) + 6) % 7];
  const spans = rows.flatMap((row, index) => {
    const start = minutes(row?.startTime);
    const end = row?.endTime === "24:00" ? 1440 : minutes(row?.endTime);
    const on = row?.day?.trim().toLowerCase();
    if (!Number.isFinite(start + end) || start === end) return [];
    const result = [];
    if (on === "everyday" || on === day)
      result.push({ start, end: end < start ? 1440 : end, index });
    if (end < start && end > 0 && (on === "everyday" || on === previous))
      result.push({ start: 0, end, index });
    return result;
  });
  const edges = [
    ...new Set([0, 1440, ...spans.flatMap((s) => [s.start, s.end])]),
  ].sort((a, b) => a - b);
  return edges.slice(0, -1).map((start, i) => ({
    start,
    end: edges[i + 1],
    indexes: spans
      .filter((s) => s.start <= start && start < s.end)
      .map((s) => s.index),
  }));
}
