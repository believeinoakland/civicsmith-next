// What is told of a published finding once a conflict was found that its edition doesn't disclose: to whoever sees both
// sides, and to whoever sees its own side alone.
import assert from "node:assert/strict";
import { MINUTE } from "@civicsmith/clock";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { purge } from "@civicsmith/kernel-store";
import { readCandidate } from "@civicsmith/slice-contradiction";
import { flagCandidate, reopenCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import { type ListingAsked, placeEntry, prepareEntry } from "@civicsmith/slice-docket-signing";
import { publishedEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish, published } from "@civicsmith/world-docket/cases";
import { sign } from "@civicsmith/world-published/publishers";
import { expungeFromReevaluations } from "../../contract.ts";
import { causeId } from "../../src/causes.ts";
import { thingOfConflict } from "../../src/conflicts.ts";
import { State } from "../../src/state.ts";
import { unseenMove } from "../../src/unseen.ts";
import { must } from "../../src/values.ts";
import { bytesOf, type CallerName, value } from "./callers.ts";
import {
  asked,
  concluded,
  concludedAnew,
  fed,
  holding,
  items,
  looksAgain,
  one,
  onQuestion,
  rest,
  told,
} from "./support.ts";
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
      // Nor is its id made of when it began, which could then be found by trying.
      const thing = thingOfConflict(candidate, { case: of, edition });
      assert.notEqual(unseen.cause, causeId(question, "conflict_found_unseen", thing, seen.since ?? ""));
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
    // The project that published it doesn't draw on the finding, and is told all the same.
    const { finding, case: of, edition } = await published(w as never);
    const { question } = finding;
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
    await w.settle();
    const queued = async () => (await items(w, "bo")).find(({ kind }) => kind === "published_moved")?.causes ?? 0;
    const [before, changes] = [await queued(), fed(w).changes.length];
    w.clock.advance(MINUTE);
    await placed(w, { place: "take_back", case: of, entry, reason: "It named the wrong finding." });
    await w.settle();
    assert.deepEqual(await beside(w, question, "ann"), ["conflict_found"]);
    const { project } = one((await told(w, question, "bo")).causes, "conflict_found_unseen");
    assert.equal(project, TIPS);
    assert.deepEqual([await queued(), fed(w).changes.length], [before + 1, changes + 1]);
  },

  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a conflict that was closed stays closed when a later edition doesn't disclose it either": async (state, env) => {
    const w = await world(state, env);
    const { finding, case: of } = await published(w as never);
    const { question } = finding;
    w.clock.advance(MINUTE);
    await inConflict(w, question);
    await w.settle();
    const later = async () => {
      w.clock.advance(MINUTE);
      const { edition } = await publish(w as never, { project: TIPS, findings: [finding] }, of as never);
      await w.settle();
      return edition;
    };
    const first = one((await told(w, question)).causes, "conflict_found");
    // Of the later edition it is the same cause, since the same instant.
    const second = await later();
    const its = one((await told(w, question)).causes, "conflict_found");
    assert.deepEqual([its.cause, its.since, its.edition.edition], [first.cause, first.since, second]);
    await looksAgain(w, question, "The next edition will say so.");
    await looksAgain(w, question, "I can't tell from here.", "bo");
    await later();
    const stayClosed = async () => {
      for (const who of ["ann", "bo"] as const) assert.deepEqual(await beside(w, question, who), [], who);
    };
    await stayClosed();
    // Nor is it told anew where it was closed as told from the later publishing, the edition before being unreadable
    // then: the rows are made what that would have kept.
    const { publishedAt } = must(
      publishedEdition(w.gives.publication, { case: of, edition: second }),
      "the second edition",
    );
    const [table] = holding(state, its.cause).filter((name) => name.endsWith("__closed"));
    for (const code of ["conflict_found", "conflict_found_unseen"] as const) {
      const thing = thingOfConflict(its.candidate, its.edition);
      const told = { thing, since: publishedAt };
      const move = code === "conflict_found" ? publishedAt : unseenMove(State.of(w.reevaluating), question, told);
      const cause = causeId(question, code, thing, move);
      const set = `UPDATE "${table}" SET cause = ? WHERE question = ? AND code = ? RETURNING cause`;
      assert.equal([...state.storage.sql.exec(set, cause, question, code)].length, 1);
    }
    await stayClosed();
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a note on a conflict goes by the id of its other side, once that is purged": async (state, env) => {
    const w = await world(state, env);
    const { finding } = await published(w as never);
    const above = await asked(w, "Was it on time?");
    // A question is read at the version it was concluded on, whose claim is the side.
    await concludedAnew(w, finding.question, "first");
    await rest(w, above, onQuestion(finding.question));
    const { candidate, other } = await inConflict(w, finding.question);
    await looksAgain(w, finding.question, "The clerk Marlow told me so.");
    const { a } = (await w.done("ann", readCandidate, { candidate })) as never as {
      readonly a: { readonly side: JsonValue };
    };
    const wrong = JSON.stringify(a.side).includes(finding.question) ? "a" : "b";
    await w.done("ann", sayOneIsWrong, { candidate, wrong, reason: "The minutes say otherwise." });
    assert.deepEqual((await told(w, above)).codes, ["found_wrong"]);
    await looksAgain(w, above, "The clerk Marlow told me this too.");
    for (const words of ["told me so", "told me this too"]) assert.equal(holding(state, words).length, 1);
    value(await purge(w.store, w.named, { form: "bundle", bundle: other as never }));
    const purged = { what: { purged: other }, ground: { ground: "unlawful_to_hold" }, reason: "It names a source." };
    await w.done("ann", expungeFromReevaluations, purged as never);
    assert.deepEqual(holding(state, "Marlow"), []);
  },
});
