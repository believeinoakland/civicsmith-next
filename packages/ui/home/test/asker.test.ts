// Whose work is that nobody has taken, as the queue says it to those who may take it. Drawn from a given item.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { queue } from "../src/queue.ts";

const AT = "2026-10-04T16:12:00.000Z";
const TAKE = [{ op: { name: "take_asked" }, on: null }];
const ITEM = {
  ...{ id: "feed-11:w", kind: "work_to_take", class: "status", machineWork: false, instances: [] },
  ...{ subject: { kind: "question", id: "INQ-1", title: "Who let the pier?" }, case: null, door: null, options: TAKE },
  homes: { cases: [], installation: false, unknown: [] },
  summary: { code: "by_hypotheses", values: { by: "bo", words: null } },
  detail: { code: "by_hypotheses", values: { by: "bo", words: null } },
  basis: { rests: [{ kind: "question", id: "INQ-1" }], derivation: null },
  ...{ raised: AT, raisedUnknown: null, deadline: null, whose: null, new: false, snoozed: null },
  setAside: { may: false, why: "class_not_set_aside" },
};
const READ = { to_do: "read", noticed: "read", status: "read" };

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
test("work to take is said to be whoever asked's until somebody takes it, and nobody's only where it is", () => {
  const says = (addressed: unknown) => {
    const feed = { items: [{ ...ITEM, addressed }], next: null, sources: [], classes: READ, quieted: 0 };
    const readings: Readonly<Record<string, Reading<never>>> = { feed: { is: "read", value: feed as never } };
    const view = queue.draw({
      address: { subject: null, within: null, secret: null },
      ...{ beside: null, memory: queue.memory, remember: () => {}, offers: () => true, go: () => {} },
      me: { member: "ana", active: true, administrator: false, founder: false, capabilities: [], expertise: [] },
      readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? { is: "waiting" } }),
      liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
      now: () => Date.parse(AT),
    } as unknown as Parameters<typeof queue.draw>[0]);
    const keys = keysIn(view) as readonly string[];
    return [keys.includes("screen.shell.asked-until"), keys.includes(codeWord("feed", "nobody_yet"))];
  };
  assert.deepEqual(says([{ to: "member", member: "bo" }]), [true, false]);
  assert.deepEqual(says("all_who_see"), [false, true]);
});
