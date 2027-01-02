// What a member is told before a norm of an act that they see, once another was joined to it that they had withdrawn, as
// one that a member's bare word told of, or whose paper was removed after the joining: nothing of what was done for that one.
import assert from "node:assert/strict";
import { holdEvent, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { begun, contract, day, eventAlso, eventOn, expunge, laid, laying, questionOf, read } from "./support.ts";
import { world } from "./world.ts";

type Args = Parameters<Parameters<typeof casesObject>[0][string]>;
/** An act and a second one, each with a price laid for it; Bo withdraws the second, which Ann, who sees another paper of it,
 *  joins to the first. `goes`, what happens then, moves nothing that either is told. */
async function joinedOnceWithdrawn(
  [state, env]: readonly [Args[0], Args[1]],
  second: (w: World) => Promise<string>,
  goes: (w: World) => Promise<unknown> = async () => undefined,
): Promise<void> {
  const w = world(state, env);
  const { of, contract: paper } = await begun(w, contract("£48,000"));
  const price = (document: string) => laying(w, document, "signed_contract", 1, [0]);
  const { laid: own } = await laid(w, of, "over_limit", await price(paper));
  const twin = { ...of, event: await second(w) };
  const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £49,000.");
  const { laid: theirs } = await laid(w, twin, "over_limit", await price(other));
  const { document: hidden } = await bring(w, "The award of 3 March 2026 was noted.");
  await eventAlso(w, twin.event, hidden, "2026-03-03");
  await limit(w, hidden, [DUES]);
  const told = async (who: Who) => {
    const norm = await read(w, of, who);
    return [norm.withheld, norm.reads === null, questionOf(norm, "over_limit")?.laid.map(({ laid: one }) => one)];
  };
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: twin.event, reason: "It was never made." });
  await w.settle();
  assert.deepEqual(await told("bo"), [false, false, [own]]);

  await w.pass(SECOND);
  await w.done("ann", mergeEvents, { keep: of.event, absorb: twin.event, reason: "They are one signing." });
  await w.pass(SECOND);
  const isTold = async () => [await told("bo"), (await told("ann"))[2]];
  const since = [
    [true, true, [own]],
    [own, theirs],
  ];
  assert.deepEqual(await isTold(), since);
  await goes(w);
  await w.pass(SECOND);
  assert.deepEqual(await isTold(), since);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was laid for an act that a bare word told of isn't told to who withdrew it, on the page of one that it was joined to since":
    (state, env) =>
      joinedOnceWithdrawn([state, env], async (w) => {
        const { id } = await w.done("ann", holdEvent, {
          ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
          attestation: { testimony: { basis: "The clerk told me of it.", date: day("2026-03-03") } },
        });
        return id;
      }),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor once the paper that it was withdrawn with is removed after the joining": (state, env) => {
    const papers: string[] = [];
    const byPaper = async (w: World) => {
      const { document } = await bring(w, "The award is of 3 March 2026.");
      papers.push(document);
      return eventOn(w, document, "2026-03-03");
    };
    return joinedOnceWithdrawn([state, env], byPaper, (w) => expunge(w, papers[0] ?? assert.fail("there is a paper")));
  },
});
