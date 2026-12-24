// What of money rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actInSet, createSet, factsConcerning, factsOutside, factsResting, withdrawFact } from "../../contract.ts";
import {
  document,
  event,
  fact,
  hex,
  inquiry,
  onPage,
  PROJECT_A,
  PROJECT_B,
  type World,
  world,
  wrote,
} from "./support.ts";

const PROJECTS = [PROJECT_A, PROJECT_B];
const whole = (w: World) => () => w.ctx.scheduler;

/** What rests on a document about to be limited to project A. */
const resting = (w: World, on: string) =>
  factsResting(w.money, whole(w))([on as Id<string>], [PROJECT_A], PROJECTS)?.toSorted();

const trailOf = async (w: World, held: string, act = "include"): Promise<string> => {
  const { set } = await wrote(w, createSet, {
    purpose: "trail",
    label: "Paving money",
    concerns: null,
    focus: null,
    reason: "To follow it.",
  });
  await wrote(w, actInSet, { set, fact: held, act, reason: "The same vendor." });
  return set;
};

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:m6svhy — A money fact follows its source's visibility
  "a fact goes with its document, and what cites it, adjusts it or has it in a trail rests on the document": async (
    s,
  ) => {
    const w = await world(s);
    const [doc, other] = [document(w), document(w)];
    const paid = await fact(w, doc);
    assert.deepEqual(resting(w, doc), []);
    inquiry(w, true, [paid]);
    assert.deepEqual(resting(w, doc), [], "a question of the project itself");
    const asked = inquiry(w, false, [paid]);
    const trails = [await trailOf(w, paid), await trailOf(w, paid, "exclude")];
    await fact(w, doc, { adjusts: paid });
    const refund = await fact(w, other, { adjusts: paid });
    const gone = await fact(w, document(w), { adjusts: paid });
    await wrote(w, withdrawFact, { fact: gone, reason: "Read twice." });
    assert.deepEqual(resting(w, doc), [asked, refund, ...trails].toSorted());
    assert.deepEqual(resting(w, other), [], "an adjustment goes with its own source");
  },

  "a fact that concerns an event rests on the document where the event goes with it": async (s) => {
    const w = await world(s);
    const [doc, other] = [document(w), document(w)];
    const [drawn] = await wrote(w, recordDatedFacts, {
      document: doc,
      requestedBy: inquiry(w, false, [doc]),
      facts: [{ passage: onPage(doc), kind: "meeting", value: "2026-11-01", method: "read", grade: "B" }],
    });
    const meeting = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: drawn?.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    } as never);
    const open = await event(w, "vote", "2026-11-01");
    const voted = await fact(w, other, { concerns: [meeting.id, open.id] });
    await fact(w, doc, { concerns: [meeting.id] });
    await fact(w, other, { concerns: [open.id] });
    assert.deepEqual(resting(w, doc), [voted]);
    assert.equal(factsConcerning(w.money, [meeting.id, open.id]).length, 3);
    assert.deepEqual(factsConcerning(w.money, []), []);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a fact from a table stands as the document its binding names, and where none is named nothing resting on it is guessed":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [document(w), document(w)];
      const from = async (binding: string) =>
        fact(w, doc, {
          source: { tableRow: { table: hex("a"), row: "7", binding: hex(binding) } },
          method: "table_binding",
        });
      w.bindings.set(`${hex("a")}:${hex("b")}`, { by: "ann", seenBy: "all", passage: onPage(doc) });
      w.bindings.set(`${hex("a")}:${hex("c")}`, { by: "ann", seenBy: "all" });
      const [named, unnamed] = [await from("b"), await from("c")];
      const asked = { documents: [doc as Id<string>], within: [PROJECT_A], projects: PROJECTS };
      const stands = factsOutside(w.money, whole(w), asked);
      const limited = await fact(w, document(w, true));
      const ids = [named, unnamed, await fact(w, other), limited, "MNY-2026-none" as Id<string>];
      assert.deepEqual(ids.map(stands), ["goes", null, "apart", "hidden", "apart"]);
      const trail = await trailOf(w, named);
      assert.deepEqual([resting(w, doc), resting(w, other)], [[trail], []]);
      await trailOf(w, unnamed);
      assert.deepEqual([resting(w, doc), resting(w, other)], [undefined, undefined], "that can't be told");
    },
});
