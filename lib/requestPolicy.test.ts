import test from "node:test";
import assert from "node:assert/strict";
import { isStudioAdmin, validRequestAction, missingCategory, unpackRequest } from "./requestPolicy";

test("restrict the request desk to verified project administrators", () => {
  const admin = {id: "user", roles: [{name: "administrator"}]};
  assert.equal(isStudioAdmin(null), false);
  assert.equal(isStudioAdmin({id: "user", roles: [{name: "viewer"}]}), false);
  assert.equal(isStudioAdmin({...admin, isRobot: true}), false);
  assert.equal(isStudioAdmin(admin), true);
});

test("mutations target a single valid request", () => {
  for (const op of ["played", "pending", "delete"]) {
    assert.equal(validRequestAction(op, "106dd416-ff86-4031-9df7-e7b88227118e"), true);
    assert.equal(validRequestAction(op, ""), false);
    assert.equal(validRequestAction(op, undefined), false);
  }
  assert.equal(validRequestAction("other", "72"), false);
});

test("only retry a missing category, retaining the listener message", () => {
  assert.equal(missingCategory({code: "PGRST204", message: "Missing 'category'"}), true);
  assert.equal(missingCategory({code: "PGRST204", message: "Missing 'name'"}), false);
  assert.equal(missingCategory({code: "500", message: "Timeout"}), false);
  assert.deepEqual(unpackRequest({message:"[Ceramah]\nSalam"}), {category:"Ceramah",message:"Salam"});
  const original = {category:"Nasyid",message:"[Ceramah]\nSalam"};
  assert.deepEqual(unpackRequest(original), original);
});
