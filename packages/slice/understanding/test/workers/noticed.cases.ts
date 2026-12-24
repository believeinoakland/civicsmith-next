// What the system noticed and nobody asked for: read from its owners, decided on by one project or outside any, made a
// question, and told until somebody decides.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { readQuestion } from "@civicsmith/slice-inquiry";
import { defineDetector, recordDetectorGate, recordFact } from "@civicsmith/substrate-money";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type ArgsOf, type CallerName, DAY, DUES, id, MINE, PAGE, say, TIPS, type World, world } from "./support.ts";

type Told = Omit<C.NoticedFinding, "finding" | "source" | "decision">;
/** A source above that tells what a case puts in it; `null` cannot be read. */
function source(w: World, name = "watch") {
  const found = new Map<string, readonly Told[] | null>([["", []]]);
  const of = (project: string | null) => {
    const all = found.get(project ?? "");
    return all === undefined ? [] : all;
  };
  const reader: C.NoticedReader = {
    findings: async (_ctx, { project }) => {
      const all = of(project);
      return all === null ? null : { items: all, next: null };
    },
    instances: async (_ctx, { project, check }) => {
      const one = of(project)?.find((each) => each.check === check);
      return one === undefined ? null : { items: one.instances, next: null };
    },
  };
  const registered = C.registerNoticedSource(w.understanding, name, reader);
  assert.ok(registered.ok);
  return (project: string | null, all: readonly Told[] | null) => found.set(project ?? "", all);
}
const instance = (subject: string, at: string | null = null): C.NoticedInstance =>
  ({ subject: id(subject), rests: [id(subject)], at }) as C.NoticedInstance;
const told = (project: string | null, instances: readonly C.NoticedInstance[], given: Partial<Told> = {}): Told => ({
  check: "late-minutes",
  version: 1,
  project: project as Id<string> | null,
  instances,
  more: false,
  derivation: "Minutes posted after the day the rules give.",
  denominator: "the meetings of 2026",
  falseAlarms: "0.05",
  grade: null,
  level: "documents",
  ...given,
});
const listed = async (
  w: World,
  project: string | null,
  who: CallerName = "ann",
  states: readonly C.NoticedState[] | null = null,
) => w.done(who, C.noticedFindings, { project, states, ...PAGE });
const decide = (given: Partial<ArgsOf<typeof C.decideNoticed>>): ArgsOf<typeof C.decideNoticed> => ({
  finding: "",
  project: null,
  decide: "set_aside",
  reason: say("It is the clerk's habit."),
  ...given,
});
const only = async (w: World, project: string | null, who: CallerName = "ann") => {
  const { items } = await listed(w, project, who);
  assert.equal(items.length, 1);
  return items[0] as C.NoticedFinding;
};

