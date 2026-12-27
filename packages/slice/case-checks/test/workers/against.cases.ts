// A finding against an office, as the member who concluded it answered; and what a sentence's search would tell of a text
// that isn't known to be free.

import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { type OfficeFinder, registerOfficeFinder } from "@civicsmith/slice-citing";
import { carryLook, type LookGiven } from "@civicsmith/slice-looks";
import { conclude, expungeStanceWords, readStance } from "@civicsmith/slice-project-stances";
import { drawCaseId } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdPortion } from "@civicsmith/substrate-norms";
import { OBLIGATIONS_PACKAGE } from "@civicsmith/substrate-obligations";
import { correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { citingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { joiningOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import { namedWithoutBasis } from "../../src/persons.ts";
import type { State } from "../../src/state.ts";
import {
  CODE,
  calculated,
  column,
  composed,
  drafted,
  finding,
  judged,
  kept,
  normIn,
  pause,
  sheet,
  standard,
  wants,
  worded,
} from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board let the pier go unseen.\n\nNobody inspected it.";
type Notice = CaseNotice["notice"];

/** Gives a project's answer on a finding anew, and answers its stance. */
async function answered(w: World, question: string, againstOffice: object) {
  const { stance } = await w.done("ann", readStance, { project: TIPS, question, after: null, limit: 1 });
  const said = { falsifier: { none: true }, falsifierDrafted: null, comment: null, limited: false, seen: null };
  const made = await w.done("ann", conclude, {
    ...{ project: TIPS, question, version: "first", ...said, againstOffice, was: stance.act },
  } as never);
  await w.settle();
  await pause();
  await w.pass(SECOND);
  return made.stance;
}
const office = async (w: World, label: string) =>
  (await w.done("ann", createEntity, { kind: "office", label, aliases: [] })).entity;
/** A finding on what an office did and a standard's portion, and its case. */
async function findingOn(w: World) {
  const port = await office(w, "Port Office");
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  // A policy that has ended bound the office that issued it; whether it binds any other is not recorded.
  const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
  const day = (on: string) => ({
    ...{ stated: true, date: { value: on, precision: "day", zone: "America/Halifax" } },
    cites: { document: code, extent: paragraph(0) },
  });
  const period = { start: day("2020-01-01"), end: day("2021-01-01") };
  const norm = await normIn(w, code, { kind: "policy", issuer: { entity: port }, period });
  const passage = { document: code, extent: paragraph(1) };
  await w.done("ann", holdPortion, { norm, path: "1.01.2", passage, requires: [] } as never);
  const rule = { target: { kind: "standard", norm, portion: "1.01.2" } } as never;
  const question = await finding(w, [{ document, place: paragraph(1) }, rule]);
  const { basis } = await w.done("ann", readQuestion, { question });
  const [did = "", duty = ""] = basis.legs.map(({ leg }) => leg as string);
  const draft = await drafted(w, [question], [document, code]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const made = async () => {
    await pause();
    return composed(w, draft, { as }, "ann", worded(question));
  };
  return { port, question, did, duty, made, code };
}

export const Cases = casesObject({
  // canon:nh6ewp — The published form of an obligation-against-act finding
  // canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a finding against an office states both sides from the legs named and the member's words, tells what no leg shows, and is held back once an answer is gone":
    async (state, env) => {
      const w = world(state, env);
      const { port, question, did, duty, made, code } = await findingOn(w);
      const against = async () => (await made()).evidence.facts.chain?.[0]?.againstOffice;
      const told = async (of: C.CaseComposed) =>
        (await judged(w, of)).notices.flatMap((one) =>
          (["cause_not_established", "effect_left_out"] as Notice[]).includes(one.notice) ? [one] : [],
        );
      assert.equal(await against(), null, "the member said no");

      const yes = { against: true, office: port, duty: [duty], applied: true, did: [did], action: "Inspect the pier." };
      await answered(w, question, {
        ...yes,
        cause: { says: "Nobody was sent.", legs: [] },
        effect: { says: "It rotted.", legs: [did] },
      });
      const first = await made();
      const rule = "Port Ellery Municipal Code 1.01, 1.01.2: Every pier is inspected each year.";
      const form = {
        office: "Port Office",
        criteria: { says: rule, legs: [1] },
        condition: { says: "Nobody inspected it.", legs: [0] },
        cause: "not_established",
        effect: { says: "It rotted.", legs: [0] },
        recommendation: "Inspect the pier.",
      };
      assert.deepEqual(first.evidence.facts.chain?.[0]?.againstOffice, form);
      assert.deepEqual(await told(first), [{ notice: "cause_not_established", finding: question }]);
      const { concerns, faults } = await judged(w, first);
      assert.deepEqual(
        concerns.map(({ entity }) => entity),
        [port],
      );
      const measured = (of: C.CaseComposed) =>
        of.evidence.facts.chain?.[0]?.legs
          .flatMap((leg) => ("standard" in leg ? [leg.standard.binding] : []))
          .map(({ body, answer, because }) => [body, answer, because.includes("may have been on the day")]);
      assert.deepEqual(measured(first), [["Port Office", "undetermined", true]], "the question is about nobody");
      assert.ok(!faults.some(({ check }) => check === "office_finding_unsupported" || check === "finding_moved"));

      const stance = await answered(w, question, {
        ...yes,
        cause: { says: "Nobody was sent.", legs: [did] },
        effect: { says: "It rotted.", legs: [] },
      });
      const second = await made();
      assert.deepEqual(second.evidence.facts.chain?.[0]?.againstOffice, {
        ...form,
        cause: { says: "Nobody was sent.", legs: [0] },
        effect: null,
      });
      assert.deepEqual(await told(second), [{ notice: "effect_left_out", finding: question }]);
      const before = kept(first);
      assert.deepEqual(C.whatMoved(checksOf(w), before, null).causes, ["finding_moved"]);
      assert.ok((await judged(w, before)).faults.some(({ check, leg }) => check === "finding_moved" && leg === null));

      const right = await office(w, "Harbor Office");
      const was = kept(second);
      const { causes, untold } = C.whatMoved(checksOf(w), was, null);
      assert.deepEqual([causes, untold], [[], false]);
      // A policy recorded in what the case brings may be what a passage of it cites as the office's duty.
      await normIn(w, code, { kind: "policy", issuer: { entity: right }, citation: "Harbor Policy 2" });
      assert.equal(C.whatMoved(checksOf(w), was, null).untold, true);
      await w.done("ann", correctOffice, { office: port, to: right });
      assert.deepEqual(C.whatMoved(checksOf(w), was, null).findings, [question]);
      const corrected = await made();
      assert.equal(corrected.evidence.facts.chain?.[0]?.againstOffice?.office, "Harbor Office");
      // What stands under the id it had bears on it still: by the new one alone nothing would be recorded of the policy.
      assert.deepEqual(measured(corrected), [["Harbor Office", "undetermined", true]]);
      assert.deepEqual(
        (await judged(w, corrected)).concerns.map(({ entity }) => entity),
        [right],
      );

      // What binds the office is asked again as the case is composed.
      let binds = false;
      const finder = { isOffice: () => true, bearsThere: () => null, mayBind: () => binds } as unknown as OfficeFinder;
      value(registerOfficeFinder(citingOf(w), finder));
      const isOwed = ({ wants: all }: C.CaseComposed) =>
        all.some((one) => one.want === "office_answered" && one.finding === question);
      assert.ok(isOwed(await made()));
      binds = true;
      assert.ok(!isOwed(await made()));

      const act = stance.conclusion?.act ?? assert.fail("not concluded");
      const ground = { ground: "unlawful_to_hold" } as const;
      value(
        await expungeStanceWords(joiningOf(w), await w.as("ann"), TIPS, [act], ground as never, "It names a child."),
      );
      await w.settle();
      const gone = await made();
      assert.equal(gone.text, null);
      assert.ok(isOwed(gone));
    },

  // canon:nh6ewp — The published form of an obligation-against-act finding
  "what an office did is said by a document's title where it is cited whole, by what a calculation came to, and by another finding's claim":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const paid = await sheet(w, "paid.csv", [column("vendor"), column("fund")], ["V-1,A", "V-2,A", "V-3,"], true);
      const where = [{ field: "fund", test: "eq", value: "A" }];
      const steps = [
        { as: "of", op: "select", from: "paid", where },
        { as: "count", op: "count", from: "of" },
      ];
      const calculation = await calculated(w, {
        inputs: [{ name: "paid", ref: paid.ref }],
        recipe: { method: "bio-calc/2", inputs: [{ name: "paid", kind: "table" }], steps, output: "count" },
      });
      const beneath = await finding(w, [{ document, place: paragraph(0) }], {}, "The pier went unseen");
      const question = await finding(w, [
        document,
        { target: { kind: "calculation", calculation } } as never,
        { target: { kind: "inquiry", inquiry: beneath } } as never,
      ]);
      const { basis } = await w.done("ann", readQuestion, { question });
      const did = basis.legs.map(({ leg }) => leg as string);
      const no = { duty: did.slice(0, 1), applied: true, cause: null, effect: null, action: "Inspect the pier." };
      await answered(w, question, { against: true, office: await office(w, "Port Office"), did, ...no });
      const made = await composed(w, await drafted(w, [question], [document, paid.document]));
      const against = made.evidence.facts.chain?.[0]?.againstOffice ?? assert.fail(wants(made).join());
      const says = against.condition.says.split("\n\n");
      assert.match(says[0] ?? "", /^The document ".+", as a whole\.$/);
      assert.deepEqual(says.slice(1), [
        "How many were paid? 2. 1 row could not be counted, and is set apart.",
        "The pier went unseen",
      ]);
    },

  // canon:0pq0q9 — The check covers every place a case names someone
  // canon:jvqnp3 — "Never name an individual except in official role" binds only Civicsmith's own voice and published surfaces
  "a person named in a side of a finding against an office is looked for but where the words are a document's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { port, question, did, duty, made } = await findingOn(w);
    await w.done("ann", createEntity, { kind: "person", label: "Lena Ortiz", aliases: [] });
    const none = { cause: null, effect: null, action: "Inspect the pier." };
    await answered(w, question, { against: true, office: port, duty: [duty], applied: true, did: [did], ...none });
    const { document } = await made();
    const [one] = document?.chain ?? [];
    if (document === null || one?.againstOffice == null) assert.fail("it is not stated");
    const { againstOffice } = one;
    const [leg, rule] = one.legs;
    if (leg === undefined || !("passages" in leg) || rule === undefined) assert.fail("it rests on no passage");
    const quoted = "Lena Ortiz signed it.";
    const legs = [{ ...leg, passages: leg.passages.map((passage) => ({ ...passage, quoted })) }, rule];
    const ctx = await w.as("ann");
    const named = (says: string) => {
      const condition = { ...againstOffice.condition, says };
      const chain = [{ ...one, legs, againstOffice: { ...againstOffice, condition } }];
      const found = namedWithoutBasis(checksOf(w) as unknown as State, ctx, { ...document, chain } as never);
      return found.map(({ name }) => name);
    };
    assert.deepEqual(named(quoted), []);
    // As the claim of a finding of another team, or a title, stands beside it.
    assert.deepEqual(named(`${quoted}\n\nLena Ortiz let the pier rot.`), ["Lena Ortiz"]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a search a sentence cites gives no words of a text that is sold but those a finding rests on, and the owner is told":
    async (state, env) => {
      const w = world(state, env);
      const text = "Pier Code 7.\n\nEvery pier is inspected by Rule 4.\n\nLamps are lit by Lamp Code 3.";
      const { document } = await capture(w, "https://institute.example/pc-7", text);
      const question = await finding(w, [{ document, place: paragraph(1) }]);
      const draft = await drafted(w, [question], [document]);
      const looked = (reference: string) => {
        const given = {
          ...{ at: at(w.clock.now()), level: "documents", authority: { kind: "extraction", document } },
          ...{ subject: { kind: "reference", reference, document }, state: "looked_absent", governed: false },
          ...{ condition: null, bound: null, result: null, change: null, detail: null },
        } as unknown as LookGiven;
        const by = { by: "ann", class: "interface", run: null } as never;
        const logged = value(carryLook(looksOf(w), OBLIGATIONS_PACKAGE, reference, by, given));
        return "look" in logged ? (logged.look as string) : assert.fail("not a row of its own");
      };
      const [relied, other] = [looked("Rule 4"), looked("Lamp Code 3")];
      const cites = [relied, other].map((look) => ({ to: "look", look })) as unknown as readonly DraftCite[];
      const finds = { to: "finding", question };
      const says = [{ text: "We looked for both.", cites: [finds, ...cites], as: "fact", framedBy: null }];
      const told = async () => {
        await w.pass(SECOND);
        const made = await composed(w, draft, {}, "ann", { ...worded(question), says });
        const asked = made.evidence.facts.searched?.looks.map((one) => one.asked) ?? assert.fail(wants(made).join());
        const notices = (await judged(w, made)).notices.flatMap((one) =>
          one.notice === "search_left_out" ? [one.look] : [],
        );
        return { asked, notices, places: made.cites.says[0]?.map((cite) => cite?.to ?? null) };
      };
      const composer = composerOf(checksOf(w) as unknown as State);
      const shown = () => composer.mayShow(TIPS as Id<string>, cites);
      assert.deepEqual(await told(), {
        ...{ asked: ["Rule 4", "Lamp Code 3"], notices: [], places: ["finding", "look", "look"] },
      });
      assert.deepEqual(shown(), [true, true]);

      const taken = value(await composer.compose(await w.as("ann"), (await composed(w, draft)).asked.draft));
      assert.equal(composer.stands(taken.rests), true);
      await normIn(w, document, standard());
      assert.equal(composer.stands(taken.rests), false, "what it was taken from is held to its passages since");
      assert.deepEqual(await told(), { asked: ["Rule 4"], notices: [other], places: ["finding", "look", null] });
      assert.deepEqual(shown(), [false, false]);

      // What a copy keeps of the words it quotes is read by nobody without the project's secret.
      const whole = (await composed(w, draft)).asked.draft;
      const { rests } = value(await composer.compose(await w.as("ann"), whole));
      assert.equal(composer.stands(rests), true);
      const [secrets] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%checks%kept'")
        .toArray();
      state.storage.sql.exec(`DELETE FROM "${secrets?.name}" WHERE name = 'secret'`);
      assert.equal(composer.stands(rests), false);
    },
});
