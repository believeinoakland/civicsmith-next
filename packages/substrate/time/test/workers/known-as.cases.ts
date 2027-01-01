// By which id a member is told an event once it was joined to another, by what they saw of each before, and that no answer
// names a second id to who knew one alone.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventKnownAs,
  eventPutRight,
  holdEventFound,
  mergeEvents,
  partEvents,
  readEvent,
  withdrawEvent,
} from "../../contract.ts";
import { act, document, onPage, otherProject, refusedWith, value, type World, world, wrote } from "./support.ts";

const asRead = (doc: string) => ({
  ...{ passage: onPage(doc, 1), kind: "meeting", value: "2026-12-01", method: "I read it." },
});

/** Three events, each of a paper of its own project; a fourth paper, of another; and who sees the papers of these numbers
 *  alone. A minute passes before each act. */
async function joining(w: World) {
  const papers = [1, 2, 3, 4].map((n) => document(w, [otherProject(n)]));
  const paper = (n: number): string => papers[n - 1] ?? assert.fail("there is a paper");
  const held = async (n: number) => {
    const given = {
      ...{ kind: "vote", status: "scheduled", passage: onPage(paper(n), 2), date: asRead(paper(n)) },
      ...{ directness: "direct", where: null, concerns: [], within: null },
    };
    return (await wrote(w, holdEventFound, given, w.ctx.admin)).id as Id<string>;
  };
  const events = [await held(1), await held(2), await held(3)] as const;
  const join = async (keep: Id<string>, absorb: Id<string>, ctx = w.ctx.admin) => {
    w.clock.advance(60_000);
    await wrote(w, mergeEvents, { keep, absorb, reason: "One vote." }, ctx);
  };
  const part = async (event: Id<string>, ctx: CallContext) => {
    w.clock.advance(60_000);
    return wrote(w, partEvents, { event, theirs: [], reason: "They are two votes." }, ctx);
  };
  const addFourth = async (event: Id<string>) => {
    w.clock.advance(60_000);
    const fact = await wrote(w, askForDate, asRead(paper(4)), w.ctx.admin);
    await wrote(w, attest, { event, attestation: { datedFact: fact.id, passage: null } }, w.ctx.admin);
  };
  const seeing = (...of: readonly number[]): CallContext => {
    const { bo } = w.ctx;
    return { ...bo, sight: { ...bo.sight, projects: of.map(otherProject) } };
  };
  const as = (ctx: CallContext) => events.map((id) => eventKnownAs(w.time, ctx, id));
  const aliases = async (event: Id<string>, ctx: CallContext) => value(await act(w, readEvent, { event }, ctx)).aliases;
  return { events, join, part, addFourth, seeing, as, aliases };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who knew two that were joined, and not the third, is told the last of them, and parts the first still": async (
    s,
  ) => {
    const w = await world(s);
    const { events, join, part, seeing, as, aliases } = await joining(w);
    const [one, two, third] = events;
    await join(one, two);
    await join(third, one);
    const his = seeing(1, 2);
    assert.deepEqual(as(his), [one, two, one]);
    assert.deepEqual(await aliases(third, his), [two], "never the one he is told it by");
    const parted = await part(two, his);
    assert.deepEqual([parted.kept?.aliases, parted.parted?.id], [[], two]);
    const facts = parted.cascade.unreached.map(({ fact }) => fact);
    assert.deepEqual(facts.toSorted(), [one, two].toSorted(), "nothing names the third");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who is told of a joining is told both events by their own ids, also one known by a paper added to it since another was joined in":
    async (s) => {
      const w = await world(s);
      const { events, join, part, addFourth, seeing, as, aliases } = await joining(w);
      const [one, two, third] = events;
      await join(one, two);
      await addFourth(one);
      await join(one, third);
      const [both, late] = [seeing(3, 4), seeing(4)];
      assert.deepEqual(
        [as(both), as(late)],
        [
          [one, one, third],
          [one, one, one],
        ],
      );
      assert.deepEqual([await aliases(one, both), await aliases(one, late)], [[third], []]);
      assert.equal((await part(third, both)).parted?.id, third);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who joins an event that was joined to a hidden one, unknown to them, to another is told of their own two, and parts them":
    async (s) => {
      const w = await world(s);
      const { events, join, part, seeing, as, aliases } = await joining(w);
      const [one, two, third] = events;
      const his = seeing(1, 3);
      await join(two, one);
      await join(third, two, his);
      assert.deepEqual(as(his), [one, one, third]);
      assert.deepEqual(await aliases(third, his), [one]);
      const { joined } = value(await act(w, eventPutRight, { event: third }, his));
      assert.deepEqual(
        joined.map(({ event }) => eventKnownAs(w.time, his, event)),
        [one],
      );
      const given = { event: one, theirs: [], reason: "They are two votes." };
      refusedWith(await act(w, partEvents, given, seeing(1)), "events_not_joined", "who sees one side is told of none");
      await part(one, his);

      await join(two, third, his);
      assert.deepEqual(as(his), [one, one, third], "the other way round too");
      assert.deepEqual(await aliases(two, his), [third]);
      assert.equal((await part(third, his)).parted?.id, third);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a withdrawal reached names an event once, by the id that whoever withdrew knew it by": async (s) => {
    const w = await world(s);
    const { events, join, addFourth, seeing } = await joining(w);
    const [one, two] = events;
    await join(one, two);
    await addFourth(one);
    const reached = async (ctx: CallContext) => {
      w.clock.advance(60_000);
      const { cascade } = await wrote(w, withdrawEvent, { event: one, reason: "My mistake." }, ctx);
      return cascade.unreached.map(({ fact }) => fact);
    };
    assert.deepEqual(await reached(seeing(2)), [two]);
    assert.deepEqual(await reached(seeing(4)), [one]);
    const { withdrawn, joined } = value(await act(w, eventPutRight, { event: one }, seeing(2)));
    assert.deepEqual([withdrawn?.was.aliases, joined], [[], []]);
  },
});
