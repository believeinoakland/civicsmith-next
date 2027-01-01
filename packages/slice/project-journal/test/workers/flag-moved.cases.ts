// What a project is told of a selected event whose day moved by a paper that only some of its members may see. Ann sees
// what is limited to the hidden project; Bo works in the first project alone.
import assert from "node:assert/strict";
import { parseId } from "@civicsmith/kernel-grammar";
import { agedFlags, onProject } from "@civicsmith/kernel-record";
import {
  addParticipant,
  askForDate,
  attest,
  chooseGoverning,
  correctParticipant,
  holdEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { bare, change, paper } from "./support.ts";
import { joiningOf, world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });

/** A meeting on 20 December 2026 by a testimony, which every member sees, selected in the first project. */
async function selected(w: World): Promise<string> {
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-20") } },
  } as never);
  await change(w, [event]);
  await replayed(w);
  return event;
}
/** Attests the event with a paper that gives it a day, and answers the attestation. */
async function attested(w: World, event: string, on: string, document: string): Promise<string> {
  const passage = { document, extent: paragraph(0) };
  const read = { passage, kind: "meeting", value: day(on), method: "typed" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
  return String(attestations.at(-1)?.id);
}
/** A paper says that the event was on another day, and a member has it govern; the cascade is then replayed. */
async function says(w: World, event: string, on: string, document: string): Promise<void> {
  const attestation = await attested(w, event, on, document);
  await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
  await replayed(w);
}
async function replayed(w: World): Promise<void> {
  await w.settle();
  await w.pass(SECOND);
}
const nothing = { flags: [], next: null, withheld: false, sourceWithheld: false };
const flags = async (w: World, who: Who) => C.journalFlags(joiningOf(w), await w.as(who), TIPS, null, 10);
const look = async (w: World, who: Who, seen: string) => {
  const done = C.lookAtJournalFlag(joiningOf(w), await w.as(who), TIPS, "selection", bare("It holds."), seen);
  return done.ok ? "cleared" : done.code;
};
/** By whom the looks were that a member is told of, newest first. */
const looks = async (w: World, who: Who) =>
  C.journalWords(joiningOf(w), await w.as(who), TIPS, null, 10)
    .words.filter(({ on }) => on === "flag")
    .map(({ by, written }) => ({ by: by as string, act: written.act }));
const ask = async (w: World, who: Who, named: Parameters<typeof C.askJournalWords>[3]) =>
  value(await C.askJournalWords(joiningOf(w), await w.as(who), TIPS, named, { ground: "confidential" })).held;
/** Whether the record's own flag stands on the selection. */
const stands = (w: World): boolean =>
  agedFlags(onProject(w.holds(C.PROJECT_JOURNAL_PACKAGE).record(), TIPS), w.whole(), 0, 0, 10).flags.some(
    ({ bundle }) => parseId(C.PROJECT_SELECTION_ID, bundle).ok,
  );

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a day that a hidden paper moved is told under a project's flag to whoever may see that paper, and so is a look at it":
    async (state, env) => {
      const w = world(state, env);
      const event = await selected(w);
      const hidden = await paper(w, "It was on 27 December 2026.", MINE);
      await says(w, event, "2026-12-27", hidden);
      const [first] = (await flags(w, "ann")).flags;
      assert.deepEqual(
        first?.moved.map(({ source, cause }) => [source, cause]),
        [[event, "date_moved"]],
      );
      // He sees the event, and is told neither that it moved nor that anything is left out.
      assert.deepEqual(await flags(w, "bo"), nothing);
      assert.equal(await look(w, "bo", first?.stamp ?? ""), "not_flagged_here");

      await says(w, event, "2026-12-29", await paper(w, "It was on 29 December 2026."));
      const [[his], [hers]] = [(await flags(w, "bo")).flags, (await flags(w, "ann")).flags];
      assert.deepEqual([his?.moved.length, his?.withheld, hers?.moved.length], [1, false, 2]);
      assert.equal(await look(w, "bo", his?.stamp ?? ""), "cleared");
      // What he wasn't told of stands on for her, and nothing says so to him.
      const [left] = (await flags(w, "ann")).flags;
      assert.deepEqual([await flags(w, "bo"), left?.moved, stands(w)], [nothing, first?.moved, true]);
      assert.equal(await look(w, "ann", left?.stamp ?? ""), "cleared");
      assert.deepEqual([await flags(w, "ann"), stands(w)], [nothing, false]);

      const [toAnn, toBo] = [await looks(w, "ann"), await looks(w, "bo")];
      assert.deepEqual([toAnn.map(({ by }) => by), toBo.map(({ by }) => by)], [["ann", "bo"], ["bo"]]);
      const act = toAnn[0]?.act ?? "";
      assert.deepEqual([await ask(w, "bo", { acts: [act] }), await ask(w, "ann", { acts: [act] })], [[], [act]]);
      assert.deepEqual(await ask(w, "ann", { purged: hidden }), []);

      // Once the paper is purged nobody can be told of her look, and its words are found by the paper.
      await w.purge(hidden);
      assert.deepEqual(await looks(w, "ann"), toBo);
      assert.deepEqual(await ask(w, "bo", { purged: hidden }), [act]);
    },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  "that somebody a hidden paper names was corrected is told under a project's flag to whoever may see that paper":
    async (state, env) => {
      const w = world(state, env);
      const event = await selected(w);
      const hidden = await paper(w, "Sam Ortiz came on 20 December 2026.", MINE);
      const attestation = await attested(w, event, "2026-12-20", hidden);
      const named = { event, entity: await entity(w, "person", "Sam Ortiz"), role: "present", attestation, vote: null };
      const { id: participant } = await w.done("ann", addParticipant, named);
      const other = await entity(w, "person", "Sam Ortega");
      await w.done("ann", correctParticipant, { participant, entity: other, reason: "Another Sam." });
      await replayed(w);

      const [hers] = (await flags(w, "ann")).flags;
      const corrected = hers?.moved.filter(({ cause }) => cause === "participant_corrected");
      assert.deepEqual([hers?.on, corrected?.map(({ source }) => source)], ["selection", [event]]);
      assert.deepEqual(await flags(w, "bo"), nothing);
      assert.equal(await look(w, "bo", hers?.stamp ?? ""), "not_flagged_here");
      assert.equal(await look(w, "ann", hers?.stamp ?? ""), "cleared");
      assert.equal(stands(w), false);
      assert.deepEqual([(await looks(w, "ann")).map(({ by }) => by), await looks(w, "bo")], [["ann"], []]);
    },
});
