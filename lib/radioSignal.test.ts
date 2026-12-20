import assert from "node:assert/strict";
import test from "node:test";
import { shouldRefresh } from "./radioSignal";
import { prepareSchedule, nextMinuteChange } from "./schedule";
import { radioCheckDelay } from "./radioClock";

test("ignore duplicate, delayed and malformed notices", () => {
  const now = Date.now();
  assert.ok(shouldRefresh({ at: now }, 0, now));
  for (const signal of [
    null,
    {},
    { at: "1" },
    { at: now - 120001 },
    { at: now + 120001 },
    { at: NaN },
  ])
    assert.ok(!shouldRefresh(signal, 0, now));
  assert.ok(!shouldRefresh({ at: now }, now, now));
});
test("publish one minute before airtime replaces prepared track or cancels slot", () => {
  const at = Date.parse("2026-12-21T06:00:00+07:00");
  const now = new Date(at - 57000);
  const slot = {
    day: "everyday",
    startTime: "06:00",
    endTime: "07:00",
    eventName: "Pagi",
    broadcastMode: "playlist_mp3",
  };
  const prepare = (url: string) =>
    nextMinuteChange(
      prepareSchedule([{ ...slot, playlist: [{ audioUrl: url }] }]),
      now,
      359,
      null,
    );
  assert.equal(prepare("a")?.match?.row.playlist?.[0].audioUrl, "a");
  assert.equal(prepare("b")?.match?.row.playlist?.[0].audioUrl, "b");
  assert.equal(prepare("b")?.at, at);
  assert.equal(nextMinuteChange([], now, 359, null), null);
  assert.ok(radioCheckDelay([slot], {}, 358, 58, false) < 58);
});
