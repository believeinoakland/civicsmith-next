// What a letter says to its writer of an act once every paper by which they knew it was removed for good: the same whether or
// not a paper that they can't see attests it still. And what was laid before a rule's questions bears a sentence out.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { lay } from "@civicsmith/slice-norm-answers";
import { askForDate, attest, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged, ruleOf } from "@civicsmith/world-determinations/cases";
import { blanksGiven, checked, sightOn } from "../../contract.ts";
import { factsOf, opened, world } from "./world.ts";

const ON = "2024-07-03";
const day = { value: ON, precision: "day", zone: "America/Halifax" };

/** A letter on a determination of a contract's signing, which its one paper alone attests, and which is laid before the
 *  rule's questions. */
async function written(
  w: World,
  one: Awaited<ReturnType<typeof oneOfEach>>,
  rule: Awaited<ReturnType<typeof ruleOf>>,
  as: string,
) {
  const says = [`${as} on ${ON}.`, "The total price is £72,000.", "The Supplier is a private company."];
  const { document } = await bring(w, says.join("\n\n"));
  const by = { document, extent: paragraph(0) };
  const { id: event } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage: by, directness: "direct", where: null, concerns: [] },
    within: null,
    date: { passage: by, kind: "meeting", value: day, method: "read" },
  } as never);
  const of = { project: one.project, event, office: one.office, norm: rule.norm, portion: null, drafted: null };
  for (const [question, para] of [["over_limit", 1] as const, ["with_public_body", 2] as const]) {
    const laid = { document, as: "signed_contract", marks: [await passage(w, document, 0)], dated: null };
    const lays = { lays: "passage", of: laid, shows: await passage(w, document, para), day: null, votes: null };
    await w.done("ann", lay, { ...of, question, lays } as never);
  }
  const { document: minutes } = await bring(w, `${as}, as the minutes have it.`);
  const determination = await judged(
    w,
    {
      ...{ project: one.project, event: event as string, office: one.office, rule },
      shownBy: [await passage(w, minutes, 0)],
      findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
    },
    "noncompliant",
  );
  const rests = [{ on: { determination }, as: "rests_on" }] as never;
  const action = await opened(w, one.office, { tier: "file_freely", rests });
  const told = async (words: string, who: Who = "bo") => {
    const eyes = sightOn(factsOf(w), await w.as(who), action) ?? assert.fail("the action is seen");
    const cites = [{ on: { determination }, thing: determination }];
    const [read] = await checked(eyes, [{ words, as: "fact", cites }] as never, "en");
    const act = blanksGiven(eyes, new Map(), () => "undetermined").find(({ name }) => name === "act_day");
    return {
      ...{ faults: read?.faults, lacks: read?.lacks, smallCount: read?.smallCount, whole: read?.whole },
      day: act?.value ?? (act !== undefined && "why" in act ? act.why : null),
    };
  };
  return { event: event as string, document, told };
}
/** Has a paper that bo doesn't see attest it too. */
async function hiddenIn(w: World, event: string): Promise<void> {
  const { document } = await bring(w, `Our other project has it on ${ON}.`, { limitedTo: [DUES] });
  const its = { document, extent: paragraph(0) };
  const read = { passage: its, kind: "meeting", value: day, method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event, attestation: { datedFact, passage: its } } as never);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a sentence that cites an act whose papers are gone is checked alike, whoever holds another paper of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const rule = await ruleOf(w, "contracts", one.office, { datedIn: null });
    const [held, bare] = [await written(w, one, rule, "Signed"), await written(w, one, rule, "The clerk signed")];
    await hiddenIn(w, held.event);
    const words = ["Two people signed it.", "The office answered nobody.", `It was done on ${ON}.`];
    await w.pass(SECOND);
    for (const { document } of [held, bare]) {
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." } as never);
    }
    await w.settle();
    for (const said of words) {
      const told = await held.told(said);
      assert.deepEqual(told, await bare.told(said), said);
      // Of a sentence with a small number it is asked what stands beneath too, which isn't what this is about.
      if (said !== words[0]) assert.equal(told.whole, true, said);
      assert.equal(told.day, "not_recorded");
    }
  },

  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "the sum in a passage that was laid bears out a sentence, and another sum isn't borne out": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const rule = await ruleOf(w, "contracts", one.office, { datedIn: null });
    const { told } = await written(w, one, rule, "Signed");
    assert.deepEqual((await told("The contract is for £72,000.")).faults, []);
    const { faults, lacks } = await told("The contract was for £61,000.");
    assert.equal(faults?.length, 1);
    assert.match(lacks ?? "", /61,000/u);
  },
});
