// What may be told to all who read a review copy of a movement of a finding that it states: not one that came of a paper
// limited to another project, for which they would look and find nothing.
import assert from "node:assert/strict";
import { questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, SECOND, TIPS, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { cited, inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { derivedOf, dutyOf, matched } from "./matched-duty.ts";
import { day, first, saysIt } from "./rules-by.ts";
import { CODE, finding, normIn, pause } from "./support.ts";
import { checksOf, world } from "./world.ts";

/** A finding that rests on a duty met by an inspection, whose day a public page gives. */
async function onEvent(w: World) {
  const { entity: office } = await w.done("ann", createEntity, { kind: "office", label: "Port Board", aliases: [] });
  const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
  const duty = await dutyOf(w, office, await normIn(w, code, {}));
  const { document } = await capture(w, "https://port.example.gov/inspection", "The inspection was on 2026-11-20.");
  const passage = first(document);
  const { id: event } = await w.done("ann", holdEventFound, {
    ...{ kind: "inspection", status: "scheduled", passage, directness: "direct", where: null },
    ...{ concerns: [office], within: null },
    date: { passage, kind: "meeting", value: day("2026-11-20"), method: "typed" },
  } as never);
  await matched(w, duty, String(event));
  const question = await finding(w, [{ target: await derivedOf(w, duty, "metBy") } as never]);
  return { question, event: String(event) };
}

/** What the feed tells of a question from now on: of each entry what moved, and whether readers of a copy drawn now may
 *  be told so. */
function toldFromNow(w: World, question: string) {
  const { moved } = composerOf(checksOf(w) as unknown as State);
  const drawnAt = at(w.clock.now());
  const all = () => questionsChangedAfter(inquiriesOf(w), null, 200).changes;
  const before = all().length;
  return () =>
    all()
      .slice(before)
      .filter((one) => String(one.question) === question)
      .map((one): [string, boolean] => [one.what, moved(TIPS, drawnAt, one)]);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "that a paper of another project is put on a finding's question is told to no reader of a copy, and of an open one is":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", "The Board met.\n\nNo vote was taken.");
      const question = await finding(w, [document]);
      await pause();
      await w.pass(SECOND);
      const unseen = toldFromNow(w, question);
      const { document: hidden } = await bring(w, "He told me that they voted.", { limitedTo: [DUES] });
      await cited(w, question, { document: hidden, place: null }, { limited: true });
      await w.settle();
      assert.ok(unseen().length > 0, "the feed tells of it");
      assert.ok(unseen().every(([, isTold]) => !isTold));

      await pause();
      await w.pass(SECOND);
      const seen = toldFromNow(w, question);
      const { document: open } = await capture(w, "https://port.example.gov/agenda", "A vote is on the agenda.");
      await w.pass(SECOND);
      await cited(w, question, { document: open, place: null });
      await w.settle();
      assert.ok(seen().some(([what, isTold]) => what === "basis" && isTold));
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor that such a paper gives an event under it another day, by which the record flags it": async (state, env) => {
    const w = world(state, env);
    const { question, event } = await onEvent(w);
    await w.pass(SECOND);
    const unseen = toldFromNow(w, question);
    await saysIt(w, event, "2026-11-25", DUES);
    const flagged = unseen().filter(([what]) => what === "flagged");
    assert.ok(flagged.length > 0, "the record flags it");
    assert.ok(flagged.every(([, isTold]) => !isTold));

    await pause();
    await w.pass(SECOND);
    const seen = toldFromNow(w, question);
    await saysIt(w, event, "2026-11-27", TIPS);
    assert.ok(seen().some(([what, isTold]) => what === "flagged" && isTold));
  },
});
