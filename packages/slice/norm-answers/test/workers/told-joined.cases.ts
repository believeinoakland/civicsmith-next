// What a call had been told of a norm while it knew the act, once another event was joined into that act by who sees a paper
// of it still: by what was held of the act alone, and by nothing of the other.
import assert from "node:assert/strict";
import { mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, SECOND, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { wasTold } from "../../contract.ts";
import { begun, contract, eventAlso, eventOn, expunge, laid, laying } from "./support.ts";
import { answersOf, world } from "./world.ts";

type Args = Parameters<Parameters<typeof casesObject>[0][string]>;
/** An act of which Bo loses every paper, and into which Ann then joins another that reads otherwise, of which he sees a paper
 *  or not. */
async function lostThenJoined(
  [state, env]: readonly [Args[0], Args[1]],
  goes: (w: World, act: { readonly event: string; readonly paper: string }) => Promise<unknown>,
  isOtherSeen = false,
): Promise<void> {
  const w = world(state, env);
  const { of, contract: paper } = await begun(w, contract("£48,000"));
  await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
  const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £72,000.");
  const twin = { ...of, event: await eventOn(w, other, "2026-03-03") };
  await laid(w, twin, "over_limit", await laying(w, other, "signed_contract", 1, [0]));
  const { document: note } = await bring(w, "The award is of 3 March 2026.", { limitedTo: [DUES] });
  await eventAlso(w, of.event, note, "2026-03-03");
  if (!isOtherSeen) await limit(w, other, [DUES]);
  await w.pass(SECOND);
  const then = at(w.clock.now());
  await goes(w, { event: of.event, paper });
  const told = async () => wasTold(answersOf(w), await w.as("bo"), of, "asked_nothing", then);
  assert.equal(await told(), true);

  await w.pass(SECOND);
  await w.done("ann", mergeEvents, { keep: of.event, absorb: twin.event, reason: "They are one signing." });
  assert.equal(await told(), true);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an event joined into one that a member had withdrawn changes nothing of what they were told of that": (state, env) =>
    lostThenJoined([state, env], (w, { event }) =>
      w.done("bo", withdrawEvent, { event, reason: "It was never signed." }),
    ),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor does one that they see, whose the act's own id is to them since": (state, env) =>
    lostThenJoined(
      [state, env],
      (w, { event }) => w.done("bo", withdrawEvent, { event, reason: "It was never signed." }),
      true,
    ),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "nor does one joined into an act whose every paper that they saw was removed": (state, env) =>
    lostThenJoined([state, env], (w, { paper }) => expunge(w, paper)),
});
