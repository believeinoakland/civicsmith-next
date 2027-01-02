// How an outcome that was stated somewhere came to be another: by what counts no more, or only by a paper that is away.
import assert from "node:assert/strict";
import { adoptionsOf } from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { bindingsOf } from "@civicsmith/world/substrate-policies";
import { agreeHanded, outcomeFell, sayHanded, takeBackHanded } from "../../contract.ts";
import { begun, certified, eventOn, type Lays, laid, laying, type Of, questionOf, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
/** The signing of a contract over the limit with a private company. */
async function signed(w: World) {
  const { of, contract: paper } = await begun(w);
  await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
  await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
  return of;
}
/** How a breach stated of it fell, and since when it is noted that it did. */
async function fell(w: World, of: Of, outcome: "not_followed" | "followed" = "not_followed") {
  const { shows, had } = await read(w, of);
  const part = "by" in shows ? shows.part : null;
  const now = outcomeFell(answersOf(w), of as never, { outcome, part }, null);
  return now && [now.by, now.since === had[0]?.until];
}

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a breach fell by what counts no more once a member takes back an agreement that it rests on, and only by a paper once that one is limited elsewhere":
    async (state, env) => {
      const w = world(state, env);
      const of = await signed(w);
      const words = "10 March 2026.\n\nI certify:\n\nNo vote was taken.\n\nNo emergency order was made.";
      const { document } = await bring(w, words);
      const keeping = async (para: number) => {
        const lays = await laying(w, document, "clerks_certificate", para, [1]);
        return { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, 0) } } as never as Lays;
      };
      await laid(w, of, "approved_first", await keeping(2));
      await laid(w, of, "named_in_order", await keeping(3));
      await w.done("ann", sayHanded, { ...of, document, from: "the Town Clerk's office", on: "2026-03-11" });
      const handed = async () =>
        questionOf(await read(w, of), "approved_first")?.laid.find(({ is }) => is === "stands")?.handed;
      const on = (word: unknown) => ({ ...of, document, word: String(word) });
      const agrees = async () => (await w.done("bo", agreeHanded, on((await handed())?.said?.act))).norm.reads;
      assert.equal(await fell(w, of), null, "it never read so");
      assert.equal(await agrees(), "not_followed");
      assert.equal(await fell(w, of), null);

      await w.pass(SECOND);
      await w.done("bo", takeBackHanded, on((await handed())?.agreed?.act));
      assert.deepEqual(await fell(w, of), ["moved", true]);
      assert.equal(await fell(w, of, "followed"), null);
      await w.pass(SECOND);
      assert.equal(await agrees(), "not_followed");
      assert.equal(await fell(w, of), null);

      await w.pass(SECOND);
      await limit(w, document, [DUES]);
      await w.pass(DAY + SECOND);
      assert.equal((await read(w, of)).reads, "undetermined");
      assert.deepEqual(await fell(w, of), ["paper", true]);
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "a breach fell by what reads otherwise once the vote that adopted the rule was reversed, and that is told once a firing noted it":
    async (state, env) => {
      const w = world(state, env);
      const of = await signed(w);
      const { noVote, noOrder } = await certified(w);
      await laid(w, of, "approved_first", noVote);
      assert.equal((await laid(w, of, "named_in_order", noOrder)).norm.reads, "not_followed");
      const { document: minutes } = await bring(w, "Minutes of 1 February 2026.");
      const later = await eventOn(w, minutes, "2026-02-01");
      const adopted = adoptionsOf(bindingsOf(w), w.whole(), of.norm as NormId);
      const act = adopted.ok ? adopted.value[0]?.adoption.act : undefined;
      assert.ok(act !== undefined && "event" in act);
      await w.settle();
      assert.equal(await fell(w, of), null);
      await w.pass(SECOND);
      const attestation = { testimony: { basis: "The clerk read the minutes to me.", date: null } };
      await w.done("ann", relateEvents, { from: later, to: act.event, kind: "reverses", attestation });
      await w.settle();
      assert.equal((await read(w, of)).reads, "undetermined");
      assert.deepEqual(await fell(w, of), ["moved", true]);
    },
});
