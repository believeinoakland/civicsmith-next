// The form of a plan: what comes from the page, and what stood in the account.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readBegun, readPlan } from "../src/form.ts";
import { HARBOR } from "./world.ts";

const either = { account: HARBOR, name: "harbor", aiPrograms: ["codex"] };
const install = {
  ...{ ...either, do: "install", level: "team", place: { near: "wnam" } },
  ...{ profiles: ["oakland-alameda"], forCopy: false },
};
const update = { ...either, do: "update", version: "1.2.3" };

// canon:zadfe4 — The installer never asks the founder for a token or an account id
test("a plan is read as it was written, without what no plan has", () => {
  assert.deepEqual(readPlan(JSON.parse(JSON.stringify(install))), install);
  assert.deepEqual(readPlan(update), update);
  assert.deepEqual(readPlan({ ...update, token: "anything", place: null }), update);
  for (const place of [null, { kept_in: "eu" }])
    assert.deepEqual(readPlan({ ...install, place }), { ...install, place });
});

test("what is of another form is no plan", () => {
  const others: readonly (readonly [string, unknown])[] = [
    ["nothing", null],
    ["a list", [install]],
    ["an account of another form", { ...install, account: "../user" }],
    ["a name that is none", { ...update, name: "Harbor" }],
    ["a new copy by a part's name", { ...install, name: "harbor-agent" }],
    ["a program twice", { ...update, aiPrograms: ["codex", "codex"] }],
    ["programs that are no list", { ...update, aiPrograms: "codex" }],
    ["no level", { ...install, level: "large" }],
    ["two places", { ...install, place: { near: "wnam", kept_in: "eu" } }],
    ["a place unknown", { ...install, place: { near: "moon" } }],
    ["a profile that isn't held", { ...install, profiles: ["atlantis"] }],
    ["no word on a copy", { ...install, forCopy: "no" }],
    ["a version of another form", { ...update, version: "newest" }],
    ["another act", { ...install, do: "look" }],
  ];
  for (const [what, value] of others) assert.equal(readPlan(value), null, what);
});

test("a permission is asked for one of three things", () => {
  assert.deepEqual(readBegun({ for: "remove" }), { for: "remove" });
  for (const other of [null, {}, { for: "all" }]) assert.equal(readBegun(other), null);
});
