// An open paper that was laid for a hidden event under another office, once that event was joined to one that everybody
// sees: that the paper is unread for the open one would tell who didn't know the hidden one that the two are one.
import assert from "node:assert/strict";
import { recordLine } from "@civicsmith/substrate-organisations";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { normsHeld } from "../../contract.ts";
import { begun, contract, eventOn, laid, laying, questionOf, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

type Papers = Awaited<ReturnType<typeof begun>> & { readonly hidden: Awaited<ReturnType<typeof begun>>["of"] };
/** A signing that everybody sees, and one of a desk of the same office that only who sees the dues' project knows, with what
 *  `lays` lays for that one; `joined` makes them one, and `told` is what somebody reads of the first. */
async function twoSignings(w: World, lays: (its: Papers) => Promise<unknown>) {
  const begins = await begun(w, contract("£48,000"));
  const { of } = begins;
  await laid(w, of, "over_limit", await laying(w, begins.contract, "signed_contract", 1, [0]));
  const office = await entity(w, "office", "The Works Desk");
  await w.done("ann", recordLine, {
    ...{ kind: "part_of", from: office, to: of.office, role: null, capacity: null, title: null },
    valid: { valid: { from: "2015-01-01", to: null, precision: "day", zone: "America/Halifax" } },
    basis: { testimony: { author: "ann", statement: "Ann was told so." } },
  } as never);
  const { document: note } = await bring(w, "The award is of 3 March 2026.");
  const hidden = { ...of, office, event: await eventOn(w, note, "2026-03-03") };
  await lays({ ...begins, hidden });
  await limit(w, note, [DUES]);
  return {
    told: async (who: Who) => {
      const norm = await read(w, of, who);
      return [norm.reads, norm.withheld, questionOf(norm, "over_limit")?.unread] as const;
    },
    names: async (who: Who, document: string) => JSON.stringify(await read(w, of, who)).includes(document),
    isToldToAll: () => normsHeld(answersOf(w), [of], null)[0]?.toldToAll,
    joined: async () => {
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: of.event, absorb: hidden.event, reason: "They are one signing." });
      await w.pass(SECOND);
    },
  };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "it is named as unread to who knew that event, and to anybody else the norm is withheld": async (state, env) => {
    const w = world(state, env);
    const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £49,000.");
    const { told, names, isToldToAll, joined } = await twoSignings(w, async ({ hidden }) =>
      laid(w, hidden, "over_limit", await laying(w, other, "signed_contract", 1, [0])),
    );
    assert.deepEqual([await told("bo"), isToldToAll()], [["asked_nothing", false, []], true]);
    await joined();
    assert.deepEqual([await told("bo"), await names("bo", other), isToldToAll()], [[null, true, []], false, false]);
    const [reads, , unread] = await told("ann");
    assert.deepEqual([reads, unread], ["undetermined", [other]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was laid there and counts here by itself, as what says that the office took the rule on, keeps nothing back":
    async (state, env) => {
      const w = world(state, env);
      const { told, isToldToAll, joined } = await twoSignings(w, async ({ hidden, adoption }) =>
        laid(w, hidden, "over_limit", await laying(w, adoption, "signed_contract", 0, [0])),
      );
      const before = [await told("bo"), isToldToAll()];
      assert.deepEqual(before, [["asked_nothing", false, []], true]);
      await joined();
      assert.deepEqual([await told("bo"), isToldToAll()], before);
    },
});
