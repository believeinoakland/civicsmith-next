// What a member may determine and what is refused; a determination in another's place; and a look at one again.
import assert from "node:assert/strict";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { questionOf } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { inquiriesOf, opened } from "@civicsmith/world/slice-inquiry";
import {
  type DeterminationAsked,
  determinationOf,
  determine,
  type NormAsked,
  reevaluate,
  supersede,
} from "../../contract.ts";
import {
  adopts,
  day,
  determined,
  entity,
  event,
  finding,
  looked,
  norm,
  placed,
  says,
  seenBy,
  stating,
} from "./support.ts";
import { determinationsOf, world } from "./world.ts";

/** A board that adopted a standard, an act of its, and a published finding, with what a breach of the standard states. */
async function begun(w: World) {
  const office = await entity(w, "office", "Port Ellery Board");
  const its = await norm(w, "LP 101");
  const withdraw = await adopts(w, its, office);
  const act = await event(w, day("2024-06-03"));
  const found = await finding(w);
  const edition = await found.publish();
  const asked = { from: "published", ...edition, finding: found.question } as const;
  const of = { event: act, office, findings: [asked] };
  const breach = await stating(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }] });
  return { office, its, withdraw, act, found, edition, of, breach };
}
const held = async (w: World, id: string, who: Who = "ann") =>
  value(determinationOf(determinationsOf(w), await w.as(who), id));
const codeOf = (answer: { readonly ok: boolean; readonly code?: string }) => (answer.ok ? "accepted" : answer.code);

