// What a project is told of a selected event once what was recorded of it was withdrawn as a mistake, by papers that only
// some of its members may see. Ann sees what is limited to the hidden project; Bo works in the first project alone.
import assert from "node:assert/strict";
import { askForDate, attest, holdEvent, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import * as C from "../../contract.ts";
import { bare, change, paper } from "./support.ts";
import { joiningOf, world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
async function replayed(w: World): Promise<void> {
  await w.settle();
  await w.pass(SECOND);
}
const flags = async (w: World, who: Who) => (await C.journalFlags(joiningOf(w), await w.as(who), TIPS, null, 10)).flags;
/** What moved under the one flag that a member is told of, by its cause; none where they are told of none. */
const moved = async (w: World, who: Who) =>
  (await flags(w, who)).flatMap((one) => one.moved.map(({ source, cause }) => [source, cause]));

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "that something of a selected event was withdrawn is told under a project's flag to whoever could see that, and to no other":
    async (state, env) => {
      const w = world(state, env);
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-20") } },
      } as never);
      const passage = { document: await paper(w, "It was on 20 December 2026.", MINE), extent: paragraph(0) };
      const read = { passage, kind: "meeting", value: day("2026-12-20"), method: "typed" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
      await change(w, [event]);
      await replayed(w);
      assert.deepEqual([await moved(w, "ann"), await moved(w, "bo")], [[], []]);

      const told = [[event, "event_withdrawn"]];
      await w.done("bo", withdrawEvent, { event, reason: "The clerk was wrong." });
      await replayed(w);
      assert.deepEqual([await moved(w, "ann"), await moved(w, "bo")], [told, told]);
      const [flag] = await flags(w, "ann");
      const [by, stamp] = [await w.as("ann"), flag?.stamp ?? ""];
      const look = C.lookAtJournalFlag(joiningOf(w), by, TIPS, "selection", bare("It holds."), stamp);
      assert.equal(look.ok, true);
      assert.deepEqual([await moved(w, "ann"), await moved(w, "bo")], [[], []]);

      await w.done("ann", withdrawEvent, { event, reason: "The paper is of another meeting." });
      await replayed(w);
      assert.deepEqual([await moved(w, "ann"), await moved(w, "bo")], [told, []]);
    },
});
