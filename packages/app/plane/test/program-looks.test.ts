// What the program itself looks by for a question asked as a job, in the tools as the product gives them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import { browse } from "@civicsmith/slice-find";
import { toolsGiven } from "../src/tools.ts";

const [HELD, GONE] = ["INFO-2026-aaaaaaaaaaaaaaaa", "INFO-2026-bbbbbbbbbbbbbbbb"];
const TOOLS = toolsGiven(
  {
    ...{ isHeld: (id) => id === HELD, workOf: () => null, goneLately: () => new Set(), limitAsGone: () => null },
    ...{ behindKey: () => [], holding: () => [] },
  },
  () => "2026-12-26T12:00:00Z" as never,
);

// canon:hjk254 — The assistant never reads material under a keep-away limit
test("the list of documents is offered to no part, and its answer is of each document that it names", () => {
  const [list, ...others] = TOOLS.filter(({ op }) => describeOp(op as never).name === describeOp(browse).name);
  assert.ok(list !== undefined && list.reads !== null && others.length === 0);
  assert.deepEqual(list.parts, []);
  const asked = { kinds: ["document"], within: { in: "whole", from: null }, after: null, limit: 28 };
  const items = [HELD, GONE].map((id) => ({ kind: "document", id, name: "Minutes" }));
  const { documents, things, own, look } = list.reads(asked, { items, total: 2, unread: false });
  assert.deepEqual([documents, things, own, look], [[HELD], [], null, null]);
});
