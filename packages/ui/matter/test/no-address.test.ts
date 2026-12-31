// Matter where its address names no determination, no escalation and no act to begin. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { matter } from "../src/matter.ts";
import { OPS } from "../src/ops.ts";
import { drawn } from "./drawn.ts";
import { NO } from "./given.ts";

// canon:cyhzyr — Matter
test("an address that names nothing is asked for all the same, and the page says what the program answers", () => {
  const address = { subject: null, within: null, secret: null };
  const asked = matter.asks(address, matter.memory, null, null, () => 0);
  const { request } = asked.judged as unknown as { readonly request: unknown };
  assert.deepEqual(request, { to: "op", op: OPS.readDetermination.name, args: { determination: "" } });
  assert.equal(asked.pursued, undefined);
  const refused = drawn(matter, { readings: { judged: NO("determination_unknown") } });
  assert.ok(refused.says("refusal.determination_unknown.says") && !refused.says("screen.shell.loading"));
  assert.deepEqual(refused.acts, []);
});
