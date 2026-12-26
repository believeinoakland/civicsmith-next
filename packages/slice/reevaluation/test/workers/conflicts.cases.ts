// What is told of a published finding once a conflict was found that its edition doesn't disclose: to whoever sees both
// sides, and to whoever sees its own side alone.
import assert from "node:assert/strict";
import { MINUTE } from "@civicsmith/clock";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { readCandidate } from "@civicsmith/slice-contradiction";
import { flagCandidate, reopenCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import { type ListingAsked, placeEntry, prepareEntry } from "@civicsmith/slice-docket-signing";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish, published } from "@civicsmith/world-docket/cases";
import { sign } from "@civicsmith/world-published/publishers";
import { bytesOf, type CallerName } from "./callers.ts";
import { asked, concluded, items, looksAgain, one, rest, told } from "./support.ts";
import { MINE, TIPS, type World, world } from "./world.ts";

/** Has ann put a published finding in conflict with what a question of her hidden project says, which bo may not see. */
async function inConflict(w: World, finding: string) {
  const other = await asked(w, "What do the minutes say?", "ann", MINE);
  await rest(w, other, { document: await w.read("A vote was held in May.\n"), place: null }, { letter: "D" });
  await concluded(w, other, "A vote was held in May");
  const side = (question: string) => ({ claim: { question, version: "first" } });
  const reason = "They cannot both be so.";
  const { candidate } = await w.done("ann", flagCandidate, { a: side(finding), b: side(other), reason });
  return { candidate, other };
}
/** What a caller is told of the finding, but for its strength, which the edition of these cases always froze higher. */
const beside = async (w: World, question: string, who: CallerName) => {
  const { codes } = await told(w, question, who);
  return codes.filter((code) => code !== "weakened");
};
/** Places an entry on the docket as the owner signs it. */
async function placed(w: World, entry: ListingAsked) {
  const { text, statement } = await w.done("bo", prepareEntry, entry);
  const signature = await sign(w.keyOf("bo"), NS_DOCKET, bytesOf(statement));
  return w.done("bo", placeEntry, { asked: entry, text, signature });
}

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a conflict found since the publishing is told by both its sides or by one, until it ends, and anew once it stands again":
    async (state, env) => {
      const w = await world(state, env);
      const { finding, case: of, edition } = await published(w as never);
      const { question } = finding;
      await w.draw(TIPS, question);
      await w.settle();
      w.clock.advance(MINUTE);
      const { candidate, other } = await inConflict(w, question);
      await w.settle();
      const all = async () => [await beside(w, question, "ann"), await beside(w, question, "bo")];
      const seen = one((await told(w, question)).causes, "conflict_found");
      assert.deepEqual([seen.edition, seen.candidate, seen.target], [{ case: of, edition }, candidate, null]);
      const unseen = one((await told(w, question, "bo")).causes, "conflict_found_unseen");
      assert.deepEqual([unseen.edition, unseen.project, unseen.since], [{ case: of, edition }, TIPS, null]);
      assert.ok(!JSON.stringify(unseen).includes(candidate));
      // Neither the assistant in bo's run, nor who takes part in no project that rests on it, is told that there is one.
      for (const who of ["helper", "cy"] as const) assert.deepEqual(await beside(w, question, who), [], who);
      const queue = async () => (await items(w, "bo")).filter(({ kind }) => kind === "published_moved");
      assert.equal((await queue())[0]?.causes, 3);

      // Ann closes hers, and what bo is told stands until he looks.
      await looksAgain(w, question, "The next edition will say so.");
      await w.settle();
      assert.deepEqual(await all(), [[], ["conflict_found_unseen"]]);
      assert.equal((await queue())[0]?.causes, 1);
      await looksAgain(w, question, "I can't tell from here.", "bo");
      await w.settle();
      assert.deepEqual([await all(), await queue()], [[[], []], []]);

      const { a } = (await w.done("ann", readCandidate, { candidate })) as never as {
        readonly a: { readonly side: JsonValue };
      };
      const wrong = JSON.stringify(a.side).includes(other) ? "a" : "b";
      w.clock.advance(MINUTE);
      await w.done("ann", sayOneIsWrong, { candidate, wrong, reason: "Those were another board's." });
      await w.settle();
      assert.deepEqual(await all(), [[], []]);
      w.clock.advance(MINUTE);
      await w.done("ann", reopenCandidate, { candidate, reason: "They were this board's." });
      await w.settle();
      assert.deepEqual(await all(), [["conflict_found"], ["conflict_found_unseen"]]);
      const again = one((await told(w, question)).causes, "conflict_found");
      assert.notEqual(again.cause, seen.cause);
      assert.equal((await queue())[0]?.causes, 1);
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "a conflict that an entry of the docket discloses is told to nobody, while that entry stands": async (state, env) => {
    const w = await world(state, env);
    const { finding, case: of, edition } = await published(w as never);
    const { question } = finding;
    await w.draw(TIPS, question);
    await inConflict(w, question);
    await w.settle();
    assert.deepEqual(await beside(w, question, "ann"), ["conflict_found"]);
    const { entry } = await placed(w, {
      place: "disclosure",
      case: of,
      edition,
      says: "Another record says otherwise.",
      drafted: null,
      document: null,
      answers: { finding: question, candidate: null },
    });
    for (const who of ["ann", "bo"] as const) assert.deepEqual(await beside(w, question, who), [], who);
    await placed(w, { place: "take_back", case: of, entry, reason: "It named the wrong finding." });
    assert.deepEqual(await beside(w, question, "ann"), ["conflict_found"]);
    assert.deepEqual(await beside(w, question, "bo"), ["conflict_found_unseen"]);
  },

  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "of an edition whose version of the finding is held no more, it is said that it couldn't be read, and no conflict is told":
    async (state, env) => {
      const w = await world(state, env);
      const finding = await w.claimed("lease", "The lease was approved without a vote", "The Board approved it.\n");
      const { question } = finding;
      const edition = await publish(w as never, { project: TIPS, findings: [{ ...finding, version: "second" }] });
      await inConflict(w, question);
      await w.settle();
      const { causes, unread } = await told(w, question);
      assert.deepEqual([causes, unread], [[], [{ edition }]]);
    },
});
