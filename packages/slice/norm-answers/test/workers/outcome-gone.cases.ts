// How an outcome that was stated somewhere came to be undetermined by a paper that was removed for good, which doesn't come
// back by itself as one that is limited or can't be read may.
import assert from "node:assert/strict";
import { holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { agreeHanded, outcomeFell, sayHanded } from "../../contract.ts";
import { BYLAW, begun, certified, expunge, type Lays, laid, laying, type Of, questionOf, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
/** The bylaw under a citation to which a provision of its own adds the section. */
const RULE = { text: BYLAW, citation: "P.E.B.L. §" };
/** What `certified` gives, by a paper that nobody published, and so may be limited: the clerk's office handed it over, as
 *  one member says and another agrees once it is laid. */
async function handedOver(w: World) {
  const words = "10 March 2026.\n\nI certify:\n\nNo vote was taken.\n\nNo emergency order was made.";
  const { document } = await bring(w, words);
  const its = async (para: number) => {
    const lays = await laying(w, document, "clerks_certificate", para, [1]);
    return { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, 0) } } as never as Lays;
  };
  return { document: document as string, noVote: await its(2), noOrder: await its(3) };
}
async function agreed(w: World, of: Of, document: string) {
  await w.done("ann", sayHanded, { ...of, document, from: "the Town Clerk's office", on: "2026-03-11" });
  const answer = questionOf(await read(w, of), "approved_first");
  const word = String(answer?.laid.find(({ is }) => is === "stands")?.handed?.said?.act);
  await w.done("bo", agreeHanded, { ...of, document, word });
}
/** The signing of a contract over the limit, which nobody voted on, as the clerk certifies; of the whole bylaw or of a
 *  provision of it. */
async function broken(w: World, portion: string | null = null, isHanded = false) {
  const rule = portion === null ? undefined : RULE;
  const { of: whole, contract: paper, text } = await begun(w, undefined, undefined, null, rule);
  const provision = { norm: whole.norm, path: "21", passage: { document: text, extent: paragraph(0) }, requires: [] };
  const fact = portion === null ? null : (await w.done("ann", holdPortion, provision)).id;
  const of = { ...whole, portion } as Of;
  await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
  await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
  const { document: certificate, noVote, noOrder } = await (isHanded ? handedOver(w) : certified(w));
  await laid(w, of, "approved_first", noVote);
  await laid(w, of, "named_in_order", noOrder);
  if (isHanded) await agreed(w, of, certificate);
  const { reads, shows } = await read(w, of);
  assert.equal(reads, "not_followed");
  const part = "by" in shows ? shows.part : null;
  const fell = () => outcomeFell(answersOf(w), of as never, { outcome: "not_followed", part }, null);
  await w.pass(SECOND);
  return { of, certificate, text, fact, fell };
}
/** Whether a breach reads undetermined, or nothing is stated of it, and since when. */
const until = async (w: World, of: Of) => {
  const { reads, had } = await read(w, of);
  return [reads, had[0]?.until];
};

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:tnxf4b — The removal of cited material is never silent
  "a breach that fell as a paper was limited elsewhere is told as fallen by its removal once that paper went for good":
    async (state, env) => {
      const w = world(state, env);
      const { of, certificate, fell } = await broken(w, null, true);
      assert.equal(fell(), null);
      await limit(w, certificate, [DUES]);
      await w.pass(DAY + SECOND);
      const [reads, since] = await until(w, of);
      assert.equal(reads, "undetermined");
      assert.deepEqual(fell(), { since, by: "paper" });
      await expunge(w, certificate);
      await w.pass(DAY + SECOND);
      assert.deepEqual(await until(w, of), ["undetermined", since]);
      assert.deepEqual(fell(), { since, by: "gone" });
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:tnxf4b — The removal of cited material is never silent
  "so is one whose rule lost its words for good": async (state, env) => {
    const w = world(state, env);
    const { of, text, fell } = await broken(w);
    await expunge(w, text);
    await w.pass(DAY + SECOND);
    const [reads, since] = await until(w, of);
    assert.equal(reads, null);
    assert.deepEqual(fell(), { since, by: "gone" });
  },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "and one by a provision that a member withdrew lost its list by that, and waits for no paper": async (state, env) => {
    const w = world(state, env);
    const { fact, fell } = await broken(w, "21");
    assert.equal(fell(), null);
    await w.done("ann", withdrawFact, { fact: fact as string, reason: "That is the passage of the next section." });
    await w.pass(DAY + SECOND);
    assert.equal(fell()?.by, "list");
  },
});
