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

type W = Parameters<typeof answersOf>[0];
/** Records that a vote on a rule was reversed by a later one, on a day: of the letter that says so, and of the paper that
 *  gives that day, whether each is another project's. */
async function taken(
  w: W,
  vote: string,
  name: string,
  on: string,
  theirs: { readonly letter: boolean; readonly day: boolean },
) {
  const limited = (is: boolean) => (is ? { limitedTo: [DUES] } : {});
  const { document: minutes } = await bring(w, `Minutes on ${name}, ${on}.`, limited(theirs.day));
  const later = await eventOn(w, minutes, on);
  const { document: letter } = await bring(w, `The vote on ${name} was reversed.`, limited(theirs.letter));
  const passage = { document: letter, extent: paragraph(0) };
  const fact = await w.done("ann", askForDate, {
    ...{ passage, kind: "meeting", value: day("2026-02-20"), method: "read" },
  } as never);
  const attestation = { datedFact: fact.id, passage: null };
  await w.done("ann", relateEvents, { from: later, to: vote, kind: "reverses", attestation });
  return later;
}

export const Cases = casesObject({
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a rule isn't known to have been in force, or to bind, once the project's papers show that a later vote reversed the one at which it began; a letter of another project shows nothing here, and one that gives only the day of that vote leaves it open and isn't named":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      /** A rule that began at a vote, and a later vote that reversed it. */
      const reversed = async (name: string, theirs: { readonly letter: boolean; readonly day: boolean }) => {
        const { document } = await bring(w, `${name}: a port posts its tolls at the gate.`);
        const vote = await eventOn(w, document, "2019-05-01");
        const norm = await declared(w, document, "2019-05-01", undefined, name, undefined, {
          start: { stated: true, event: vote },
        });
        await adopts(w, norm, act.office);
        await taken(w, vote, name, "2026-02-01", theirs);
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

  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a rule that ended at a vote before the act isn't known to have ended once the project's papers show that the vote was reversed before the act too; one reversed after it, or by a letter of another project, had":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const over = async (name: string, on: string, isTheirs: boolean, isAnew = false) => {
        const { document } = await bring(w, `${name}: a port posts its tolls at the gate.`);
        const { document: minutes } = await bring(w, `Minutes of 1 February 2026: ${name} is withdrawn.`);
        const vote = await eventOn(w, minutes, "2026-02-01");
        const end = { stated: true, event: vote };
        const norm = await declared(w, document, "2019-05-01", undefined, name, undefined, { end });
        const later = await taken(w, vote, name, on, { letter: isTheirs, day: false });
        if (isAnew) {
          const { document: anew } = await bring(w, `${name}, anew: a port posts its tolls at the quay.`);
          const start = { stated: true, event: later };
          await declared(w, anew, on, undefined, `${name}, anew`, undefined, { start, supersedes: norm });
        }
        return stoodFor(answersOf(w), { ...act, norm, portion: null } as never, null, null)?.inForce;
      };
      assert.deepEqual(await over("Harbour rules 14", "2026-02-15", false), { reads: "not_known", why: "takenBackBy" });
      assert.deepEqual(await over("Harbour rules 15", "2026-03-20", false), { reads: "no" });
      assert.deepEqual(await over("Harbour rules 16", "2026-02-15", true), { reads: "no" });
      // Enacted anew by the very vote that took its end back, the new version stood on that day, and the old one didn't.
      assert.deepEqual(await over("Harbour rules 17", "2026-02-15", false, true), { reads: "no" });
    },

  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a later version tells that a rule was over still only where the project's papers hold the version between them, or give the day on which the later one began":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const limited = (isTheirs: boolean) => (isTheirs ? { limitedTo: [DUES] } : {});
      /** A rule that ended at a vote of 1 February 2026, which one of the 15th reversed and by which a later version was enacted. */
      const ended = async (name: string) => {
        const { document } = await bring(w, `${name}: a port posts its tolls at the gate.`);
        const { document: minutes } = await bring(w, `Minutes of 1 February 2026: ${name} is withdrawn.`);
        const event = await eventOn(w, minutes, "2026-02-01");
        const end = { stated: true, event };
        const norm = await declared(w, document, "2019-05-01", undefined, name, undefined, { end });
        const back = await taken(w, event, name, "2026-02-15", { letter: false, day: false });
        const { document: anew } = await bring(w, `${name}, anew: a port posts its tolls at the quay.`);
        const stood = () => stoodFor(answersOf(w), { ...act, norm, portion: null } as never, null, null)?.inForce;
        return { event, norm, anew, basis: { enactment: { event: back } }, stood };
      };
      const open = { reads: "not_known", why: "takenBackBy" };

      const between = async (name: string, isTheirs: boolean) => {
        const { event, norm, anew, basis, stood } = await ended(name);
        const { document } = await bring(w, `${name}, revised: a port posts its tolls by night.`, limited(isTheirs));
        const second = await declared(w, document, "2026-02-01", undefined, `${name}, revised`, undefined, {
          ...{ start: { stated: true, event }, supersedes: norm },
          ...(isTheirs ? { restrictedTo: [DUES] } : {}),
        });
        await declared(w, anew, "2026-04-01", undefined, `${name}, anew`, undefined, { basis, supersedes: second });
        return stood();
      };
      assert.deepEqual(await between("Harbour rules 18", false), { reads: "no" });
      assert.deepEqual(await between("Harbour rules 19", true), open);

      const begins = async (name: string, isTheirs: boolean) => {
        const { norm, anew, basis, stood } = await ended(name);
        const { document } = await bring(w, `The quay opened on 1 March 2026, for ${name}.`, limited(isTheirs));
        const start = { stated: true, event: await eventOn(w, document, "2026-03-01") };
        await declared(w, anew, "2026-03-01", undefined, `${name}, anew`, undefined, {
          start,
          basis,
          supersedes: norm,
        });
        return stood();
      };
      assert.deepEqual(await begins("Harbour rules 20", false), { reads: "no" });
      assert.deepEqual(await begins("Harbour rules 21", true), open);
    },
});