export const Cases = casesObject({
  // canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "a check's instances are one finding, for whoever takes part, and a source that can't be read is named": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tell = source(w);
    const document = await w.read("The minutes of May.\n");
    const all = [
      instance(document, "2026-05-01T00:00:00Z"),
      instance(document),
      instance(document, "2026-06-01T00:00:00Z"),
    ];
    tell(TIPS, [told(TIPS, all)]);
    const { items, unread } = await listed(w, TIPS, "bo");
    const [one] = items;
    assert.deepEqual([items.length, unread], [1, []]);
    assert.deepEqual(
      [one?.source, one?.check, one?.project, one?.decision],
      [{ registered: "watch" }, "late-minutes", TIPS, null],
    );
    assert.deepEqual(
      one?.instances.map(({ at }) => at),
      [null, "2026-06-01T00:00:00Z", "2026-05-01T00:00:00Z"],
    );
    const finding = String(one?.finding);
    const read = (who: CallerName, after: string | null) =>
      w.ask(who, C.readNoticed, { finding, project: null, after, limit: 2 });
    const first = await read("bo", null);
    assert.ok(first.ok);
    const rest = await read("bo", first.value.instances.next);
    assert.ok(rest.ok && rest.value.instances.items.length === 1 && rest.value.instances.next === null);
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    assert.deepEqual(await read("cy", null), { ok: false, code: "noticed_unknown" });
    assert.equal(await w.refused("cy", C.noticedFindings, { project: TIPS, states: null, ...PAGE }), "project_absent");
    tell(TIPS, null);
    const silent = await listed(w, TIPS, "bo");
    assert.deepEqual([silent.items, silent.unread], [[], [{ registered: "watch" }]]);
    assert.deepEqual(await read("bo", null), { ok: false, code: "noticed_unread" });
  },

  // canon:bwp4zd — Setting a finding aside is recorded with its reason
  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  "what one project decides is told to no other, stands though its check falls silent, and comes back once more is found":
    async (state, env) => {
      const w = await world(state, env);
      const tell = source(w);
      const document = await w.read("The minutes of May.\n");
      tell(null, [told(null, [instance(document)])]);
      const { finding } = await only(w, null, "bo");
      const before = await listed(w, null, "cy");
      assert.equal(await w.refused("bo", C.decideNoticed, decide({ finding, reason: null })), "reason_missing");
      assert.equal(await w.refused("bo", C.decideNoticed, decide({ finding, decide: "adopted" })), "project_missing");
      assert.deepEqual((await listed(w, TIPS, "bo")).items, []);
      await w.done("bo", C.decideNoticed, decide({ finding, project: TIPS }));
      assert.deepEqual([await listed(w, null, "cy"), (await listed(w, DUES, "cy")).items], [before, []]);
      const settled = await only(w, TIPS, "bo");
      assert.deepEqual([settled.decision?.did, settled.decision?.foundSince], ["set_aside", false]);
      assert.deepEqual((await listed(w, TIPS, "bo", ["open"])).items, []);

      tell(null, [told(null, [instance(document), instance(document, "2026-06-01T00:00:00Z")])]);
      const [again] = (await listed(w, TIPS, "bo", ["open"])).items;
      assert.deepEqual([again?.decision?.did, again?.decision?.foundSince], ["set_aside", true]);
      await w.done("bo", C.decideNoticed, decide({ finding, project: TIPS, decide: "adopted", reason: null }));

      tell(null, []);
      const kept = async (project: string | null, who: CallerName) =>
        (await w.done(who, C.noticedDecisions, { project, finding, ...PAGE })).items;
      const decisions = await kept(TIPS, "bo");
      assert.deepEqual(
        decisions.map((one) => [
          one.decision.did,
          one.last,
          one.now,
          one.said?.instances.length,
          one.decision.why?.words ?? null,
        ]),
        [
          ["adopted", true, "no_longer", 2, null],
          ["set_aside", false, "no_longer", 1, "It is the clerk's habit."],
        ],
      );
      assert.deepEqual(await kept(null, "cy"), []);
      const adopted = await C.adoptedInto(w.understanding, await w.as("bo"), TIPS, null, 50);
      assert.ok(adopted.ok && adopted.value.items.length === 1 && adopted.value.items[0]?.now === "no_longer");
      const refused = await C.adoptedInto(w.understanding, await w.as("bo"), MINE, null, 50);
      assert.deepEqual(refused, { ok: false, code: "project_absent" });

      tell(TIPS, [told(TIPS, [instance(document)])]);
      const theirs = (await listed(w, TIPS, "bo", ["open"])).items[0]?.finding ?? "";
      assert.equal(await w.refused("bo", C.decideNoticed, decide({ finding: theirs })), "for_another_project");
    },

  // canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
  "what a source above tells is shown only at a low measured rate, and what a decision keeps of it too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tells = source(w);
    const one = instance(await w.read("The minutes came late.\n"));
    tells(null, [told(null, [one])]);
    const { finding } = await only(w, null);
    await w.done("ann", C.decideNoticed, decide({ finding }));
    const said = async () => {
      const { items } = await w.done("ann", C.noticedDecisions, { project: null, finding: null, ...PAGE });
      return [items[0]?.said === null, items[0]?.now];
    };
    assert.deepEqual(await said(), [false, "noticed"]);
    tells(null, [told(null, [one], { falseAlarms: "0.90" })]);
    assert.deepEqual([(await listed(w, null)).items, await said()], [[], [true, "no_longer"]]);
    assert.equal(await w.refused("ann", C.readNoticed, { finding, project: null, ...PAGE }), "noticed_unknown");
  },

  // canon:19phqh — Discovery loop
  "a question made of something noticed is found again within its own project alone, by a name that tells of none":
    async (state, env) => {
      const w = await world(state, env);
      const tell = source(w);
      const document = await w.read("The minutes of May.\n");
      tell(null, [told(null, [instance(document)])]);
      const { finding } = await only(w, null);
      const asking = { finding, words: say("Why were the minutes late?"), about: [], acknowledged: [] };
      const asked = await w.done("ann", C.askOfNoticed, { ...asking, project: TIPS });
      assert.equal(asked.already, false);
      const [later] = [await w.done("bo", C.askOfNoticed, { ...asking, words: say("Who posts them?"), project: TIPS })];
      assert.deepEqual(later, { question: asked.question, already: true });
      const elsewhere = await w.done("cy", C.askOfNoticed, { ...asking, project: DUES });
      assert.ok(!elsewhere.already && elsewhere.question !== asked.question);
      const decision = (await only(w, TIPS, "bo")).decision;
      assert.deepEqual([decision?.did, decision?.question], ["asked", asked.question]);
      const { origin, words } = await w.done("cy", readQuestion, { question: asked.question });
      assert.ok(origin.from === "package" && !JSON.stringify(origin).includes(TIPS));
      assert.equal(words, "Why were the minutes late?");
      const found = await w.done("cy", C.readNoticed, { finding: origin.of, project: null, ...PAGE });
      assert.equal(found.finding.finding, finding);
      const { hypothesis } = { hypothesis: await w.held(asked.question, { fromFinding: finding }) };
      assert.equal(hypothesis.fromFinding, finding);
    },

  // canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "the assistant surfaces one question for all the instances, in a run alone, of what was noticed for its project":
    async (state, env) => {
      const w = await world(state, env);
      const tell = source(w);
      const document = await w.read("The minutes of May.\n");
      tell(TIPS, [told(TIPS, [instance(document), instance(document, "2026-06-01T00:00:00Z")])]);
      tell(MINE, [told(MINE, [instance(document)])]);
      const [theirs, mine] = [(await only(w, TIPS)).finding, (await only(w, MINE)).finding];
      const asking = (finding: string) => ({ finding, words: "Why were the minutes late?", about: [] });
      assert.equal(await w.refused("run", C.surfaceNoticed, asking(mine)), "noticed_unknown");
      const surfaced = await w.done("run", C.surfaceNoticed, asking(theirs));
      assert.deepEqual(await w.done("run", C.surfaceNoticed, asking(theirs)), { ...surfaced, already: true });
      const shown = await w.done("bo", readQuestion, { question: surfaced.question });
      assert.equal(shown.state, "surfaced");
      assert.equal((await only(w, TIPS)).decision, null, "it decides nothing of the finding");
      const kept = await w.done("hidden", C.surfaceNoticed, asking(mine));
      assert.equal(await w.refused("bo", readQuestion, { question: kept.question }), "question_unknown");
    },

  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
  "something noticed is one item to those of its project, or to all, until each side decides, and again once more is found":
    async (state, env) => {
      const w = await world(state, env);
      const tell = source(w);
      const document = await w.read("The minutes of May.\n");
      tell(TIPS, [told(TIPS, [instance(document), instance(document, "2026-06-01T00:00:00Z")], { check: "own" })]);
      tell(null, [told(null, [instance(document)])]);
      const items = async (who: CallerName) =>
        (await w.items(who))
          .map((one) => [one.summary.values.check, one.instances.length, one.kind.machineWork])
          .sort();
      assert.deepEqual(
        [await items("bo"), await items("cy")],
        [
          [
            ["late-minutes", 1, true],
            ["own", 2, true],
          ],
          [["late-minutes", 1, true]],
        ],
      );
      const shared = (await only(w, null)).finding;
      await w.done("bo", C.decideNoticed, decide({ finding: shared, project: TIPS }));
      assert.deepEqual([(await items("bo")).length, (await items("cy")).length], [1, 1]);
      await w.done("cy", C.decideNoticed, decide({ finding: shared }));
      assert.deepEqual(await items("dee"), []);
      tell(null, [told(null, [instance(document), instance(document, "2026-07-01T00:00:00Z")])]);
      assert.deepEqual(await items("dee"), [["late-minutes", 2, true]]);
      const { next } = await w.itemsAfter("bo", null, 1);
      assert.equal((await w.itemsAfter("bo", next, 5)).items.length, 1);
    },

  // canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
  // canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
  "a detector over money is told with its measured rate, and what a decision keeps of it is not while that is too high":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("Paid to Acme 300 dollars, and to Beta 100.\n");
      const party = async (name: string) => ({ stated: true, entity: await w.entity("institution", name) }) as const;
      const [port, acme, beta] = [await party("The Port"), await party("Acme Paving"), await party("Beta Supply")];
      for (const [figure, payee] of [
        ["$300", acme],
        ["$100", beta],
      ] as const)
        await w.done("ann", recordFact, {
          ...{ figure, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
          period: { period: { value: "2026-03-01", precision: "day", zone: "America/Los_Angeles" }, fiscal: null },
          ...{ debtPart: null, payer: port, payee, balanceClass: null, buys: null, concerns: [] },
          source: { passage: { document, extent: { kind: "doc-para", ref: "¶1", para: 0 } } },
          ...{ method: "typed", inquiry: null },
        } as never);
      const inputs = [
        { name: "facts", kind: "table" },
        { name: "population", kind: "table" },
        { name: "share", kind: "figure" },
      ];
      const steps = [
        { op: "sum", as: "part", from: "facts", field: "amount" },
        { op: "sum", as: "whole", from: "population", field: "amount" },
        { op: "ratio", as: "portion", numerator: "part", denominator: "whole" },
        { op: "compare", as: "past", a: "portion", b: "share" },
      ];
      const { detector, version } = await w.done("ann", defineDetector, {
        detector: null,
        label: "Payee share of paid amounts",
        population: { subject: "pattern", kinds: ["payment"], phases: ["actual"] },
        condition: { method: "bio-calc/1", inputs, steps, output: "past" },
        parameters: [{ name: "share", value: "0.5", cites: { memberWord: "Half is a lot." } }],
        denominator: "the paid amounts of the population",
        derivation: "each payee's paid amounts over all paid amounts",
      } as never);
      const gate = (falseAlarmRate: number) =>
        w.done("ann", recordDetectorGate, { detector, version, goldSet: "2025 payments", falseAlarmRate });
      await gate(0.1);
      await w.pass(DAY);
      const one = await only(w, TIPS, "bo");
      assert.deepEqual(
        [one.source, one.check, one.version, one.falseAlarms, one.instances.length, one.denominator],
        ["money_detector", detector, version, "0.1", 1, "the paid amounts of the population"],
      );
      await w.done("bo", C.decideNoticed, decide({ finding: one.finding, project: TIPS, decide: "deferred" }));
      const said = async () =>
        (await w.done("bo", C.noticedDecisions, { project: TIPS, finding: null, ...PAGE })).items.map((each) => [
          each.said?.instances.length ?? null,
          each.now,
        ]);
      assert.deepEqual(await said(), [[1, "noticed"]]);
      await gate(0.3);
      assert.deepEqual(await said(), [[null, "no_longer"]]);
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "an adopted obligation overdue is noticed for no project, by its id, with the grade of its ground": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "the harbor office");
    const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
    const document = await w.read("We will answer by the first of March.\n");
    const cites = { document, extent: { kind: "doc-para", ref: "¶1", para: 0 } };
    const { obligation } = await w.done("ann", declareObligation, {
      fields: {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null },
        performance: { act: "answer the examiner's report", moneyFacts: [], reaches: [] },
        ...{ source: { kind: "dependency", why: "it comes first" }, commitsTo: null },
        trigger: { kind: "date", date: day("2026-02-02") },
        due: { basis: "commitment", date: day("2026-03-01"), cites },
        ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
        ...{ reviews: null, focus: null },
      },
      clause: "It is what the report waits for.",
    } as never);
    await w.pass(2 * DAY);
    const one = await only(w, null, "dee");
    assert.deepEqual(
      [one.source, one.check, one.version, one.project, one.falseAlarms, one.grade?.letter],
      ["overdue_obligation", obligation, null, null, null, "D"],
    );
    assert.deepEqual(await w.told("dee"), [["noticed", "overdue_obligation"]]);
  },
});
