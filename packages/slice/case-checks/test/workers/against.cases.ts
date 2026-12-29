// Against whom a leg on a standard is measured and whom a case concerns, by the determinations it states; and what a
// sentence's search would tell of a text that isn't known to be free.

import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { CASE_FORMAT, writeFinding } from "@civicsmith/slice-case-document";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { carryLook, type LookGiven } from "@civicsmith/slice-looks";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity, type EntityId } from "@civicsmith/substrate-entities";
import { holdPortion } from "@civicsmith/substrate-norms";
import { OBLIGATIONS_PACKAGE } from "@civicsmith/substrate-obligations";
import { correctOffice, declareTie } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { CODE, composed, drafted, finding, judged, kept, normIn, pause, standard, wants, worded } from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board let the pier go unseen.\n\nNobody inspected it.";
const office = async (w: World, label: string) =>
  (await w.done("ann", createEntity, { kind: "office", label, aliases: [] })).entity;
/** A finding that rests on a passage, on a standard's portion and on another finding, which rests on that portion too,
 *  and its case; the standard was issued by the first office, and ended since. What is asked is about `about`. */
async function findingOn(w: World, port: string, about: readonly string[]) {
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
  const asks = { about: about.map((entity) => ({ entity })) as never };
  const beneath = await finding(w, [rule], asks, "Every pier is to be seen each year");
  const on = [{ document, place: paragraph(1) }, rule, { target: { kind: "inquiry", inquiry: beneath } } as never];
  const question = await finding(w, on, asks);
  const draft = await drafted(w, [question], [document, code]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const made = async () => {
    await pause();
    await w.pass(SECOND);
    return composed(w, draft, { as }, "ann", worded(question));
  };
  return { question: question as QuestionId, beneath: beneath as QuestionId, made };
}
/** Against whom each finding's leg on a standard is measured, those of the finding chosen first, and what comes of it. */
const measured = (of: C.CaseComposed) =>
  (of.evidence.facts.chain ?? assert.fail(wants(of).join())).flatMap(({ legs }) =>
    legs.flatMap((leg) => ("standard" in leg ? [[leg.standard.binding.body, leg.standard.binding.answer]] : [])),
  );

export const Cases = casesObject({
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a leg on a standard is measured against the office whose act the case judges on its finding, and without one against the body asked about":
    async (state, env) => {
      const w = world(state, env);
      const port = await office(w, "Port Office");
      const [harbor, dredging] = [await office(w, "Harbor Office"), await office(w, "Dredging Office")];
      const { question, beneath, made } = await findingOn(w, port, [port]);
      const slots = slotsOf(w);
      const judgedOn = (findings: readonly QuestionId[], ...offices: readonly string[]) => {
        slots.offices = () =>
          offices.map((one, n) => ({ determination: `DTM-${n}` as Id<string>, office: one as EntityId, findings }));
      };
      const [its, unrecorded] = [
        ["Port Office", "undetermined"],
        ["Harbor Office", "undetermined"],
      ] as const;
      const nobody = ["the body measured against it", "undetermined"];
      assert.deepEqual(measured(await made()), [its, its], "the body asked about, where nothing is judged");
      judgedOn([question], harbor);
      assert.deepEqual(measured(await made()), [unrecorded, its], "the one office judged, for that finding alone");
      judgedOn([question, beneath], harbor, port);
      assert.deepEqual(measured(await made()), [its, its], "of several, the one asked about");
      judgedOn([question], harbor, dredging);
      const several = await made();
      assert.deepEqual(measured(several), [nobody, its]);
      const [, rule] = several.evidence.facts.chain?.[0]?.legs ?? [];
      assert.ok(rule !== undefined && "standard" in rule);
      assert.match(rule.standard.binding.because, /acts of more than one body/);

      // It is told in which text the case states each finding, though no leg is measured yet.
      const told: (string | null)[] = [];
      const [own, under] = (several.evidence.facts.chain ?? []).map((one) =>
        sha256(writeFinding(one as unknown as ChainFinding, CASE_FORMAT)),
      );
      assert.ok(own !== undefined && under !== undefined);
      slots.offices = (states) => {
        told.push(states(question, own), states(beneath, under), states(beneath, own));
        return [];
      };
      assert.deepEqual((await made()).evidence.facts.findings?.[0]?.sha256, own);
      assert.deepEqual(told, ["chosen", "beneath", null]);

      // Whose acts are judged can't be told, so neither can whom the case concerns, and it has no text.
      slots.offices = () => null;
      const untold = await made();
      assert.deepEqual(
        [untold.text, wants(untold)],
        [null, ["readable determinations", "readable outcomes", "readable people"]],
      );
      assert.deepEqual((await judged(w, untold)).concerns, []);
    },

  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case concerns each office whose act it judges, though no question is about it: a tie to it is disclosed, and a correction of it voids the case":
    async (state, env) => {
      const w = world(state, env);
      const [port, other] = [await office(w, "Port Office"), await office(w, "Pier Office")];
      const { question, made } = await findingOn(w, port, []);
      const tie = { kind: "holds", capacity: "employee", note: "I keep its books.", attribution: "team" };
      await w.done("ann", declareTie, { entity: port, ...tie });
      const disclosed = (of: C.CaseComposed) =>
        (of.document ?? assert.fail(wants(of).join())).ties.flatMap(({ ties }) => ties);
      const concerned = async (of: C.CaseComposed) =>
        (await judged(w, of)).concerns.map(({ entity, declared }) => [entity, declared]);
      const before = await made();
      assert.deepEqual([disclosed(before), await concerned(before)], [[], []]);

      // The second is judged by what an outcome alone names, on none of the case's findings.
      const act = (one: string, findings: readonly QuestionId[]) => ({
        ...{ determination: `DTM-${one}` as Id<string>, office: one as EntityId, findings },
      });
      slotsOf(w).offices = () => [act(port, [question]), act(other, [])];
      const first = await made();
      assert.deepEqual(disclosed(first), ["Port Office"]);
      assert.deepEqual(await concerned(first), [
        [port, true],
        [other, false],
      ]);
      const was = kept(first);
      const moved = () => {
        const { causes, findings, untold } = C.whatMoved(checksOf(w), was, null);
        return { causes, findings, untold };
      };
      assert.deepEqual(moved(), { causes: [], findings: [], untold: false });
      const [right, pier] = [await office(w, "Harbor Office"), await office(w, "Pier Board")];
      await w.done("ann", correctOffice, { office: other, to: pier });
      assert.deepEqual(moved(), { causes: ["finding_moved"], findings: [], untold: false });
      await w.done("ann", correctOffice, { office: port, to: right });
      assert.deepEqual(moved(), { causes: ["finding_moved"], findings: [question], untold: false });
      const corrected = await made();
      // What stands under the id it had bears on it still: by the new one alone nothing would be recorded of the policy.
      const [, rule] = corrected.evidence.facts.chain?.[0]?.legs ?? [];
      assert.ok(rule !== undefined && "standard" in rule);
      assert.equal(rule.standard.binding.body, "Harbor Office");
      assert.match(rule.standard.binding.because, /, what this case carries doesn't show it$/);
      // The tie was declared to the office before it was corrected, and is one to the office it really is.
      assert.deepEqual(await concerned(corrected), [
        [right, true],
        [pier, false],
      ]);
      assert.deepEqual(disclosed(corrected), ["Harbor Office"]);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  "a determination made after it was asked whose acts are judged, and before the case was given what was determined, is told as moved":
    async (state, env) => {
      const w = world(state, env);
      const port = await office(w, "Port Office");
      const { made } = await findingOn(w, port, [port]);
      const slots = slotsOf(w);
      slots.offices = () => {
        slots.moved.determined += 1;
        return [];
      };
      const first = await made();
      const now = C.judgeCaseNow(checksOf(w), await w.as("ann"), first, null);
      assert.deepEqual(now.moved.causes, ["determination_changed"]);
      assert.ok(now.faults.some(({ check }) => check === "determination_misstated"));
      assert.deepEqual(C.whatMoved(checksOf(w), kept(first), null).causes, ["determination_changed"]);
      slots.offices = () => [];
      assert.deepEqual(C.whatMoved(checksOf(w), kept(await made()), null).causes, []);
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
      const looked = (reference: string, subject: object = { kind: "reference", reference, document }) => {
        const given = {
          ...{ at: at(w.clock.now()), level: "documents", authority: { kind: "extraction", document } },
          ...{ subject, state: "looked_absent", governed: false },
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
      // A private link that a search asked for opens what the case doesn't show, so its site alone is given.
      const link = { kind: "address", address: "https://www.dropbox.com/scl/pc-7.txt?rlkey=f7" };
      const there = [{ to: "look", look: looked("link", link) }] as unknown as readonly DraftCite[];
      const linked = [{ text: "We looked there.", cites: [finds, ...there], as: "fact", framedBy: null }];
      const { facts } = (await composed(w, draft, {}, "ann", { ...worded(question), says: linked })).evidence;
      const [asked] = facts.searched?.looks ?? [];
      assert.equal(asked?.asked, "https://www.dropbox.com (a private link, which isn't given here)");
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
