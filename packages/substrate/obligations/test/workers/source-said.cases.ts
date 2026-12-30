// What a recorded change's source was read to say goes with the documents that it was read in, and the change stays where
// it was, since its state rests on something else: nobody is told one thing twice, nor learns that a document went.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Norm, normOf } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, datedFactOf, eventOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ObligationId,
  type OverduePosition,
  occurrencesOf,
  overdueNoticed,
  type Transition,
  transitionsFor,
} from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  expunged,
  fields,
  firePass,
  givesWay,
  heldFact,
  limitedSince,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  page,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";
const HOUR = 3_600_000;

/** Lets the time pass, and what is due then run. */
const after = async (w: World, ms: number) => {
  w.clock.set(w.clock.now() + ms);
  await firePass(w);
};

/** How many recorded changes are held, how many rows of what their sources said, and how many of these have no change. */
function held(s: DurableObjectState): readonly [number, number, number] {
  const named = (like: string): string => {
    const sql = "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?";
    const [table] = s.storage.sql.exec(sql, `%obligations%${like}`).toArray();
    return String(table?.name ?? assert.fail(`no table ${like}`));
  };
  const [changes, said] = [named("transition"), named("source_said")];
  const count = (from: string) => Number(s.storage.sql.exec(`SELECT count(*) AS held FROM ${from}`).one().held);
  const on = ["obligation", "occurrence", "state", "as_of"].map((one) => `t.${one} = a.${one}`).join(" AND ");
  const alone = `"${said}" a WHERE NOT EXISTS (SELECT 1 FROM "${changes}" t WHERE ${on})`;
  return [count(`"${changes}"`), count(`"${said}"`), count(alone)];
}

/** What a duty's changes say to a call, each with the instant it was derived as of, which tells one from the same recorded
 *  anew, and what its source is said to have answered. */
async function told(w: World, obligation: ObligationId, ctx: CallContext) {
  const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
  const { items } = value(await transitionsFor(w.obligations, ctx, asked));
  const answered = ({ derivation: { sourceInForce } }: Transition) =>
    "answer" in sourceInForce ? sourceInForce.answer.answer : null;
  return items.map((one) => [one.state, one.asOf, answered(one)]);
}
/** The position after all that a call was noticed of, and what it is noticed of since. */
const noticed = (w: World, ctx: CallContext, since: OverduePosition | null = null) =>
  value(overdueNoticed(w.obligations, ctx, since, 50));

/** A law in force from 2020 through 2030, as a document says of each of its ends, apart from that of its text. */
async function lawBy(w: World, citation: string, start: string, end: string, text = captured(w)): Promise<Norm> {
  const by = (doc: string, date: string) => ({ stated: true, date: day(date), cites: page(doc) });
  const period = { start: by(start, "2020-01-01"), end: by(end, "2030-12-31") };
  return norm(w, { citation, held: { state: "text", text: [page(text)] }, period });
}
/** A duty under a norm, due on the second of February 2026. */
const dutyUnder = async (w: World, source: Norm) =>
  declared(w, fields(await entity(w), source, { due: { basis: "window", date: day("2026-02-02") } }));
const inB = (w: World): CallContext => ({
  ...w.ctx.bo,
  sight: { projects: [PROJECT_B], skeleton: [], administers: false },
});
const [YES, UNSURE] = ["in_force", "undetermined"];

