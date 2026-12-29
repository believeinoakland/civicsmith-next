// What is told of a prepared case to those whose records rest on it, to the one that keeps actions, with what a published
// one states, to the one that limits documents, to the one that
// keeps litigation holds and to whoever counts weeks; and what members are told by items, of whose words it carries too.
import assert from "node:assert/strict";
import { limitToProjects, registerRestingReader } from "@civicsmith/intake-withholding";
import { parseActor, projectStore, transact } from "@civicsmith/kernel-store";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { chooseCredit } from "@civicsmith/slice-case-evidence";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring, capture, limit, withholdingOf } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { determinedOn, RULE } from "../../../case-checks/test/workers/ruled.ts";
import * as C from "../../contract.ts";
import { draftReady, filesOf, type Id, MINUTES, pause, prepare, publish, readBack, ready } from "./support.ts";
import { NOTHING_DETERMINED, preparationOf, slotsOf, world } from "./world.ts";

const project = TIPS as Id<string>;
const PACKAGE = C.CASE_PREPARATION_PACKAGE;
const chooses = async (w: World, draft: string, level: "team" | "project") => {
  const on = { project: TIPS, draft, for: "publishing" } as const;
  await w.done("ann", chooseCredit, { on, credit: { level }, reason: "It has to be." });
  await w.pass(SECOND);
};
const itemsOf = async (w: World, who: string) =>
  (await w.items(who, PACKAGE)).map(({ summary, case: under, raised }) => [
    summary.code,
    under === null ? null : (under as { id: string }).id,
    raised.at !== null,
  ]);

