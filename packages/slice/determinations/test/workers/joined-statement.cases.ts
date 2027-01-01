// What Civicsmith states of a determination of a hidden event once that was joined to one that everybody sees, by papers
// that are all open: nothing to who didn't know that event, and nobody there is told that how its norm reads moved.
import assert from "node:assert/strict";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { beginDetermination, determinationsOnFindings, statementOf } from "../../contract.ts";
import { bylaw, day } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "nothing is stated of its act to who didn't know that event, and the same of the open one as before": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { act, asked, found, contracted, certified } = await bylaw(w);
    await contracted();
    await certified();
    const { document } = await bring(w, "The contract was signed on 3 March 2026.", { limitedTo: [DUES] });
    const read = { passage: { document, extent: paragraph(0) }, kind: "signed", value: day("2026-03-03") };
    const { id: datedFact } = await w.done("ann", askForDate, { ...read, method: "read" } as never);
    const { id: hidden } = await w.done("ann", holdEvent, {
      ...{ kind: "signing", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const begins = async (event: string) => {
      const its = { project: TIPS, ...asked, act: { ...asked.act, event } };
      return String((await w.done("ann", beginDetermination, its as never)).determination);
    };
    const [ofOpen, ofHidden] = [await begins(act.event), await begins(String(hidden))];
    const stated = async (who: Who, determination: string) => {
      const of = { norm: act.norm as never, portion: null };
      const its = statementOf(determinationsOf(w), await w.as(who), determination, of, null);
      return its.ok ? its.value.worked.states.is : its.code;
    };
    const moves = () =>
      determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]).map(
        ({ determination, told }) => [determination, told !== null] as const,
      );
    const before = [await stated("bo", ofOpen), await stated("bo", ofHidden)];
    assert.deepEqual(before, ["not_followed", "no_statement"]);

    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: act.event, absorb: hidden, reason: "They are one signing." });
    await w.pass(SECOND);
    assert.deepEqual([await stated("bo", ofOpen), await stated("bo", ofHidden)], before);
    assert.equal(await stated("ann", ofHidden), "not_followed");
    assert.deepEqual(moves(), [
      [ofOpen, true],
      [ofHidden, false],
    ]);
  },
});