export const Cases = casesObject({
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a letter that said how long a law stands is expunged: what was recorded of its duty stays for all, though only some saw the letter, before a hold, under it and after it":
    async (s) => {
      const w = await world(s);
      // One letter is kept to project A before anything is recorded, the other only after.
      const [first, later] = [captured(w), captured(w)];
      const [one, two] = [
        await lawBy(w, "By-law 1", captured(w), first),
        await lawBy(w, "By-law 2", captured(w), later),
      ];
      const duties = [await dutyUnder(w, one), await dutyUnder(w, two)];
      limitedSince(w, [first]);
      at(w, NOW);
      await firePass(w);
      limitedSince(w, [later]);
      const each = async () => {
        const out: unknown[] = [];
        for (const duty of duties) out.push([await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)]);
        return out;
      };
      const [hers, his] = [
        ["overdue", NOW, YES],
        ["overdue", NOW, UNSURE],
      ] as const;
      assert.deepEqual(await each(), Array(2).fill([[hers], [his]]));
      const readers = [w.ctx.ann, w.ctx.bo];
      const positions = readers.map((ctx) => noticed(w, ctx).next);
      const since = () => readers.map((ctx, n) => noticed(w, ctx, positions[n]).items.length);
      assert.deepEqual(held(s), [2, 2, 0]);

      w.clock.set(w.clock.now() + HOUR);
      for (const letter of [first, later]) await expunged(w, letter, { ground: "confidential" });
      const without = Array(2).fill([[his], [his]]);
      assert.deepEqual([await each(), since()], [without, [0, 0]], "at once, each reads the law without the letter");
      w.litigation.stands = true;
      await after(w, HOUR);
      assert.deepEqual([await each(), since(), held(s)], [without, [0, 0], [2, 2, 0]], "a hold keeps what it said");
      w.litigation.stands = false;
      await after(w, 24 * HOUR);
      assert.deepEqual([await each(), since(), held(s)], [without, [0, 0], [2, 0, 0]], "that alone goes");
      await after(w, 24 * HOUR);
      assert.deepEqual([await each(), since(), held(s)], [without, [0, 0], [2, 0, 0]], "and nothing comes of it");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "once the file of such a letter gave way, the change stays, and who saw the letter is told that something went with it":
    async (s) => {
      const w = await world(s);
      const [letter, confidence] = [captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const duty = await dutyUnder(w, await lawBy(w, "By-law 1", captured(w), letter));
      limitedSince(w, [letter]);
      at(w, NOW);
      await firePass(w);
      const removed = async (ctx: CallContext) => {
        const asked = { obligation: duty, asOf: NOW, from: "2026-01-01", to: "2026-12-31" };
        return (await looked(w, occurrencesOf, asked, ctx)).removed.map(({ document }) => document);
      };
      const all = async () => [await removed(w.ctx.ann), await removed(w.ctx.bo)];
      assert.deepEqual(await all(), [[], []]);
      w.clock.set(w.clock.now() + HOUR);
      await givesWay(w, letter, confidence);
      const [ann, bo] = [await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)];
      assert.deepEqual(
        [ann, bo, await all()],
        [[["overdue", NOW, UNSURE]], [["overdue", NOW, UNSURE]], [[letter], []]],
      );
      await after(w, HOUR);
      assert.deepEqual([await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)], [ann, bo]);
      assert.deepEqual(
        [held(s), await all()],
        [
          [1, 0, 0],
          [[letter], []],
        ],
        "told alike once it is taken out",
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "papers of two projects each say a part of when a law stands: once the one is expunged, the other's readers keep what they were told":
    async (s) => {
      const w = await world(s);
      const [ofA, ofB] = [captured(w), captured(w)];
      const duty = await dutyUnder(w, await lawBy(w, "By-law 1", ofB, ofA));
      limitedSince(w, [ofA]);
      limitedSince(w, [ofB], PROJECT_B);
      at(w, NOW);
      await firePass(w);
      const readers = [w.ctx.ada, w.ctx.ann, inB(w), w.ctx.bo];
      const all = async () => {
        const out: unknown[] = [];
        for (const ctx of readers) out.push(await told(w, duty, ctx));
        return out;
      };
      const [both, part] = [[["overdue", NOW, YES]], [["overdue", NOW, UNSURE]]];
      assert.deepEqual(await all(), [both, part, part, part]);
      const positions = readers.map((ctx) => noticed(w, ctx).next);
      await expunged(w, ofA, { ground: "confidential" });
      await after(w, HOUR);
      assert.deepEqual(await all(), Array(4).fill(part));
      assert.deepEqual(
        readers.map((ctx, n) => noticed(w, ctx, positions[n]).items.length),
        [0, 0, 0, 0],
      );
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "that a law ended before the duty was due, told to two projects by a paper of each, goes from the readers of the one expunged alone":
    async (s) => {
      const w = await world(s);
      const repeal = await event(w, "vote", "2030-12-31");
      const cites = page(captured(w));
      const period = {
        start: { stated: true, date: day("2020-01-01"), cites },
        end: { stated: true, event: repeal.id },
      };
      const by = await norm(w, { citation: "By-law 1", period });
      const duty = await declared(
        w,
        fields(await entity(w), by, { due: { basis: "window", date: day("2026-06-10") } }),
      );
      at(w, NOW);
      await firePass(w);
      /** Has a paper of the project tell the day of the repeal, and that govern; answers the paper. */
      const governs = async (date: string, project: Id<string>) => {
        const datedFact = await heldFact(w, date, project);
        await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } }, w.ctx.ada);
        const all = value(eventOf(w.time, w.ctx.ada, repeal.id)).attestations;
        const attestation = all.find(({ by }) => "datedFact" in by && by.datedFact === datedFact)?.id;
        await wrote(w, chooseGoverning, { event: repeal.id, attestation, reason: "It tells the day." }, w.ctx.ada);
        return datedFactOf(w.time, w.ctx.ada, datedFact)?.passage?.document ?? assert.fail("a document");
      };
      const ofA = await governs("2026-05-15", PROJECT_A);
      await governs("2026-05-16", PROJECT_B);
      await after(w, HOUR);
      // Each has it by its own paper, so in a row of its own, of which the second waits a second.
      await after(w, 1000);
      const ended = async (ctx: CallContext) => {
        const { items } = value(
          await transitionsFor(w.obligations, ctx, {
            ...{ obligation: duty, occurrence: null, knownOn: null, after: null, limit: 50 },
          }),
        );
        return items.map(({ state, asOf, derivation }) => [state, asOf, derivation.sourceEnded?.lastDay ?? null]);
      };
      const [hers, his] = [await ended(w.ctx.ann), await ended(inB(w))];
      const states = (all: typeof hers) => all.map(([state, , last]) => [state, last]);
      const pending = ["pending", null];
      assert.deepEqual(
        [states(hers), states(his)],
        [
          [pending, ["discharged", "2026-05-15"]],
          [pending, ["discharged", "2026-05-16"]],
        ],
      );
      const [changes, said, alone] = held(s);
      assert.deepEqual([changes, said, alone], [3, 3, 0]);
      await expunged(w, ofA, { ground: "confidential" });
      await after(w, HOUR);
      await after(w, 24 * HOUR);
      assert.deepEqual(states(await ended(w.ctx.ann)), [pending], "it isn't known to them any more");
      assert.deepEqual(await ended(inB(w)), his, "the very change that they were told of");
      assert.deepEqual(held(s), [2, 2, 0], "what its source said went with the change");
    },

  // canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
  "a duty adopted from a text stays once that is expunged, in the place that its changes had, so nobody is noticed of it anew":
    async (s) => {
      const w = await world(s);
      const text = captured(w);
      const source = await lawBy(w, "By-law 1", text, text, text);
      const duty = await dutyUnder(w, source);
      at(w, NOW);
      await firePass(w);
      await dutyUnder(w, await lawBy(w, "By-law 2", captured(w), captured(w)));
      await after(w, HOUR);
      const before = await told(w, duty, w.ctx.ann);
      const { items, next } = noticed(w, w.ctx.ann);
      assert.deepEqual([before.length, items.length], [1, 2]);
      await expunged(w, text, { ground: "confidential" });
      await after(w, HOUR);
      assert.equal(value(normOf(w.norms, w.ctx.ann, source.id)).id, source.id);
      assert.deepEqual([await told(w, duty, w.ctx.ann), noticed(w, w.ctx.ann, next).items], [before, []]);
      assert.deepEqual(held(s), [2, 2, 0]);
    },
});
