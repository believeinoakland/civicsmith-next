// The guard by itself, over ledgers that are whole, gone, broken, locked, spent or stopped.
import assert from "node:assert/strict";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { guard, newLedger } from "./guard.ts";
import { MODEL } from "./settings.ts";

const body = (more: object = {}) => JSON.stringify({ model: MODEL, input: "chairs", max_output_tokens: 1000, ...more });

export function checkGuard(folder: string, say: (line: string) => void): void {
  let made = 0;
  const fresh = (ceilings?: { step: number; all: number }) => {
    made += 1;
    const ledger = join(folder, `guard-${made}`);
    newLedger(ledger);
    const stop = `${ledger}.stop`;
    return { ledger, stop, guard: guard({ ledger, stop, ...(ceilings === undefined ? {} : { ceilings }) }) };
  };
  const why = (held: ReturnType<ReturnType<typeof guard>["hold"]>) => (held.ok ? "sent" : held.why);

  assert.match(why(guard({ ledger: join(folder, "gone"), stop: join(folder, "no") }).hold("A", body())), /can't be used/);
  for (const broken of ["{", "{}\n", '{"at":"","call":"1","took":5}\n']) {
    const one = fresh();
    writeFileSync(one.ledger, broken);
    assert.match(why(one.guard.hold("A", body())), /can't be used/);
    assert.equal(readFileSync(one.ledger, "utf8"), broken);
  }
  const locked = fresh();
  writeFileSync(`${locked.ledger}.lock`, "");
  assert.match(why(locked.guard.hold("A", body())), /can't be used/);
  // One that can be read and not written. Root may write anything, so where the tests run as root it is tried as nobody.
  const sealed = fresh();
  chmodSync(sealed.ledger, 0o444);
  chmodSync(folder, 0o777);
  const isRoot = process.getuid?.() === 0;
  if (isRoot) process.seteuid?.(65_534);
  try {
    assert.equal(sealed.guard.spent(), 0);
    assert.match(why(sealed.guard.hold("A", body())), /can't be used.*(EACCES|EROFS|permission)/);
  } finally {
    if (isRoot) process.seteuid?.(0);
  }
  const stopped = fresh();
  writeFileSync(stopped.stop, "");
  assert.match(why(stopped.guard.hold("A", body())), /stop/);
  assert.equal(stopped.guard.spent(), 0);
  say("nothing is sent with a ledger gone, broken, locked, not whole or not to be written, nor once the stop is pressed");

  // A call of these holds a little over 500,000 billionths. One whose cost is never told goes on counting.
  const small = fresh({ step: 600_000, all: 1_100_000 });
  assert.equal(why(small.guard.hold("A", body())), "sent");
  assert.match(why(small.guard.hold("A", body())), /ceiling for a step/);
  const second = small.guard.hold("B", body());
  assert.ok(second.ok);
  assert.match(why(small.guard.hold("C", body())), /ceiling for all/);
  assert.equal(small.guard.settle(second.call, { usage: { input_tokens: 10, output_tokens: 10 } }), 7_500);
  assert.equal(why(small.guard.hold("C", body())), "sent");
  // One turned away for coming too fast cost nothing. One refused for another reason goes on counting.
  const fast = fresh();
  const [away, other] = [fast.guard.hold("A", body()), fast.guard.hold("A", body())];
  assert.ok(away.ok && other.ok);
  const both = fast.guard.spent();
  assert.equal(fast.guard.settle(away.call, { error: { code: "rate_limit_exceeded" } }, 429), 0);
  assert.equal(fast.guard.settle(other.call, { error: { code: "server_error" } }, 500), null);
  assert.equal(fast.guard.spent(), both / 2);
  const dear = fresh();
  const one = dear.guard.hold("A", body());
  assert.ok(one.ok);
  dear.guard.settle(one.call, { usage: { input_tokens: 10, output_tokens: 90_000 } });
  assert.match(why(dear.guard.hold("B", body())), /cost more than it could/);
  say("the ceilings of a step and of all calls hold, each call's worst cost before it is sent, over programs too");

  const never: readonly object[] = [
    { model: "gpt-6.2-sol" },
    { max_output_tokens: undefined },
    { max_output_tokens: 2_001 },
    { tools: [{ type: "web_search" }] },
    { previous_response_id: "one" },
    { service_tier: "priority" },
    { input: [{ role: "user", content: [{ type: "input_image", image_url: "https://example.org/a.png" }] }] },
    { input: "x".repeat(60_000) },
  ];
  for (const more of never) assert.notEqual(why(fresh().guard.hold("A", body(more))), "sent", JSON.stringify(more).slice(0, 80));
  say("another model, no bound or too long a one, a tool, picture, tier or earlier answer of the provider's: not sent");
}
