// What a finding rests on that is no document of its own: a calculation, as a case states it for a stranger to make
// again.
import assert from "node:assert/strict";
import { evaluate } from "@civicsmith/found-calc";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { bytesOf } from "@civicsmith/slice-case-evidence";
import {
  calculationKey,
  calculationResults,
  evaluationOptions,
  type RecipeCalculation,
  readCalculationInput,
} from "@civicsmith/slice-case-facts";
import {
  addWorkbook,
  exportCalculation,
  recomputeWorkbook,
  recordMethodNote,
  recordSecondCheck,
} from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { countsOf } from "@civicsmith/world-stances/like-cases";
import { calculated, column, composed, drafted, finding, judged, pause, period, sheet, wants } from "./support.ts";
import { evidenceOf, world } from "./world.ts";

/** The one calculation of a case whose finding rests on it. */
async function statedOf(
  w: World,
  calculation: Id<"CALC">,
  documents: readonly string[],
  looked: Parameters<typeof drafted>[3] = {},
) {
  const question = await finding(w, [{ target: { kind: "calculation", calculation } } as never]);
  const made = await composed(w, await drafted(w, [question], documents, looked));
  const [one] = made.evidence.facts.calculations ?? [];
  if (one === undefined || one.recipe === null) assert.fail(`no calculation: ${wants(made).join(", ")}`);
  return { made, one: one as RecipeCalculation };
}

