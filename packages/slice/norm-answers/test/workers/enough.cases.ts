// That a rule was in force on an act's day is told by what counts alone: never by a later end that only a paper which doesn't
// count tells of; and of several papers that each show the same, one that counts is enough.
import assert from "node:assert/strict";
import { recordKnownThrough, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { stoodFor } from "../../contract.ts";
import { BYLAW, begun, day, declared } from "./support.ts";
import { answersOf, world } from "./world.ts";

const reason = "It says so.";
const first = (document: string) => ({ document, extent: paragraph(0) });
const YES = { reads: "yes" };
const open = (why: string) => ({ reads: "not_known", why });

/** The world with an act of 3 March 2026; what declares a rule; what brings a paper; and how a rule stood that day where the
 *  papers named don't count. */
async function ruled(...given: Parameters<typeof world>) {
  const w = world(...given);
  const { of: act } = await begun(w);
  const paper = async (words: string) => String((await bring(w, words)).document);
  const rule = async (citation: string, other: Parameters<typeof declared>[6], kind = "ordinance") => {
    const text = await paper(`${citation}. ${BYLAW}`);
    return declared(w, text, "2019-05-01", undefined, citation, undefined, { kind, ...other });
  };
  const inForce = (norm: string, ...lost: readonly string[]) => {
    const of = { ...act, norm, portion: null } as Parameters<typeof stoodFor>[1];
    return stoodFor(answersOf(w), of, (one) => !lost.includes(one), null)?.inForce;
  };
  return { w, paper, rule, inForce };
}
const stated = (on: string, document: string) => ({ stated: true, date: day(on), cites: first(document) });

export const Cases = casesObject({
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a rule whose end nothing states was in force isn't told by a repeal after the act that only a paper which doesn't count tells of":
    async (state, env) => {
      const { w, paper, rule, inForce } = await ruled(state, env);
      const norm = await rule("Harbour rules 14", { end: { stated: false } });
      assert.deepEqual(inForce(norm), open("boundNotStated"));
      const repeal = await paper("Harbour rules 14 are repealed from 1 January 2028.");
      const by = await declared(w, repeal, "2019-05-01", undefined, "Harbour repeals 14", undefined, {
        kind: "ordinance",
      });
      const relation = {
        ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm, path: null } },
        ...{ effective: { date: "2028-01-01" }, cites: first(repeal), detail: null, reason, proposal: null },
      };
      value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
      assert.deepEqual([inForce(norm), inForce(norm, repeal)], [YES, open("boundNotStated")]);
    },

  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
  "of a stated last day and a record that a rule was known in force, and of a stated first day and two captures, those that count are enough":
    async (state, env) => {
      const { w, paper, rule, inForce } = await ruled(state, env);
      const [ends, letter] = [
        await paper("Harbour rules 15 end with 2027."),
        await paper("The clerk writes that harbour rules 15 are in force."),
      ];
      const norm = await rule("Harbour rules 15", { end: stated("2027-12-31", ends) });
      await w.done("ann", recordKnownThrough, { norm, through: "2026-06-01", source: first(letter), reason });
      assert.deepEqual([inForce(norm), inForce(norm, letter), inForce(norm, ends)], [YES, YES, YES]);
      assert.deepEqual(inForce(norm, ends, letter), open("boundNotStated"), "as though nobody had recorded either");

      // Both captures are of after the act, so that they leave it open whether the rule had begun by then.
      const [older, newer] = [
        await paper("Harbour rules 16, as shown."),
        await paper("Harbour rules 16, as shown later."),
      ];
      const shown = await rule("Harbour rules 16", { basis: { captures: [first(older), first(newer)] } });
      assert.notEqual(inForce(shown)?.reads, "yes");
      assert.deepEqual(inForce(shown, newer), YES);
    },

  // canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the date that a codifier's copy is current through is as none where the paper that gives it doesn't count": async (
    state,
    env,
  ) => {
    const { w, paper, inForce } = await ruled(state, env);
    const [text, note] = [await paper(`Harbour rules 17. ${BYLAW}`), await paper("Current through 1 January 2026.")];
    const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules 17", { on: "2026-01-01", by: note });
    assert.deepEqual([inForce(norm), inForce(norm, note)], [open("pastCurrentThrough"), YES]);
  },
});
