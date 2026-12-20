import test from "node:test";
import assert from "node:assert/strict";
import { currentPrayer, scheduleOffset, radioCheckDelay } from "./radioClock";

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

test("idle polling backs off, but prepares the next show before the hour", () => {
  const rows = [{ startTime: "06:00", endTime: "07:00" }];
  assert.equal(radioCheckDelay(rows, {}, 370, 0, true), 180);
  for (let sec = 0; sec < 60; sec++) {
    for (let step = 2; step <= 4; step++) {
      const wait = radioCheckDelay(rows, {}, 360 - step, sec, false);
      assert.ok(wait > 0 && wait <= step * 60 - sec - 40);
    }
  }
});
test("prayer, jingle and hourly playlist changes wake the player", () => {
  assert.equal(radioCheckDelay([], { Asr: "15:01" }, 900, 50, true), 10);
  assert.equal(radioCheckDelay([], { Asr: "15:01" }, 904, 40, true), 4);
  assert.equal(radioCheckDelay([], {}, 904, 50, false), 10);
  assert.equal(
    radioCheckDelay(
      [{ startTime: "14:30", endTime: "17:00" }],
      {},
      929,
      50,
      true,
    ),
    10,
  );
});
