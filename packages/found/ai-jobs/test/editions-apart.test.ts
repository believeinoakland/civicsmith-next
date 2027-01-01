// Two editions that don't fit one message. No AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { twoEditions } from "../contract.ts";
import { HANDED } from "./pin.ts";

test("what no 40 parts can ask is refused", () => {
  const refused = { ok: false, code: "job_too_large" };
  const handed = (text: string) =>
    twoEditions(HANDED, { first: { id: "a", title: "", text }, second: { id: "b", title: "", text: "It rains." } });
  const many = Array.from({ length: 4801 }, (_, n) => `Hall ${n} closes.`).join(" ");
  assert.deepEqual(handed(many), { ...refused, what: "parts", most: 40, many: 41 });
  assert.deepEqual(handed("x".repeat(2_560_000)), { ...refused, what: "text", most: 2_560_000, many: 2_560_009 });
});
