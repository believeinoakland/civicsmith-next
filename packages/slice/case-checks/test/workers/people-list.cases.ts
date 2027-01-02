// What a case gives of a calculation that goes by people's race: its figure, where the list was public, and none where it
// wasn't, once the case calls that fact material; and that it is found behind a join and behind a calculation taken in.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { checkHomeDetails, homeDetails } from "@civicsmith/slice-case-evidence";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type World } from "@civicsmith/world";
import { calculated, column, composed, drafted, finding, pause, sheet } from "./support.ts";
import { world } from "./world.ts";

type Calculation = Id<"CALC">;
const recipe = (names: readonly string[], steps: readonly object[], output: string, kind = "table") => ({
  ...{ method: "bio-calc/2", inputs: names.map((name) => ({ name, kind })) },
  ...{ steps, output },
});
/** What the case of a finding on a calculation states and wants of it: as its draft has it, and once it calls the race of
 *  those it counts material. */
async function told(w: World, draft: string, question: string, calculation: Calculation) {
  const cites = [
    { to: "finding", question },
    { to: "calculation", calculation },
  ];
  const person_facts = [{ key: "f", fact: "Race", why: "The rule is of it.", cites }];
  const read = async (words: Readonly<Record<string, unknown>>) => {
    const made = await composed(w, draft, {}, "ann", words);
    const found = made.wants.flatMap((one) => (one.want === "person_facts_said" ? one.found : []));
    return {
      asked: found.flatMap((one) => ("calculation" in one && one.calculation === calculation ? one.headings : [])),
      why: made.wants.flatMap((one) =>
        one.want === "calculation_stated" && one.calculation === calculation ? [one.why] : [],
      ),
      files: made.files.some((one) => "calculation" in one && one.calculation === calculation),
      stated: made.evidence.facts.calculations?.some((one) => one.calculation === calculation) ?? null,
    };
  };
  return { asIs: await read({}), material: await read({ person_facts }) };
}
const ASKED = { asked: ["Race"], why: [], files: true, stated: true };
const REFUSED = { asked: [], why: ["people_list"], files: false, stated: null };
const STATED = { asked: [], why: [], files: true, stated: true };

export const Cases = casesObject({
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  "a count by race that the case calls material is stated where anybody could get the list, by a member's word too, and else refused":
    async (state, env) => {
      const w = world(state, env);
      const columns = [column("Race"), column("outcome")];
      const asked = await sheet(w, "asked.csv", columns, ["Black,denied", "White,granted"]);
      const steps = [{ as: "n", op: "group", from: "a", by: ["Race"], measure: { op: "count" } }];
      const calculation = await calculated(w, {
        inputs: [{ name: "a", ref: asked.ref }],
        recipe: recipe(["a"], steps, "n"),
      });
      const question = await finding(w, [{ target: { kind: "calculation", calculation } } as never]);
      const draft = await drafted(w, [question], [asked.document]);
      assert.deepEqual(await told(w, draft, question, calculation), { asIs: ASKED, material: REFUSED });

      await pause();
      const on = { project: TIPS, draft, document: asked.document };
      const { shown } = await w.done("ann", homeDetails, on);
      const publicAt = { address: "https://port.example.gov/asked" };
      await w.done("ann", checkHomeDetails, { ...on, shown, notPersonal: [], marked: [], lists: null, publicAt });
      await w.settle();
      await pause();
      assert.deepEqual(await told(w, draft, question, calculation), { asIs: ASKED, material: STATED });
    },

  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a count by race is found where the column came in by a join, and where another calculation takes it in": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const asked = await sheet(w, "asked.csv", [column("number"), column("outcome")], ["P1,denied", "P2,granted"]);
    const people = await sheet(w, "people.csv", [column("id"), column("Race")], ["P1,Black", "P2,White"]);
    const pairs = await sheet(w, "pairs.csv", [column("from"), column("to")], ["P1,P1", "P2,P2"]);
    const joined = await calculated(w, {
      inputs: [
        { name: "a", ref: asked.ref },
        { name: "b", ref: people.ref },
        { name: "c", ref: pairs.ref },
      ],
      recipe: recipe(
        ["a", "b", "c"],
        [
          {
            ...{ as: "both", op: "join", left: "a", right: "b", on: { left: "number", right: "id" } },
            crosswalk: { input: "c", left: "from", right: "to" },
          },
          { as: "some", op: "select", from: "both", where: [{ field: "b.Race", test: "eq", value: "Black" }] },
          { as: "n", op: "count", from: "some" },
        ],
        "n",
      ),
    });
    const all = await calculated(w, {
      inputs: [{ name: "a", ref: asked.ref }],
      recipe: recipe(["a"], [{ as: "n", op: "count", from: "a" }], "n"),
    });
    const rest = await calculated(w, {
      inputs: [
        { name: "whole", ref: { calculation: all } },
        { name: "part", ref: { calculation: joined } },
      ],
      recipe: recipe(["whole", "part"], [{ as: "left", op: "difference", a: "whole", b: "part" }], "left", "figure"),
    });
    for (const calculation of [joined, rest]) {
      const question = await finding(w, [{ target: { kind: "calculation", calculation } } as never]);
      const draft = await drafted(w, [question], [asked.document, people.document, pairs.document]);
      assert.deepEqual(await told(w, draft, question, calculation), { asIs: ASKED, material: REFUSED });
    }
  },
});