export const Cases = casesObject({
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a held case's findings can be rested on by who may see them, and whoever rests on one learns how it moved": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, question, draft } = await ready(w);
    const preparing = preparationOf(w);
    const { preparation, as, at, findings } = await prepare(w, draft);
    const found = async (who: string, of = question, where: string = TIPS) =>
      C.heldFindings(preparing, await w.as(who), where, of);
    const { version, role } = findings[0] ?? assert.fail("it has no finding");
    const held = [{ preparation, as, finding: question, version, role, checkedAt: at }];
    const none = { held: [], untold: false };
    assert.deepEqual(await found("bo"), { held, untold: false });
    assert.deepEqual(
      [await found("cy"), await found("bo", "INQ-none"), await found("bo", question, DUES)],
      [...[none, none, none]],
    );
    slotsOf(w).moved.outward = Number.NaN;
    assert.deepEqual(await found("bo"), { held: [], untold: true });
    slotsOf(w).moved.outward = 0;

    // What rests on its document outside the projects a member would limit it to.
    const projects = [TIPS, DUES] as Id<string>[];
    const resting = (within: string, of: string) =>
      C.preparationsResting(preparing)([of as Id<string>], [within as Id<string>], projects);
    assert.deepEqual([resting(DUES, document), resting(TIPS, document)], [[preparation], []]);
    // Each reads the same within another package's transaction, where a determination asks it.
    const by = { producedBy: { component: PACKAGE.name, version: "0" }, actor: value(parseActor("ann")) } as const;
    const within = value(
      transact(projectStore(w.holds(PACKAGE).store, project), by as never, () => ({
        ok: true,
        value: [C.heldStateOf(preparing, project, preparation), resting(DUES, document)],
      })),
    );
    assert.deepEqual(within, [{ is: "held" }, [preparation]]);
    assert.deepEqual(resting(DUES, "INFO-2026-other"), []);
    const seen = async (who: string) => C.preparedCaseSeen(preparing, await w.as(who), TIPS, as.case);
    assert.deepEqual([await seen("bo"), await seen("cy")], [{ case: as.case, project: TIPS }, null]);

    assert.deepEqual(C.heldMovedAfter(preparing, project, null, 10), { moved: [], next: null });
    await chooses(w, draft, "project");
    const voided = { is: "void", why: ["credit_changed"], findings: [] };
    assert.equal(C.heldStateOf(preparing, project, "PREP-none" as Id<string>), null);
    // The level as it stands could be chosen back, so it reads void once a look has written that.
    assert.deepEqual(C.heldStateOf(preparing, project, preparation), { is: "undetermined" });
    assert.deepEqual(await found("bo"), none);
    assert.deepEqual(C.heldStateOf(preparing, project, preparation), voided);
    assert.deepEqual(resting(DUES, document), []);
    await w.pass(DAY);
    const { moved, next } = C.heldMovedAfter(preparing, project, null, 10);
    assert.deepEqual(
      moved.map((one) => [one.preparation, one.state]),
      [[preparation, voided]],
    );
    assert.deepEqual(C.heldMovedAfter(preparing, project, next, 10), { moved: [], next });
  },

  // canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  "a case states a rule while it is held, in its own project, and once published by its newest edition, for every one":
    async (state, env) => {
      const w = world(state, env);
      const { document, bytes, question, draft } = await ready(w);
      const its = determinedOn(question);
      slotsOf(w).determined = { ...NOTHING_DETERMINED, determinations: [its] };
      const { preparation, as } = await prepare(w, draft);
      const by = (of: string, norm: string = RULE) =>
        C.rulesInCases(preparationOf(w), of as Id<string>, norm as Id<string>);
      const [rule] = its.rules ?? [];
      assert.ok(rule !== undefined && !("none" in rule));
      const stated = { determination: its.determination, norm: RULE, portion: null, part: rule.part };
      const inCase = (at: C.RuleInCase["in"]) => [{ ...stated, reads: "undetermined", in: at }];
      assert.deepEqual([by(TIPS), by(DUES), by(TIPS, "LAW-other")], [inCase({ held: preparation }), [], []]);
      slotsOf(w).moved.outward = Number.NaN;
      assert.deepEqual(by(TIPS), []);
      slotsOf(w).moved.outward = 0;
      const { text } = await readBack(w, preparation);
      const read = value(readCaseDocument(text ?? ""));
      await publish(w, read, await filesOf(w, read, bytes));
      assert.deepEqual([by(TIPS), by(DUES)], [inCase({ published: as }), inCase({ published: as })]);

      // The next edition leaves the rule out, the one after states it again, and that one is withdrawn.
      await pause();
      const about = { project, question, papers: [{ document: document as Id<string>, bytes }] } as const;
      await published(w, about, { of: as.case });
      assert.deepEqual(by(TIPS), []);
      const rests = [{ from: "this_case", finding: "lease" }] as const;
      const third = await published(w, about, { of: as.case, over: { determinations: [{ ...its, rests }] } });
      assert.deepEqual(by(DUES), inCase({ published: third }));
      await placed(w, third, { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." }, null);
      assert.deepEqual(by(DUES), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a document that a case void already states can be limited at once, though no look had written the void": async (
    state,
    env,
  ) => {
    const w = world(state, env, { resting: [PACKAGE.name] });
    const { document, draft } = await ready(w);
    const { preparation } = await prepare(w, draft);
    // The case states minutes that were published, which nobody limits; a letter is asked about as if it stated that.
    const reader = C.preparationsResting(preparationOf(w));
    const minutes = [document as Id<string>];
    const asked = Object.assign(((_, ...rest) => reader(minutes, ...rest)) as typeof reader, {
      look: ((_, ...rest) => reader.look?.(minutes, ...rest)) as NonNullable<typeof reader.look>,
    });
    value(registerRestingReader(withholdingOf(w), PACKAGE.name, asked));
    const letter = await bring(w, "A letter about the lease.");
    const limiting = { documents: [letter.document], projects: [DUES], reason: "It was given in confidence." };
    assert.equal(await w.refused("ann", limitToProjects, limiting), "rests_elsewhere");
    await chooses(w, draft, "project");
    assert.deepEqual(C.heldStateOf(preparationOf(w), project, preparation), { is: "undetermined" });
    await limit(w, letter.document, [DUES] as never);
    assert.equal(C.heldStateOf(preparationOf(w), project, preparation)?.is, "void");
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  "the project's members are told of a check that something voided, until it is prepared again, and not of one an owner ended":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      await prepare(w, draft);
      assert.deepEqual(await itemsOf(w, "ann"), []);
      await chooses(w, draft, "project");
      await w.pass(DAY);
      const told = [["credit_changed", TIPS, true]];
      assert.deepEqual([await itemsOf(w, "ann"), await itemsOf(w, "bo"), await itemsOf(w, "cy")], [told, told, []]);
      await pause();
      const { preparation } = await prepare(w, draft);
      assert.deepEqual(await itemsOf(w, "ann"), []);
      await w.done("ann", C.endHold, { project: TIPS, preparation, reason: "It has to be." });
      assert.deepEqual(await itemsOf(w, "ann"), []);
      // A week counts by what members did with prepared cases, and by nothing the system did.
      const { worked, next } = C.preparationsWorkedAfter(preparationOf(w), project, null, 10);
      assert.equal(worked.length, 3);
      assert.equal(worked.at(-1)?.preparation, preparation);
      assert.deepEqual(C.preparationsWorkedAfter(preparationOf(w), project, next, 10).worked, []);
    },

  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "who wrote a method note is told that a case would publish it, and one outside the project never which": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/rents", `${MINUTES}\n\nRent: 400. Before: 300.`);
    const cites = { document, extent: paragraph(2) };
    const figure = (value: string) => ({ value, sign: "+", precision: "exact", currency: "USD" });
    const made = await w.done("cy", createCalculation, {
      ...{ question: "How much did the rent rise?", kind: "difference", recipe: null, threshold: null },
      ...{ evidenceOf: [], focus: null, methodNote: "One is taken from the other." },
      period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
      terms: { counts: "The rent.", population: null, definition: null, measuresOn: null },
      inputs: [
        { name: "now", ref: { figure: figure("400"), cites } },
        { name: "before", ref: { figure: figure("300"), cites } },
      ],
    } as never);
    const question = await opened(w, "Did the rent rise?");
    await cited(w, question, { target: { kind: "calculation", calculation: made.id } } as never);
    await accepted(w, question, "The rent rose");
    await concludedFor(w, TIPS, question);
    await w.settle();
    const { preparation } = await prepare(w, await draftReady(w, question, document));
    const told = ["method_note_in_a_case", null, true];
    assert.deepEqual([await itemsOf(w, "cy"), await itemsOf(w, "ann")], [[told], []]);
    const [item] = await w.items("cy", PACKAGE);
    assert.equal(JSON.stringify(item).includes(TIPS), false);
    assert.equal(JSON.stringify(item).includes(preparation), false);
    // Nothing tells them that the case does without it; one who has joined sees that it is gone.
    await w.done("ann", C.endHold, { project: TIPS, preparation, reason: "It has to be." });
    assert.deepEqual(await itemsOf(w, "cy"), [told]);
    w.here.projects.get(TIPS)?.joined.add("cy");
    assert.deepEqual(await itemsOf(w, "cy"), []);
    assert.equal((await readBack(w, preparation)).state.is, "void");
  },
});
