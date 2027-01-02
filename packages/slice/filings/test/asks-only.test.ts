// Which sentences only ask somebody for something, so that they are no statement of fact, and which tell something though
// they begin alike.
import assert from "node:assert/strict";
import { test } from "node:test";
import { asksOnly } from "../src/phrasings.ts";

// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
test("a sentence that begins with asking is an asking, and one that tells somebody something is none", () => {
  for (const one of [
    "We ask the board to vote on the lease.",
    "The team asks the board to vote on it in public.",
    "We’re asking for every lease since 2019.",
    "We therefore request a copy.",
    "Please let us know when the board meets.",
    "PLEASE send every lease.",
  ])
    assert.ok(asksOnly(one, "en"), one);
  for (const one of [
    "We asked the board to vote on the lease.",
    "We askew.",
    "The board asks for more.",
    "Please note that the lease was let in May.",
    "We ask you to remember that the lease was let in May.",
    "The lease was let, and we ask why.",
  ])
    assert.ok(!asksOnly(one, "en"), one);
  assert.ok(!asksOnly("Por favor, envíe cada contrato.", "es"));
});
