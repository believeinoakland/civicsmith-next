// A rule whose enacting vote a later one took back, before the act: whether it stood isn't known, by what counts in the
// project; and a letter of another project moves nothing.
import assert from "node:assert/strict";
import { askForDate, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { stoodFor } from "../../contract.ts";
import { adopts, begun, day, declared, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a rule isn't known to have been in force, or to bind, once the project's papers show that a later vote reversed the one at which it began; a letter of another project shows nothing here, and one that gives only the day of that vote leaves it open and isn't named":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      /** A rule that began at a vote, and a later vote that reversed it: of the letter that says so, and of the paper that
       *  gives the later vote's day, whether each is another project's. */
      const reversed = async (name: string, theirs: { readonly letter: boolean; readonly day: boolean }) => {
        const limited = (is: boolean) => (is ? { limitedTo: [DUES] } : {});
        const { document } = await bring(w, `${name}: a port posts its tolls at the gate.`);
        const vote = await eventOn(w, document, "2019-05-01");
        const norm = await declared(w, document, "2019-05-01", undefined, name, undefined, {
          start: { stated: true, event: vote },
        });
        await adopts(w, norm, act.office);
        const { document: minutes } = await bring(w, `Minutes on ${name}, 1 February 2026.`, limited(theirs.day));
        const later = await eventOn(w, minutes, "2026-02-01");
        const { document: letter } = await bring(w, `The vote on ${name} was reversed.`, limited(theirs.letter));
        const passage = { document: letter, extent: paragraph(0) };
        const dated = { passage, kind: "meeting", value: day("2026-02-02"), method: "read" };
        const fact = await w.done("ann", askForDate, dated as never);
        const attestation = { datedFact: fact.id, passage: null };
        await w.done("ann", relateEvents, { from: later, to: vote, kind: "reverses", attestation });
        return norm;
      };
      const rules = [
        await reversed("Harbour rules 11", { letter: false, day: false }),
        await reversed("Harbour rules 12", { letter: true, day: false }),
        await reversed("Harbour rules 13", { letter: false, day: true }),
      ];
      const stood = (norm: string) => {
        const read = stoodFor(answersOf(w), { ...act, norm, portion: null } as never, null, null);
        return read === null ? null : [read.inForce, read.binds];
      };
      const open = (why: string) => ({ reads: "not_known", why });
      const yes = { reads: "yes" };
      assert.deepEqual(rules.map(stood), [
        [open("takenBackBy"), open("in_force_undetermined")],
        [yes, yes],
        [open("noVersionDecides"), open("in_force_undetermined")],
      ]);
    },
});
