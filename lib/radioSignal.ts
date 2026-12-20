// A public notification can only request a refresh. Never trust audio from it.
export const topic = "radio-schedule-v1";
export const event = "published";
export const verifierId = "radioScheduleVerifier";
export function shouldRefresh(signal: unknown, last: number, now: number) {
  if (!signal || typeof signal !== "object" || !("at" in signal)) return false;
  const at = signal.at;
  return (
    typeof at === "number" &&
    Number.isSafeInteger(at) &&
    at > last &&
    Math.abs(now - at) < 120000
  );
}
