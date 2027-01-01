// A passage that goes from a letter goes the way that the document went which it was of, whatever hold covers the letter:
// with a locked copy of the letter as it was, which is found by that document, or for good.
import assert from "node:assert/strict";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { destroyLocked, type LockJudged, registerLocks, type Transaction, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeDocument, removePassage, WITHHOLDING_PACKAGE } from "../../contract.ts";
import { actor, DAY, value, type World, world } from "./world.ts";

const SECRET = "the secret line of a lease";
const LETTER = `To the clerk: ${SECRET}. Yours.`;
/** The files of a thing that locked copies name. */
const filesOf = ({ storage: { sql } }: DurableObjectState, thing: string): number =>
  sql.exec("SELECT 1 FROM sqlite_master WHERE name = 'store__locked_files'").toArray().length === 0
    ? 0
    : sql.exec("SELECT 1 FROM store__locked_files WHERE whose = ?", thing).toArray().length;

/** A letter sent, and the document that one of its passages is of, which is removed as confidential and judged so; then
 *  the passage goes, while a hold covers the letter. */
async function goes(w: World, judged: LockJudged): Promise<{ lease: InformationId; letter: InformationId }> {
  const lease = await w.bring("ann", SECRET);
  const letter = await w.sends("bo", LETTER, { name: "letter.txt" });
  await w.pass(40 * DAY);
  const judge = async ({ over }: { over: { form: string; bundle?: string } }): Promise<LockJudged> =>
    over.bundle === letter ? "covered" : judged;
  value(registerLocks(w.store, judge));
  const ground = { ground: "confidential" } as const;
  await w.done("ann", expungeDocument, { document: lease, ground, reason: "It may not be held." });
  const words = ["To the clerk: ", { of: lease }, ". Yours."] as const;
  const done = await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words });
  assert.equal(value(done).removed, "now");
  return { lease, letter };
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a letter keeps a locked copy of itself as it was while the document its passage was of has one, and no longer":
    async (state, env) => {
      const w = await world(state, env);
      const { lease, letter } = await goes(w, "locked");
      assert.equal(filesOf(state, letter), 1);
      const by = { producedBy: { component: WITHHOLDING_PACKAGE.name, version: "0.1.0" }, actor: actor("ann") };
      const destroys = (tx: Transaction) => {
        destroyLocked(tx, lease as Id<string>, { ground: "unlawful_to_hold" }, actor("ann"));
        return { ok: true, value: true } as const;
      };
      value(transact(w.readings.store, by, destroys));
      assert.equal(filesOf(state, letter), 0);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "and keeps none where that document went for good": async (state, env) => {
    const w = await world(state, env);
    const { letter } = await goes(w, "free");
    assert.equal(filesOf(state, letter), 0);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "of two documents whose passages go at once it follows the one that is locked, though the other went first and for good":
    async (state, env) => {
      const w = await world(state, env);
      const [own, held] = [await w.bring("ann", SECRET), await w.bring("ann", "a second line of it")];
      const letter = await w.sends("bo", `To the clerk: ${SECRET}, a second line of it. Yours.`, {
        name: "letter.txt",
      });
      const judge = async ({ over }: { over: { form: string; bundle?: string } }): Promise<LockJudged> =>
        over.bundle === letter ? "covered" : over.bundle === own ? "free" : "locked";
      value(registerLocks(w.store, judge));
      for (const document of [own, held]) {
        await w.pass(DAY);
        const ground = { ground: "confidential" } as const;
        await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
      }
      const words = ["To the clerk: ", { of: own }, ", ", { of: held }, ". Yours."] as const;
      const done = await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words });
      assert.equal(value(done).removed, "now");
      assert.equal(filesOf(state, letter), 1);
    },
});
