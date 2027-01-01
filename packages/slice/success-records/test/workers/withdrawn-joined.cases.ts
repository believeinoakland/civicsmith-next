// What a case is given of an act whose event was withdrawn as recorded by mistake, once who sees it by a paper of another
// project joined it to one that everybody sees: it is in no case still, whichever of the two ids was kept.
import assert from "node:assert/strict";
import { askForDate, attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { caseOf, readsOf } from "./given.ts";
import { breach, day, event, piece } from "./support.ts";
import { world } from "./world.ts";

const ON = "2024-06-03";
/** A breach whose act bo withdrew, which a paper that he doesn't see attests too, and another event of that day; what the
 *  case gives each of the two owners; and what joins the two events. */
async function withdrawnAct(w: World) {
  const its = await breach(w);
  const paper = await piece(w, "The contract was signed on 3 June 2024.", DUES);
  const passage = { document: paper.document, extent: paragraph(0) };
  const read = { passage, kind: "meeting", value: day(ON), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event: its.act, attestation: { datedFact, passage } } as never);
  const open = await event(w, day(ON));
  const given = caseOf(w, its.found);
  const told = async (who: Who) => {
    const made = await given.read(who);
    return [readsOf(made), made?.notGiven.map(({ why }) => why), made?.unseen];
  };
  const stands = [[["not_followed"]], [], false];
  assert.deepEqual([await told("ann"), await told("bo")], [stands, stands]);
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: its.act, reason: "It was entered by mistake." });
  const gone = [[], ["event_withdrawn"], false];
  assert.deepEqual([await told("ann"), await told("bo")], [gone, gone]);
  /** Ann sees both: the one by her paper, the other by what she said. */
  const join = async (keep: string, absorb: string) => {
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep, absorb, reason: "They are one signing." });
    await w.pass(SECOND);
  };
  return { act: its.act, open, told, gone, join };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "where the other's id was kept, each owner is told the same as before the two were joined": async (state, env) => {
    const { act, open, told, gone, join } = await withdrawnAct(world(state, env));
    await join(open, act);
    assert.deepEqual([await told("ann"), await told("bo")], [gone, gone]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "where its own id was kept, the rule is in no case either": async (state, env) => {
    const { act, open, told, gone, join } = await withdrawnAct(world(state, env));
    await join(act, open);
    assert.deepEqual(await told("ann"), gone);
    const [reads] = await told("bo");
    assert.deepEqual(reads, []);
  },
});
