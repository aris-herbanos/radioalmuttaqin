import assert from "node:assert/strict";
import test from "node:test";
import {mergeMessages} from "./chatHistory";

test("late history does not overwrite or duplicate new messages", () => {
  const rows = Array.from({length: 51}, (_,id) => ({
    id, created_at: new Date(1000 * id).toISOString()
  }));
  const merged = mergeMessages([rows[50],rows[49]],rows.slice(0,50));
  assert.deepEqual(merged,rows.slice(1));
  assert.deepEqual(mergeMessages(merged,[rows[50]]),merged);
});
