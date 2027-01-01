// Until when a call knew an event by each of its papers: the instant at which one was withdrawn is told to whom `knownBy`
// lists it for, once that paper is gone too, and to nobody else.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  bringEventBack,
  eventIdsSeen,
  eventWithdrawn,
  holdEventFound,
  knownBy,
  knownByEach,
  mergeEvents,
  withdrawEvent,
} from "../../contract.ts";
import { document, expungeDocument, onPage, otherProject, PROJECT_A, type World, world, wrote } from "./support.ts";

const minute = (n: number) => `2026-12-21T18:0${n}:00.000Z`;
const asRead = (doc: string) => ({
  ...{ passage: onPage(doc, 1), kind: "meeting", value: "2026-12-01", method: "I read it." },
});

/** An event that one paper tells of, as an administrator holds it. */
async function byPaper(w: World, doc: string) {
  const given = {
    ...{ kind: "vote", status: "scheduled", passage: onPage(doc, 2), date: asRead(doc), directness: "direct" },
    ...{ where: null, concerns: [], within: null },
  };
  return (await wrote(w, holdEventFound, given, w.ctx.admin)).id as Id<string>;
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "when a paper of an event was withdrawn is told once it is removed too, to who knew the event by it alone": async (
    s,
  ) => {
    const w = await world(s);
    const { admin, bo } = w.ctx;
    const at = (n: number) => w.clock.set(Date.parse(minute(n)));
    const [hers, hidden] = [document(w, [PROJECT_A]), document(w, [otherProject(2)])];
    const act = await byPaper(w, hers);
    at(1);
    const more = await wrote(w, askForDate, asRead(hidden), admin);
    await wrote(w, attest, { event: act, attestation: { datedFact: more.id, passage: null } }, admin);
    const inProjects = (...projects: readonly Id<string>[]): CallContext => ({
      ...bo,
      sight: { ...bo.sight, projects },
    });
    const each = (...projects: readonly Id<string>[]) => {
      const ctx = inProjects(...projects);
      const told = knownByEach(w.time, ctx, act, null);
      assert.deepEqual(
        told.map(({ documents }) => documents),
        knownBy(w.time, ctx, act, null),
      );
      return told;
    };
    const [known, other] = [
      { documents: [hers], withdrawn: null },
      { documents: [hidden], withdrawn: null },
    ];
    assert.deepEqual(each(PROJECT_A, otherProject(2)), [known, other]);

    at(2);
    await wrote(w, withdrawEvent, { event: act, reason: "My mistake." });
    const gone = { ...known, withdrawn: minute(2) };
    const all = () => [each(PROJECT_A), each(otherProject(2)), each(PROJECT_A, otherProject(2)), each(otherProject(3))];
    const expected = [[gone], [other], [gone, other], []];
    assert.deepEqual(all(), expected);

    at(3);
    await expungeDocument(w, hers, { ground: "unlawful_to_hold" });
    assert.deepEqual(all(), expected, "a removal takes nothing of it back, and tells nobody more");
    const sees = inProjects(PROJECT_A);
    assert.deepEqual(eventWithdrawn(w.time, sees, act), [], "who withdrew it and why went with the paper");
    assert.deepEqual(
      eventIdsSeen(w.time, sees, act).map(({ by }) => by),
      [[{ since: null, documents: [hers] }]],
      "the ids tell nothing of a withdrawal",
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "so is that of an event's only paper, until it is brought back, and that of one joined to another": async (s) => {
    const w = await world(s);
    const at = (n: number) => w.clock.set(Date.parse(minute(n)));
    const [hers, hidden] = [document(w, [PROJECT_A]), document(w, [otherProject(2)])];
    const [act, other] = [await byPaper(w, hers), await byPaper(w, hidden)];
    const each = () => knownByEach(w.time, w.ctx.ann, act, null);
    at(1);
    await wrote(w, withdrawEvent, { event: act, reason: "My mistake." });
    assert.deepEqual(each(), [{ documents: [hers], withdrawn: minute(1) }]);
    at(2);
    await wrote(w, bringEventBack, { event: act });
    assert.deepEqual(each(), [{ documents: [hers], withdrawn: null }]);
    at(3);
    await wrote(w, mergeEvents, { keep: other, absorb: act, reason: "One vote." }, w.ctx.admin);
    at(4);
    await wrote(w, withdrawEvent, { event: act, reason: "My mistake." });
    assert.deepEqual(each(), [{ documents: [hers], withdrawn: minute(4) }]);
    assert.deepEqual(knownByEach(w.time, w.ctx.ann, other, null), [], "by the other's id she never knew it");
  },
});
