// The queue of the one whom a vote to remove is about, and an item that leads to several pages.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type ScreenView } from "@civicsmith/ui-shell";
import type { ActsView } from "../src/acting.ts";
import { actsOf } from "../src/acts.ts";

const AT = "2027-01-01T00:47:00.000Z";
type Drawing = Parameters<typeof actsOf>;
const item = (over: object) =>
  ({
    ...{ id: "x-1:a", kind: "ballot_open", class: "to_do", machineWork: false, instances: [] },
    subject: { kind: "project", id: "PROJ-1", title: "Lease" },
    case: { kind: "project", id: "PROJ-1" },
    homes: { cases: [], installation: false, unknown: [] },
    ...{ summary: { code: "asked", values: {} }, detail: { code: "asked_by", values: {} } },
    ...{ basis: { rests: [], derivation: null }, door: [], options: [], raised: AT, raisedUnknown: null },
    ...{ deadline: null, setAside: { may: false, why: "not_set_aside" }, addressed: [] },
    ...over,
  }) as unknown as Drawing[2];
const seenBy = (member: string, over: object): readonly string[] => {
  const view = {
    ...{ me: { member }, offers: () => true, liking: { language: "en" }, readings: { court: { is: "waiting" } } },
  } as unknown as ActsView & Pick<ScreenView<object, object>, "me">;
  return [actsOf(view, { language: "en" } as unknown as Drawing[1], item(over))]
    .flat()
    .flatMap((one) => (one === null ? [] : [one].flat().flatMap((part) => keysIn(part as never))));
};

// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
test("whoever a vote to remove is about is told that it is, and that there is nothing to do against it", () => {
  for (const [op, on, label] of [
    ["vote_owner_removal", { kind: "project", id: "PROJ-1" }, "screen.project.stop-owning"],
    ["vote_administrator_removal", { kind: "member", id: "ann" }, "screen.members.stop-administering"],
  ] as const) {
    const vote = { door: [{ op: { name: op }, on }], summary: { code: "removal", values: { who: "ann" } } };
    const [ann, ben] = [seenBy("ann", vote), seenBy("ben", vote)];
    assert.ok(ann.includes(label) && ann.includes("screen.queue.vote-on-you"), op);
    assert.ok(!ben.includes(label) && !ben.includes("screen.queue.vote-on-you"), op);
  }
});

// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
test("where an item leads to several pages, each link says to which", () => {
  const document = { op: { name: "expunge_document" }, on: { kind: "document", id: "INFO-1" } };
  const project = { op: { name: "open_question" }, on: { kind: "project", id: "PROJ-1" } };
  const both = seenBy("ann", { options: [document, project] });
  assert.ok(both.includes("screen.queue.see-document") && both.includes("screen.queue.see-project"));
  assert.ok(!both.includes("screen.queue.see-to-it"));
  const watched = { op: { name: "looks_for" }, on: { kind: "act", id: "ACT-1" } };
  const changed = seenBy("ann", { options: [document, watched] });
  assert.ok(changed.includes("screen.queue.see-document") && changed.includes("screen.queue.see-watched"));
  const one = seenBy("ann", { options: [document] });
  assert.ok(one.includes("screen.queue.see-to-it") && !one.includes("screen.queue.see-document"));
});
