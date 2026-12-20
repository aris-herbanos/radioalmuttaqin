import test from "node:test";
import assert from "node:assert/strict";
import { currentPrayer, scheduleOffset } from "./radioClock";

test("Isha uses the API spelling, ends after the recording, and missing fields never mean midnight", () => {
  const times = { Isha: "19:06" };
  const start = (19 * 60 + 6) * 60;
  assert.equal(currentPrayer(times, 0), null);
  assert.equal(currentPrayer(times, start - 1), null);
  assert.deepEqual(currentPrayer(times, start), { name: "Isya", elapsed: 0 });
  assert.equal(currentPrayer(times, start + 223)?.elapsed, 223);
  assert.equal(currentPrayer(times, start + 224), null);
});

test("overnight broadcast belongs to the previous weekday after midnight", () => {
  const schedule = { day: "Sunday", startTime: "23:30", endTime: "00:30" };
  assert.equal(scheduleOffset(schedule, "sunday", 1410), 0);
  assert.equal(scheduleOffset(schedule, "monday", 10), 40);
  assert.equal(scheduleOffset(schedule, "monday", 30), null);
  assert.equal(scheduleOffset(schedule, "sunday", 10), null);
});

test("daytime schedules are start-inclusive and end-exclusive", () => {
  const schedule = { day: "everyday", startTime: "06:00", endTime: "07:00" };
  assert.equal(scheduleOffset(schedule, "friday", 360), 0);
  assert.equal(scheduleOffset(schedule, "friday", 420), null);
  assert.equal(
    scheduleOffset({ ...schedule, startTime: "" }, "friday", 375),
    null,
  );
});
