// What a member is told where another team's work, or what somebody said of a side, moved under a question.
import assert from "node:assert/strict";
import { MINUTE } from "@civicsmith/clock";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { readCandidate } from "@civicsmith/slice-contradiction";
import { flagCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import {
  acceptImported,
  clearFlag,
  flagImported,
  importedEdition,
  importedFindings,
  importedGaps,
  withdrawAcceptance,
} from "@civicsmith/slice-import";
import { bringings, importFromAddress, readDocketNow } from "@civicsmith/slice-import-arrivals";
import { casesObject } from "@civicsmith/workers-test/cases";
import { caseOf, LEASED, Publisher, pack } from "@civicsmith/world-imported";
import { reevaluations } from "../../contract.ts";
import { asked, concluded, fed, items, looksAgain, one, onQuestion, rest, told } from "./support.ts";
import { MINE, TIPS, type World, world } from "./world.ts";

const PAGE = { after: null, limit: 200 };
/** Another team's case, brought in and accepted whole. */
async function accepted(w: World) {
  const theirs = await Publisher.at(w as never);
  theirs.publish(await pack(caseOf(), theirs.key));
  const how = { edition: null, into: "beside", again: false } as const;
  await w.done("ann", importFromAddress, { address: theirs.casePage(), ...how });
  // A host is asked no faster than its pace.
  await w.pass(20 * MINUTE);
  const [brought] = (await w.done("ann", bringings, PAGE)).items;
  assert.ok(brought?.state === "done");
  const at = brought.edition;
  const { seen } = await w.done("ann", importedEdition, at);
  const { items: gaps } = await w.done("ann", importedGaps, { at, finding: null, ...PAGE });
  await w.done("ann", acceptImported, {
    at,
    seen,
    findings: "all",
    gaps: gaps.map(({ gap }) => ({ gaps: [gap], says: "We can do without." })),
    checked: "We read the minutes.",
    credit: "team",
    reason: "It holds.",
  } as never);
  const { items } = await w.done("ann", importedFindings, { at, ...PAGE });
  const ref = items.find(({ ref: { finding } }) => String(finding) === LEASED)?.ref ?? assert.fail("no such finding");
  return { theirs, at, ref };
}

export const Cases = casesObject({
  // canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  "what becomes of another team's case is told to what rests on it, and a flag on it while it is open": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { theirs, at, ref } = await accepted(w);
    const question = await asked(w, "Was the lease lawful?");
    await rest(w, question, { target: ref as unknown as JsonValue });
    await concluded(w, question, "The lease was put to a vote");
    assert.deepEqual((await told(w, question)).codes, []);
    const { flag } = await w.done("ann", flagImported, { at, finding: null, issue: "The minutes were amended." });
    const { codes, causes } = await told(w, question, "bo");
    assert.deepEqual(codes, ["flagged"]);
    // In the live basis, and in the version concluded on.
    assert.equal(one(causes, "flagged").through.length, 2);
    // The consumer may read no flag, and tells of one all the same.
    await w.settle();
    assert.deepEqual(
      (await items(w, "ann")).map(({ says }) => says),
      ["flagged"],
    );
    assert.equal(fed(w).changes.at(-1)?.did, "finding_moved");
    await w.done("ann", clearFlag, { flag, reason: "It was another meeting." });
    assert.deepEqual((await told(w, question)).codes, []);

    // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
    const placed = async (body: object) => {
      await theirs.place(body);
      await w.pass(20 * MINUTE);
      await w.done("ann", readDocketNow, { imported: at.imported });
      await w.settle();
      return (await told(w, question)).codes;
    };
    const newer = { kind: "new_edition", newer: 2, whatChanged: ["We corrected the date."] };
    assert.deepEqual(await placed(newer), ["later_edition"]);
    await looksAgain(w, question, "The date doesn't matter here.");
    assert.deepEqual(await placed({ kind: "withdrawal", reason: "We misread the minutes." }), ["edition_withdrawn"]);
    await looksAgain(w, question, "Our own reading stands.");

    await w.done("ann", withdrawAcceptance, { at, findings: "all", reason: "We were wrong to." } as never);
    assert.deepEqual((await told(w, question)).codes, ["acceptance_ended"]);
  },

  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  "a side found wrong is told to what rests on it, with who found it so and why": async (state, env) => {
    const w = await world(state, env);
    const claim = async (words: string, says: string, project: string | null = null) => {
      const question = await asked(w, words, "ann", project);
      const document = await w.read(`${says}.\n`);
      await rest(w, question, { document, place: null }, { letter: "D" });
      await concluded(w, question, says);
      return question;
    };
    const wrong = await claim("When was the vote?", "The vote was in May");
    const other = await claim("When did it meet?", "The vote was in June", MINE);
    const above = await asked(w, "Was it on time?");
    await rest(w, above, onQuestion(wrong));
    const side = (question: string) => ({ claim: { question, version: "first" } });
    const reason = "They cannot both be so.";
    const { candidate } = await w.done("ann", flagCandidate, { a: side(wrong), b: side(other), reason });
    const { a } = (await w.done("ann", readCandidate, { candidate })) as never as {
      readonly a: { readonly side: JsonValue };
    };
    const which = JSON.stringify(a.side).includes(wrong) ? "a" : "b";
    await w.done("ann", sayOneIsWrong, { candidate, wrong: which, reason: "The minutes say June." });
    const cause = one((await told(w, above)).causes, "found_wrong");
    assert.ok(cause.why === "found_wrong");
    assert.deepEqual([cause.candidate, cause.by, cause.reason], [candidate, "ann", "The minutes say June."]);
    // Bo doesn't see the other side, and takes part in no project that rests on this one.
    assert.deepEqual((await told(w, above, "bo")).causes, []);
    await w.draw(TIPS, wrong);
    await w.settle();
    const unseen = one((await told(w, above, "bo")).causes, "found_wrong_unseen");
    assert.ok(unseen.why === "found_wrong_unseen");
    assert.equal(unseen.project, TIPS);
    assert.ok(!JSON.stringify(unseen).includes(candidate));
    assert.deepEqual((await told(w, above, "helper")).causes, []);

    // Ann, who sees both sides, closes hers. What bo is told stands, in his queue and in the list too, until he looks.
    await concluded(w, above, "It was on time");
    await w.draw(TIPS, above);
    await w.settle();
    await looksAgain(w, above, "The date doesn't matter here.");
    await w.settle();
    const toldBo = async () => [
      (await told(w, above, "bo")).codes,
      (await items(w, "bo")).filter(({ question }) => question === above).map(({ says }) => says),
      (await w.done("bo", reevaluations, { project: null, ...PAGE })).items.some(({ question }) => question === above),
    ];
    assert.deepEqual(await toldBo(), [["found_wrong_unseen"], ["found_wrong_unseen"], true]);
    await looksAgain(w, above, "I can't tell from here.", "bo");
    await w.settle();
    assert.deepEqual(await toldBo(), [[], [], false]);
  },
});