export const Cases = casesObject({
  // canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
  // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
  "a determination keeps an outcome for each norm, its cause, and the questions it opens in its project": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, its, breach, found } = await begun(w);
    const other = await norm(w, "LP 202");
    const { norms } = await stating(w, { ...of, norms: [{ ...other, outcome: "unclear" }] });
    const noted = breach.norms.map((one) => ({
      ...one,
      rows: one.rows.map((row) => ({ ...row, note: says("Item 4.") })),
    }));
    const { determination } = await w.done("bo", determine, {
      project: TIPS,
      ...breach,
      findings: [...breach.findings, ...breach.findings],
      norms: [...noted, ...norms],
      cause: { says: says(" Nobody told the clerk. "), shownBy: [{ question: found.question }] },
    });
    const read = await held(w, determination);
    assert.equal(read.by, "bo");
    assert.equal(read.rests.length, 1);
    assert.deepEqual(
      read.norms.map((one) => [one.norm, one.outcome, one.binds.answer, one.questions.length, one.disagrees]),
      [
        [its.norm, "noncompliant", "binds", 0, true],
        [other.norm, "unclear", "benchmark", 1, false],
      ],
    );
    assert.equal(read.norms[0]?.rows[0]?.note?.words, "Item 4.");
    assert.equal(read.cause?.says.words, "Nobody told the clerk.");
    assert.deepEqual(read.cause?.shownBy, [{ question: found.question }]);
    const question = value(questionOf(inquiriesOf(w), await w.as("bo"), read.norms[1]?.questions[0]));
    assert.deepEqual([question.state, question.words], ["open", "Was there a quorum that day?"]);
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "what no case could state, or rests on nothing held, is refused by the first thing that is wrong": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, breach, found } = await begun(w);
    const [first] = breach.norms;
    assert.ok(first !== undefined);
    const [row] = first.rows;
    assert.ok(row !== undefined);
    const benchmark = await norm(w, "LP 202");
    const ended = await norm(w, "LP 99", ["2000-01-01", "2010-12-31"]);
    const person = await entity(w, "person", "Ada Quill");
    const undated = await event(w, null);
    const one = (given: Partial<NormAsked>) => ({ norms: [{ ...first, ...given }] });
    const cause = { says: says("Haste."), shownBy: [{ question: found.question }] };
    const unanswered = await opened(w, "Who chaired it?");
    type Given = Partial<Omit<DeterminationAsked, "project">>;
    const refused: readonly (readonly [string, Given])[] = [
      ["event_unknown", { act: { ...breach.act, event: "EVT-nothing" } }],
      ["entity_unknown", { act: { ...breach.act, office: "ENT-nothing" } }],
      ["not_an_office", { act: { ...breach.act, office: person } }],
      ["act_unshown", { act: { ...breach.act, shownBy: [] } }],
      ["content_unknown", { act: { ...breach.act, shownBy: [{ ...row.requires, address: "nothing" }] } }],
      ["findings_missing", { findings: [] }],
      ["finding_unknown", { findings: [{ ...of.findings[0], finding: unanswered } as never] }],
      ["norms_malformed", { norms: [] }],
      ["norms_malformed", { norms: [first, first] }],
      ["norm_unknown", one({ norm: "STD-nothing" })],
      ["portion_unknown", one({ portion: "3 (b)" })],
      ["norm_not_in_force", one({ norm: ended.norm, outcome: "compliant" })],
      ["norm_not_binding", one({ norm: benchmark.norm })],
      ["norm_binding_undetermined", { act: { ...breach.act, event: undated } }],
      ["calculation_unknown", one({ rows: [{ ...row, did: { calculation: "CALC-nothing" } }] })],
      ["text_malformed", one({ rows: [{ ...row, note: says("  ") }] })],
      ["rows_missing", one({ rows: [] })],
      ["rows_missing", one({ rows: [{ ...row, did: null }] })],
      ["questions_missing", one({ outcome: "unclear" })],
      ["question_not_open", one({ outcome: "unclear", questions: [{ question: found.question }] })],
      ["arguments_malformed", one({ questions: [{ question: unanswered }] })],
      ["cause_unshown", { cause: { ...cause, shownBy: [] } }],
      ["question_unknown", { cause: { ...cause, shownBy: [{ question: unanswered }] } }],
      ["cause_of_no_breach", { cause, ...one({ outcome: "compliant" }) }],
      ["comparison_unknown", { comparison: "nothing" }],
      ["too_many", one({ rows: Array.from({ length: 201 }, () => row) })],
    ];
    const got: string[] = [];
    for (const [, given] of refused)
      got.push(await w.refused("ann", determine, { project: TIPS, ...breach, ...given }));
    assert.deepEqual(
      got,
      refused.map(([code]) => code),
    );
    assert.equal(await w.refused("dee", determine, { project: TIPS, ...breach }), "not_a_participant");
    assert.equal(await w.refused("bo", determine, { project: MINE, ...breach }), "project_absent");
    // An act with no date binds nobody, and what is unclear may be said of it all the same.
    const unclear = one({ outcome: "unclear", questions: [{ question: unanswered }] });
    const made = await w.ask("ann", determine, {
      project: TIPS,
      ...breach,
      ...unclear,
      act: { ...breach.act, event: undated },
    });
    assert.equal(codeOf(made), "accepted");
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "a determination refused opens none of the questions it asks": async (state, env) => {
    const w = world(state, env);
    const { breach } = await begun(w);
    const [first] = breach.norms;
    assert.ok(first !== undefined);
    const ask = { ask: says("What did the harbour master know of it?"), acknowledged: [] };
    const norms = [{ ...first, outcome: "unclear", questions: [ask] } as const];
    const cause = { says: says("Haste."), shownBy: [] };
    assert.equal(await w.refused("ann", determine, { project: TIPS, ...breach, norms, cause }), "cause_unshown");
    const kept = () => w.keeps(RECORD_PACKAGE as never, "harbour master").length;
    assert.equal(kept(), 0);
    await w.done("ann", determine, { project: TIPS, ...breach, norms });
    assert.notEqual(kept(), 0);
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "one takes another's place for the same act, once, and the earlier stays readable": async (state, env) => {
    const w = world(state, env);
    const { of, its, breach, office } = await begun(w);
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }] });
    const elsewhere = { ...breach, act: { ...breach.act, event: await event(w, day("2024-07-01")) } };
    const why = says("The minutes were corrected.");
    assert.equal(await w.refused("ann", supersede, { determination: id, by: elsewhere, reason: why }), "act_differs");
    const again = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }], inPlaceOf: id });
    const third = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }], inPlaceOf: again });
    const late = await w.ask("bo", supersede, { determination: id, by: breach, reason: why });
    assert.deepEqual(late.ok ? [] : [late.code, late.items], ["determination_superseded", [third]]);
    const [first, second] = [await held(w, id), await held(w, again)];
    assert.deepEqual(first.standing, { is: "superseded", by: again });
    assert.deepEqual([second.supersedes?.determination, second.supersedes?.why.words], [id, "Anew."]);
    assert.deepEqual([first.norms[0]?.determined, first.act.office], ["noncompliant", office]);
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:343836 — A write over a stale base is never silently applied
  "a look settles what was put back and what stirred, and is refused over what the member has not read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, its, act, withdraw, office } = await begun(w);
    // A thing that bo may not see stands beneath it, and stays when he looks.
    const { document } = await bring(w, "The chair wrote to the tenant before any vote.");
    const did = { piece: await passage(w, document) };
    await limit(w, document, [DUES]);
    const requires = await passage(w, its.document);
    const rows = [{ requires, did, reading: "diverges", note: null }] as const;
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant", rows }] });
    const { seen } = await seenBy(w, id);
    await withdraw();
    const reason = says("It is as we found it.");
    const stale = { determination: id, seen, findings: null, reason };
    assert.equal(await w.refused("ann", reevaluate, stale), "determination_moved");
    assert.equal(codeOf(await looked(w, id)), "norm_not_binding");
    await adopts(w, its, office);
    await placed(w, act, day("2024-06-04"));
    const before = await seenBy(w, id, "bo");
    assert.deepEqual([before.standing.is, before.stirred.includes("flagged")], ["undetermined", true]);
    await w.pass(SECOND);
    const other = await finding(w, "Was the tenant told?");
    const anew = { from: "published", ...(await other.publish()), finding: other.question } as const;
    const answer = await looked(w, id, [...of.findings, anew], "bo");
    assert.ok(answer.ok, JSON.stringify(answer));
    const { standing, stirred, lookedAgain, norms } = answer.value.determination;
    assert.deepEqual([standing, stirred, norms[0]?.outcome], [{ is: "live" }, [], "noncompliant"]);
    assert.deepEqual(
      lookedAgain.map((look) => [look.by, look.why.words]),
      [["bo", "It is as we found it."]],
    );
    const { norms: all, rests } = await held(w, id);
    assert.deepEqual([all[0]?.rows.length, rests.length], [1, 2]);
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  "a look keeps a finding whose case has a newer edition, and none that was withdrawn, but for another": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, its, edition, found } = await begun(w);
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
    await found.publish({ of: edition.case });
    // One newly named must be at the newest; the one kept need not.
    assert.equal(codeOf(await looked(w, id)), "accepted");
    assert.equal(codeOf(await looked(w, id, of.findings)), "accepted");
    assert.deepEqual((await seenBy(w, id)).stirred, []);
    const other = await finding(w, "Was the tenant told?");
    const anew = { from: "published", ...(await other.publish()), finding: other.question } as const;
    const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
    await entered(w, edition, withdrawal, null);
    assert.equal((await held(w, id)).standing.is, "undetermined");
    assert.equal(codeOf(await looked(w, id)), "edition_not_standing");
    assert.equal(codeOf(await looked(w, id, [])), "findings_missing");
    const answer = await looked(w, id, [anew]);
    assert.ok(answer.ok, JSON.stringify(answer));
    assert.equal(answer.value.determination.standing.is, "live");
    assert.deepEqual(
      answer.value.determination.rests.map((one) => (one.from === "published" ? one.finding : one.from)),
      [other.question],
    );
  },
});
