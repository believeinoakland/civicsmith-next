// Of what was kept by an event's id, which a call is told once events were joined, and by which id it knows the event.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventKnownAs,
  holdEventFound,
  knownBy,
  mergeEvents,
  readEvent,
  withdrawEvent,
} from "../../contract.ts";
import { act, document, event, onPage, otherProject, PROJECT_A, value, type World, world, wrote } from "./support.ts";

const minute = (n: number) => `2026-12-21T18:0${n}:00.000Z` as Instant;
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

/** Three events, each attested by a paper of its own project, and who sees which; that of one project is Ann's. */
async function three(w: World, hers: number) {
  const { bo } = w.ctx;
  const projectOf = (n: number) => (n === hers ? PROJECT_A : otherProject(n));
  const papers = [1, 2, 3, 4].map((n) => document(w, [projectOf(n)]));
  const held = (n: number) => byPaper(w, papers[n - 1] ?? assert.fail("there is a paper"));
  const inProject = (n: number): CallContext => ({ ...bo, sight: { ...bo.sight, projects: [projectOf(n)] } });
  return { papers, one: await held(1), two: await held(2), third: await held(3), inProject };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what was kept by an id is told to who knew the event by it before any joining, or by then": async (s) => {
    const w = await world(s);
    const at = (n: number) => w.clock.set(Date.parse(minute(n)));
    const { papers, one, two, inProject } = await three(w, 2);
    const [first, second, , late] = papers;
    const known = (n: number, id: Id<string>, when: Instant | null) => knownBy(w.time, inProject(n), id, when);
    const open = (await event(w)).id as Id<string>;
    assert.deepEqual(knownBy(w.time, w.ctx.bo, open, null), [[]], "a testimony is everybody's, by no document");
    assert.deepEqual([known(1, one, null), known(1, two, null)], [[[first]], []], "never joined: whoever sees it");

    at(1);
    await wrote(w, mergeEvents, { keep: one, absorb: two, reason: "One vote." }, w.ctx.admin);
    at(2);
    const more = await wrote(w, askForDate, asRead(late ?? ""), w.ctx.admin);
    await wrote(w, attest, { event: one, attestation: { datedFact: more.id, passage: null } }, w.ctx.admin);
    const each = (n: number, when: Instant | null) => [known(n, one, when), known(n, two, when)];
    assert.deepEqual(each(1, null), [[[first]], []]);
    assert.deepEqual(each(1, minute(1)), [[[first]], []], "kept as the two were joined, it is of the other still");
    assert.deepEqual(each(1, minute(2)), [[[first]], [[first]]]);
    assert.deepEqual(each(2, null), [[], [[second]]]);
    assert.deepEqual(each(4, null), [[], []], "a paper added since opens nothing of before");
    assert.deepEqual(each(4, minute(1)), [[], []]);
    assert.deepEqual(each(4, minute(3)), [[[late]], [[late]]]);
    assert.deepEqual(each(3, minute(3)), [[], []], "who never saw it");
    await wrote(w, withdrawEvent, { event: one, reason: "My mistake." });
    assert.deepEqual(each(2, null), [[], [[second]]], "what was withdrawn was known all the same");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "once the paper of an event joined in is purged, who knew the event by it still did, and nobody else": async (s) => {
    const w = await world(s);
    const { papers, one, two, inProject } = await three(w, 2);
    const [, second] = papers;
    const paper = document(w);
    const open = await byPaper(w, paper);
    w.clock.advance(60_000);
    await wrote(w, mergeEvents, { keep: one, absorb: two, reason: "One vote." }, w.ctx.admin);
    const known = () => [1, 2, 3].map((n) => knownBy(w.time, inProject(n), two, null));
    const expected = [[], [[second]], []];
    assert.deepEqual(known(), expected);
    await w.purgeBundle(second ?? "");
    assert.deepEqual(known(), expected);
    assert.equal(eventKnownAs(w.time, inProject(1), two), one);
    await w.purgeBundle(paper);
    assert.deepEqual(knownBy(w.time, inProject(1), open, null), [[paper]], "one that everybody could see");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a call knows an event by the id it knew, else by the one it reads it under, and is named no other": async (s) => {
    const w = await world(s);
    const { papers, one, two, third, inProject } = await three(w, 4);
    const as = (n: number) => [one, two].map((id) => eventKnownAs(w.time, inProject(n), id));
    w.clock.advance(60_000);
    await wrote(w, mergeEvents, { keep: one, absorb: two, reason: "One vote." }, w.ctx.admin);
    w.clock.advance(60_000);
    const more = await wrote(w, askForDate, asRead(papers[3] ?? ""), w.ctx.admin);
    await wrote(w, attest, { event: one, attestation: { datedFact: more.id, passage: null } }, w.ctx.admin);
    assert.deepEqual(
      [as(1), as(2), as(4)],
      [
        [one, one],
        [two, two],
        [one, one],
      ],
    );
    assert.deepEqual(as(3), [one, two], "one never seen comes back as it was given");
    await wrote(w, withdrawEvent, { event: one, reason: "My mistake." });
    w.clock.advance(60_000);
    await wrote(w, mergeEvents, { keep: third, absorb: one, reason: "One vote." }, w.ctx.admin);
    assert.deepEqual(
      [as(1), as(2), as(4)],
      [
        [one, one],
        [two, two],
        [one, one],
      ],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the id of one joined in is answered to who knew that one by a paper added to it before, and to nobody else": async (
    s,
  ) => {
    const w = await world(s);
    /** What Ann reads it under, who sees the paper of that number alone: the fourth was added to the one joined in. */
    const named = async (hers: number) => {
      const { papers, one, two } = await three(w, hers);
      w.clock.advance(60_000);
      const more = await wrote(w, askForDate, asRead(papers[3] ?? ""), w.ctx.admin);
      await wrote(w, attest, { event: two, attestation: { datedFact: more.id, passage: null } }, w.ctx.admin);
      w.clock.advance(60_000);
      await wrote(w, mergeEvents, { keep: one, absorb: two, reason: "One vote." }, w.ctx.admin);
      const { aliases } = value(await act(w, readEvent, { event: one }, w.ctx.ann));
      return aliases.map((id) => id === two);
    };
    assert.deepEqual([await named(1), await named(2), await named(4)], [[], [], []], "nor as another name of itself");
  },
});
