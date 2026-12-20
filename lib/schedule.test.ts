import test from "node:test";
import assert from "node:assert/strict";
import {
  findProgramme,
  nextMinuteChange,
  prepareSchedule,
  schedulesForDay,
  jakartaDay,
} from "./schedule";
const slot = {
  day: "Sunday",
  startTime: "9:00",
  endTime: "10:00",
  eventName: "Kajian",
};
const rows = prepareSchedule([
  slot,
  { ...slot, day: "Monday" },
  { ...slot, day: "everyday", startTime: "08:00", eventName: "Pagi" },
]);
test("WIB changes day at 17:00 UTC", () => {
  assert.equal(jakartaDay(new Date("2026-12-20T16:59:59Z")), "sunday");
  assert.equal(jakartaDay(new Date("2026-12-20T17:00:00Z")), "monday");
});
test("Studio order selects broadcast, sorted guide only marks the correct day", () => {
  const match = findProgramme(rows, "sunday", 545, null);
  assert.equal(match?.row, rows[0]);
  const sorted = [rows[2], rows[0], rows[1]];
  assert.deepEqual(
    schedulesForDay(sorted, "sunday", "sunday", 1).map((e) => e.index),
    [1, 0],
  );
  assert.deepEqual(
    schedulesForDay(sorted, "monday", "sunday", 1).map((e) => e.live),
    [false, false],
  );
  assert.equal(schedulesForDay(sorted, "all", "sunday", 1).length, 3);
});
test("overnight programmes remain visible on the following day while live", () => {
  const overnight = prepareSchedule([
    { ...slot, startTime: "23:00", endTime: "01:00" },
  ]);
  assert.equal(findProgramme(overnight, "monday", 30, null)?.offset, 90);
  assert.equal(schedulesForDay(overnight, "monday", "monday", 0).length, 1);
  assert.equal(schedulesForDay(overnight, "monday", "monday").length, 0);
});
test("a daily programme is not marked live on a future day", () => {
  assert.equal(
    schedulesForDay([rows[2]], "monday", "sunday", 0)[0].live,
    false,
  );
});
test("prepare adjacent programmes across midnight WIB", () => {
  const night = prepareSchedule([
    { ...slot, startTime: "23:00", endTime: "24:00" },
    { ...slot, day: "Monday", startTime: "00:00", endTime: "01:00" },
  ]);
  const now = new Date("2026-12-20T16:59:58.400Z");
  const change = nextMinuteChange(night, now, 1439, null);
  assert.equal(change?.day, "monday");
  assert.equal(change?.at, Date.parse("2026-12-20T17:00:00Z"));
  assert.equal(change?.match?.row, night[1]);
  assert.equal(change?.match?.offset, 0);
  assert.equal(nextMinuteChange(night.slice(0, 1), now, 1439, null)?.match, null);
});
test("no interruption inside a block, retry failed video only at a new start", () => {
  const now = new Date("2026-12-20T01:59:00Z");
  const shows = prepareSchedule([{ ...slot, broadcastMode: "youtube_live", youtubeVideoId: "x" }]);
  assert.equal(nextMinuteChange(shows, now, 539, "x")?.match?.row, shows[0]);
  assert.equal(nextMinuteChange(shows, now, 550, "x"), null);
  assert.equal(nextMinuteChange(shows, now, 550, null), null);
});
