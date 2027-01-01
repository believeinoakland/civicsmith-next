// The evidence drawn into a copy, once something that it was drawn from is removed: it goes the way that this went, and a
// locked copy of it is destroyed once anything else that it was drawn from was.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { type LockJudged, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, value, world } from "./support.ts";

const DAY = 86_400_000;
const REMOVED = { is: "removed", follows: "INFO-2026-0001" as Id<string>, ground: "confidential" } as const;
const DESTROYED = { is: "destroyed", ground: { ground: "unlawful_to_hold" }, by: actor("ann") } as const;
/** In how many rows the words of evidence stand, live and locked; and how many drawings are remembered. */
function rowsOf({ storage: { sql } }: DurableObjectState): readonly number[] {
  const count = (text: string) => Number(sql.exec(text).one().n);
  const isLocking = count("SELECT count(*) AS n FROM sqlite_master WHERE name = 'store__locked_rows'") > 0;
  return [
    count("SELECT count(*) AS n FROM project__slice_review_copies__drawn_words"),
    isLocking ? count("SELECT count(*) AS n FROM store__locked_rows WHERE table_name LIKE '%__drawn_words'") : 0,
    count("SELECT count(*) AS n FROM project__slice_review_copies__locked_drawing"),
  ];
}
/** A copy with evidence, in a team whose judge of locks answers so. */
async function drawnUnder(state: DurableObjectState, env: Parameters<typeof world>[1], judged: LockJudged) {
  const w = await world(state, env);
  await w.start({ title: "The lease" });
  await w.settle();
  value(registerLocks(w.store, async () => judged));
  w.composing.stands = false;
  return w;
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "evidence is locked with a document it quotes that was, and its locked copy goes once another that it quotes is destroyed":
    async (state, env) => {
      const w = await drawnUnder(state, env, "locked");
      assert.deepEqual(rowsOf(state), [1, 0, 0]);
      w.composing.went = REMOVED;
      await w.expungeDocument("A letter given in confidence.\n");
      await w.settle();
      assert.deepEqual(rowsOf(state), [0, 1, 1]);
      w.clock.advance(DAY);
      await w.settle();
      assert.deepEqual(rowsOf(state), [0, 1, 1]);
      w.composing.went = DESTROYED;
      w.clock.advance(DAY);
      await w.settle();
      assert.deepEqual(rowsOf(state), [0, 0, 0]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "it is destroyed with a document it quotes that was": async (state, env) => {
    const w = await drawnUnder(state, env, "locked");
    w.composing.went = DESTROYED;
    await w.expungeDocument("A letter nobody may hold.\n");
    await w.settle();
    assert.deepEqual(rowsOf(state), [0, 0, 0]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "it is gone for good, and not remembered, where no hold stands": async (state, env) => {
    const w = await drawnUnder(state, env, "no_hold");
    w.composing.went = REMOVED;
    await w.expungeDocument("A letter given in confidence.\n");
    await w.settle();
    assert.deepEqual(rowsOf(state), [0, 0, 0]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "and where it can't be told how what it quotes went, a locked copy stays until something of it is known to be destroyed":
    async (state, env) => {
      const w = await drawnUnder(state, env, "locked");
      w.composing.went = null;
      await w.expungeDocument("A letter given in confidence.\n");
      await w.settle();
      assert.deepEqual(rowsOf(state), [0, 1, 1]);
      w.composing.went = DESTROYED;
      w.clock.advance(DAY);
      await w.settle();
      assert.deepEqual(rowsOf(state), [0, 0, 0]);
    },
});
