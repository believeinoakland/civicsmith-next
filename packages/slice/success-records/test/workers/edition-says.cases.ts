// What owners are told once an event was withdrawn as recorded by mistake, by which a case or an edition of it goes: that,
// by its own name, and alike for each of them, and nothing of what a paper that one of them doesn't see lets others do since.
import assert from "node:assert/strict";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { supersede } from "@civicsmith/slice-determinations";
import { askForDate, attest, bringEventBack, eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import { breach, carrying, day, overOnly, piece, says } from "./support.ts";
import { world } from "./world.ts";

const withdrawing = async (w: World, who: Who, event: string) => {
  await w.pass(SECOND);
  await w.done(who, withdrawEvent, { event, reason: "It was entered by mistake." });
};
/** Has a paper that bo doesn't see hold an event too. */
async function hiddenHolds(w: World, event: string): Promise<void> {
  const paper = await piece(w, "The contract was signed on 3 June 2024.", DUES);
  const read = { document: paper.document, extent: paragraph(0) };
  const dated = { passage: read, kind: "meeting", value: day("2024-06-03"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, dated as never);
  await w.done("ann", attest, { event, attestation: { datedFact, passage: read } } as never);
}

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a case moves by the act's event being withdrawn, told as that, and by nothing that is determined of that act since":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      await hiddenHolds(w, its.act);
      const { slot, of, chosen } = caseOf(w, its.found);
      chosen.rules = rulesOf(w, its.id);
      let last: string | null = null;
      const moved = () => {
        const now = slot.movedAfter(TIPS, of, last) ?? assert.fail("it can't be told");
        last = now.next;
        return [now.moved, (now.rules ?? []).map(({ what, determination }) => [what, determination]), now.again];
      };
      moved();
      const byEvent = [true, [["withdrawn", its.id]], undefined];
      await withdrawing(w, "bo", its.act);
      assert.deepEqual(moved().slice(0, 2), byEvent.slice(0, 2));
      await w.pass(SECOND);
      const act = { event: its.act, office: its.office, shownBy: [its.minutes] };
      const norms = [{ norm: its.norm, portion: null, rows: [] }];
      const by = { act, findings: its.findings, norms, cause: null, comparison: null };
      await w.done("ann", supersede, { determination: its.id, by, reason: says("Anew.") });
      assert.deepEqual(moved(), [false, [], true]);
      await w.pass(SECOND);
      await w.done("bo", bringEventBack, { event: its.act });
      assert.deepEqual(moved().slice(0, 2), byEvent.slice(0, 2));
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "each owner is told of an act, and of an undoing, that an edition states and whose event was withdrawn since": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    await hiddenHolds(w, its.act);
    const given = caseOf(w, its.found);
    // What the edition states of the act, without the paper that the outcome alone would bring.
    const stands = await given.stands();
    const letter = await canceled(w, { on: "2024-08-04", by: its.office });
    const undone = await passage(w, letter.document, 0);
    const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
    const { cure } = (await w.done("ann", linkCure, linking)).cure;
    const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
    const edition = await its.found.publish({ of: its.found.edition.case, over: stands });
    given.slot.published(TIPS, [carried], edition);
    const over = async (who: Who) =>
      overOnly(await given.slot.over(await w.as(who), TIPS, edition))?.map(
        (one) => one && [one.carried, one.is, one.why],
      );
    assert.deepEqual([await over("ann"), await over("bo")], [[], []]);

    const days = { from: "2024-08-04", to: null };
    const read = eventsConcerning(timeOf(w), await w.as("ann"), its.office as never, ["termination"], 100, days);
    const own = (read.ok ? read.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
    await withdrawing(w, "bo", own.id);
    const ofLetter = [[carried, "undone", "event_withdrawn"]];
    assert.deepEqual([await over("ann"), await over("bo")], [ofLetter, ofLetter]);
    await withdrawing(w, "bo", its.act);
    const ofBoth = [[its.id, "act", "event_withdrawn"], ...ofLetter];
    assert.deepEqual([await over("ann"), await over("bo")], [ofBoth, ofBoth]);
    await w.pass(SECOND);
    await w.done("bo", bringEventBack, { event: its.act });
    await w.done("bo", bringEventBack, { event: own.id });
    assert.deepEqual([await over("ann"), await over("bo")], [[], []]);
  },
});