export const Cases = casesObject({
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  "a calculation that goes by a column of a person's race waits until the case says that this is material": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // One that was public: of any other no figure stands in the case (`people-list.cases.ts`).
    const columns = [column("Race"), column("outcome")];
    const asked = await sheet(w, "asked.csv", columns, ["B,denied", "W,granted"], true);
    const recipe = (by: string) => ({
      method: "bio-calc/2",
      inputs: [{ name: "a", kind: "table" }],
      steps: [{ as: "n", op: "group", from: "a", by: [by], measure: { op: "count" } }],
      output: "n",
    });
    const inputs = [{ name: "a", ref: asked.ref }];
    for (const [by, isFound] of [
      ["Race", true],
      ["outcome", false],
    ] as const) {
      const calculation = await calculated(w, { inputs, recipe: recipe(by) });
      const question = await finding(w, [{ target: { kind: "calculation", calculation } } as never]);
      const draft = await drafted(w, [question], [asked.document]);
      const found = (await composed(w, draft)).wants.flatMap((one) =>
        one.want === "person_facts_said" ? one.found : [],
      );
      assert.deepEqual(found, isFound ? [{ calculation, headings: ["Race"] }] : []);
      const cites = [
        { to: "finding", question },
        { to: "calculation", calculation },
      ];
      const person_facts = [{ key: "f", fact: "Race", why: "The rule is of it.", cites }];
      const said = await composed(w, draft, {}, "ann", { person_facts });
      assert.ok(!wants(said).some((one) => ["person_facts_said", "calculation_stated"].includes(one)));
      assert.equal(said.evidence.facts.calculations?.length, 1);
    }
  },

  // canon:fp4kz9 — What the case file holds
  // canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
  "a stranger makes a calculation again from the files the case carries, and comes to what it states": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const paid = await sheet(
      w,
      "paid.csv",
      [column("vendor"), column("day", "date", { role: "period" })],
      ["V-000500,2025-01-06", "V-501,2025-01-14"],
    );
    const billed = await sheet(w, "billed.csv", [column("vendor")], ["v 500", "Acme"]);
    const inputs = [
      { name: "a", ref: paid.ref },
      { name: "b", ref: billed.ref },
    ];
    const calculation = await calculated(w, {
      question: "How many of those paid were never billed?",
      kind: "difference",
      inputs,
      methodNote: "Every vendor paid is looked for among those billed.",
      recipe: {
        method: "bio-calc/2",
        inputs: inputs.map(({ name }) => ({ name, kind: "table" })),
        steps: [
          { as: "met", op: "join", left: "a", right: "b", on: { left: "vendor", right: "vendor" }, space: "vendor" },
          { as: "n", op: "count", from: "met" },
          { as: "all", op: "count", from: "a" },
          { as: "unmet", op: "difference", a: "all", b: "n" },
        ],
        output: "unmet",
      },
    });
    const { made, one } = await statedOf(w, calculation, [paid.document, billed.document]);
    assert.deepEqual([one.recomputed, one.disclosed, one.moneyFacts], ["agrees", null, null]);
    assert.deepEqual(made.notes, [{ calculation, by: "ann" }]);
    // What was chosen of its figures, and the figures behind its result; and nothing of weeks, which no step read.
    assert.deepEqual(one.terms.figures?.resolution, { by: "natural" });
    assert.deepEqual(
      one.figures?.map(({ input, count, listed }) => [input, count, listed.length]),
      [
        ["a", 2, 2],
        ["b", 0, 0],
      ],
    );
    assert.deepEqual(["weekBegins" in one.settings, "fiscalYears" in one.settings], [false, false]);

    const ctx = await w.as("ann");
    const carried = new Map<string, ReturnType<typeof readCalculationInput>>();
    for (const file of made.files.filter((each) => "calculation" in each)) {
      const { bytes } = value(await bytesOf(evidenceOf(w), ctx, file, { offset: 0, length: 100_000 }));
      carried.set(file.sha256, readCalculationInput(new TextDecoder().decode(bytes)));
    }
    const read = (digest: string | null) => value(carried.get(digest ?? "") ?? assert.fail(`no file ${digest}`));
    assert.equal(carried.size, 3);
    const again = evaluate(
      one.recipe,
      Object.fromEntries(one.inputs.map((input) => [input.name, read(input.sha256)])),
      evaluationOptions(one, read),
    );
    assert.ok(again.ok);
    assert.deepEqual(calculationResults(again), one.results);
    assert.equal(calculationKey(one.recipe, one.inputs, one.method), one.resultKey);
  },

  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a table is carried whose rows the case's covered copy shows, and one that tells more is named by its document alone":
    async (state, env) => {
      const w = world(state, env);
      const columns = [column("vendor"), column("place"), column("day", "date", { role: "period" })];
      const paid = await sheet(w, "paid.csv", columns, ["Ruiz,123 Elm Street,2025-01-06", "Acme,Pier 4,2025-01-14"]);
      const calculation = await calculated(w, {
        inputs: [{ name: "a", ref: paid.ref }],
        terms: {
          counts: "vendors",
          population: null,
          definition: null,
          measuresOn: null,
          figures: { resolution: { by: "asked", over: { unit: "week" } } },
        },
        recipe: {
          method: "bio-calc/2",
          inputs: [{ name: "a", kind: "table" }],
          steps: [
            { as: "weekly", op: "group", from: "a", by: [], measure: { op: "count" }, over: { unit: "week" } },
            { as: "n", op: "count", from: "weekly" },
          ],
          output: "n",
        },
      });
      // What the copy covers the table left out as well.
      const { one: shown } = await statedOf(w, calculation, [paid.document], { covers: true });
      assert.deepEqual([shown.inputs[0]?.carried, shown.figures?.[0]?.listed.length], [true, 2]);
      assert.equal("weekBegins" in shown.settings, true);

      const extent = { kind: "sheet-range", ref: "csv!B3", sheet: "csv", range: "B3" };
      const place = { at: "extent", extent } as const;
      const marked = [{ what: "home_address", place }] as const;
      const { made, one } = await statedOf(w, calculation, [paid.document], { covers: true, marked });
      const [material] = made.evidence.facts.materials ?? [];
      assert.equal(material?.travels.as, "covered_copy");
      const [input] = one.inputs;
      assert.deepEqual([input?.sha256, input?.carried], [null, { notCarried: material?.sha256 }]);
      assert.deepEqual(
        one.figures?.map(({ count, listed, leftOut }) => [count, listed, leftOut.listed]),
        [[2, [], []]],
      );
      assert.deepEqual(
        made.files.filter((file) => "calculation" in file),
        [],
      );
    },

  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a house number covered in a cell of its own is told by no table and no quote, though the same stands beside in an age and in another row":
    async (state, env) => {
      const w = world(state, env);
      const columns = [column("number"), column("pays"), column("age"), column("ward")];
      const fees = await sheet(w, "fees.csv", columns, ["7,rent,47,1", "17,rent,47,21"]);
      const cell = (range: string) => ({ kind: "sheet-range", ref: `csv!${range}`, sheet: "csv", range });
      const marked = [{ what: "home_address", place: { at: "extent", extent: cell("A2:A2") } }] as never;
      const steps = [{ as: "count", op: "count", from: "fees" }];
      const recipe = { method: "bio-calc/2", inputs: [{ name: "fees", kind: "table" }], steps, output: "count" };
      const calculation = await calculated(w, { inputs: [{ name: "fees", ref: fees.ref }], recipe });
      const { one } = await statedOf(w, calculation, [fees.document], { marked });
      assert.notEqual(one.inputs[0]?.carried, true);
      // Nor is what is covered told because another row's word only begins with it.
      const paid = await sheet(w, "paid.csv", columns.slice(0, 2), ["Smith,rent", "Smithson,rent"]);
      const inputs = [{ name: "fees", ref: paid.ref }];
      const smith = await statedOf(w, await calculated(w, { inputs, recipe }), [paid.document], { marked });
      assert.equal(smith.made.evidence.facts.materials?.[0]?.travels.as, "covered_copy");
      assert.notEqual(smith.one.inputs[0]?.carried, true);

      const quoting = async (range: string) => {
        const rests = [{ document: fees.document, place: cell(range) }] as never;
        const made = await composed(w, await drafted(w, [await finding(w, rests)], [fees.document], { marked }));
        const legs = made.evidence.facts.chain?.[0]?.legs ?? [];
        return [wants(made).includes("cited_again"), legs.flatMap((leg) => ("passages" in leg ? leg.passages : []))];
      };
      assert.deepEqual(await quoting("A2:A2"), [true, []]);
      const [isAgain, told] = await quoting("B2:D2");
      assert.deepEqual([isAgain, (told as readonly { quoted: string }[]).length], [false, 1]);
    },

  // canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
  "a member's workbook is stated by its cleaned copy, the cells its results stand in, and what checking it found":
    async (state, env) => {
      const w = world(state, env);
      const paid = await sheet(w, "paid.csv", [column("vendor")], ["V-000500", "V-501"]);
      const steps = [{ as: "count", op: "count", from: "paid" }];
      const recipe = { method: "bio-calc/2", inputs: [{ name: "paid", kind: "table" }], steps, output: "count" };
      const counted = await calculated(w, { inputs: [{ name: "paid", ref: paid.ref }], recipe });
      // The program's own export of a calculation is a workbook like any other.
      const { file, name } = await w.done("ann", exportCalculation, { calculation: counted });
      const { document, bytes } = await bring(
        w,
        Uint8Array.from(atob(file), (letter) => letter.charCodeAt(0)),
        { name },
      );
      const question = "How many were paid?";
      const { calculation } = await w.done("ann", addWorkbook, {
        capture: sha256(bytes),
        question,
        period,
        focus: null,
      });
      const words = { purpose: "To count them.", sources: "The sheet.", steps: "A count.", limitations: "None known." };
      await w.done("ann", recordMethodNote, { calculation, ...words });
      await w.done("bo", recordSecondCheck, { calculation, outcome: "agrees", note: null });
      await w.settle();

      const target = { kind: "calculation", calculation };
      const draft = await drafted(w, [await finding(w, [{ target } as never])], [document]);
      // What a member has to do before it can be stated is told, and not that it can't be read.
      const early = (await composed(w, draft)).wants.find(({ want }) => want === "calculation_stated");
      assert.deepEqual(early, { want: "calculation_stated", calculation, why: "not_recomputed", told: "readers" });
      await w.done("ann", recomputeWorkbook, { calculation });
      await w.settle();
      await pause();
      const made = await composed(w, draft);
      const [one] = made.evidence.facts.calculations ?? assert.fail(wants(made).join(", "));
      if (one?.workbook == null) assert.fail("no workbook");
      const [material] = made.evidence.facts.materials ?? [];
      const { copy, original, results, recompute, checks } = one.workbook;
      assert.deepEqual([one.recomputed, one.recipe, one.methodNote], ["unbound", null, words]);
      assert.deepEqual([original, material?.travels.as], [material?.sha256, "cleaned_copy"]);
      assert.ok(made.files.some((each) => "calculation" in each && each.is === "workbook" && each.sha256 === copy));
      assert.ok(results.some(({ value: found }) => found === "2"));
      assert.deepEqual([recompute.outcome, checks.map(({ outcome }) => outcome)], ["not_recomputed_here", ["agrees"]]);
      const { faults } = await judged(w, made);
      assert.deepEqual(
        faults.filter(({ check, calculation: at }) => at !== null && check !== "calculation_not_borne_out"),
        [],
      );
    },

  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
  "a count over a frozen table of acts is stated in no case, which says so and brings no file of it, and one over another table is":
    async (state, env) => {
      const w = world(state, env);
      const { ofActs, ofRows, document } = await countsOf(w);
      const caseOn = async (calculation: string, documents: readonly string[]) => {
        const question = await finding(w, [{ target: { kind: "calculation", calculation } } as never]);
        const made = await composed(w, await drafted(w, [question], documents));
        const why = made.wants.flatMap((one) => (one.want === "calculation_stated" ? [one.why] : []));
        const files = made.files.filter((one) => "calculation" in one).length;
        return { why, files, stated: made.evidence.facts.calculations?.map((one) => one.calculation) ?? null };
      };
      assert.deepEqual(await caseOn(ofActs, []), { why: ["acts_table"], files: 0, stated: null });
      const { why, files, stated } = await caseOn(ofRows, [document]);
      assert.deepEqual([why, files > 0, stated], [[], true, [ofRows]]);
    },
});
