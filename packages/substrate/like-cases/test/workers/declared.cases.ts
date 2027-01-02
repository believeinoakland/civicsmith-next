// Which columns of tables that a member declared a calculation goes by, whatever a join or a grouping calls them since.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CalculationId, InputRef } from "@civicsmith/substrate-analysis";
import { declareTable, type TableKey } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { whatItTells } from "../../contract.ts";
import { calculated, inputOf, likeCasesOf, world } from "./world.ts";

/** Has a member bring a list in and declare it a table. */
async function declaring(w: World, header: readonly string[], rows: readonly string[]): Promise<TableKey> {
  const { bytes } = await bring(w, [header.join(","), ...rows].map((one) => `${one}\r\n`).join(""));
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const { key } = await w.done("ann", declareTable, {
    capture: sha256(bytes),
    extent: { whole: "file" },
    columns: header.map((name) => ({ ...column, name })),
    header,
    vintage: null,
    focus: null,
  });
  return key;
}
const period = { value: "2026", precision: "edtf", zone: "America/Los_Angeles" };
/** A calculation of a member's over tables and other calculations. */
async function made(w: World, refs: Readonly<Record<string, InputRef>>, steps: readonly object[], output: string) {
  const names = Object.entries(refs);
  const { id } = await calculated(w, {
    ...{ kind: "count", period, inputs: names.map(([name, ref]) => inputOf(name, ref)) },
    recipe: {
      method: "bio-calc/2",
      inputs: names.map(([name, ref]) => ({ name, kind: "table" in ref ? "table" : "figure" })),
      ...{ steps, output },
    },
  });
  return id;
}

export const Cases = casesObject({
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  "each column read of a declared table is told by its table and its own name, through a join and through a calculation taken in":
    async (state, env) => {
      const w = world(state, env);
      const asked = await declaring(w, ["number", "outcome"], ["P1,denied", "P2,granted"]);
      const people = await declaring(w, ["id", "Race"], ["P1,Black", "P2,White"]);
      const pairs = await declaring(w, ["from", "to"], ["P1,P1", "P2,P2"]);
      const ctx = await w.as("ann");
      const told = (id: CalculationId) => value(whatItTells(likeCasesOf(w), ctx, id));
      const nothing = { states: false, people: [], declared: [], measured: false, ofActs: false };

      const all = await made(w, { a: { table: asked } }, [{ as: "n", op: "count", from: "a" }], "n");
      assert.deepEqual(told(all), nothing);

      const joined = await made(
        w,
        { a: { table: asked }, b: { table: people }, c: { table: pairs } },
        [
          {
            ...{ as: "both", op: "join", left: "a", right: "b", on: { left: "number", right: "id" } },
            crosswalk: { input: "c", left: "from", right: "to" },
          },
          { as: "some", op: "select", from: "both", where: [{ field: "b.Race", test: "eq", value: "Black" }] },
          { as: "n", op: "count", from: "some" },
        ],
        "n",
      );
      const read = [
        { table: asked, column: "number" },
        { table: people, column: "id" },
        { table: pairs, column: "from" },
        { table: pairs, column: "to" },
        { table: people, column: "Race" },
      ];
      assert.deepEqual(told(joined), { ...nothing, declared: read });

      const rest = await made(
        w,
        { whole: { calculation: all }, part: { calculation: joined } },
        [{ as: "left", op: "difference", a: "whole", b: "part" }],
        "left",
      );
      assert.deepEqual(told(rest), { ...nothing, declared: read });
    },
});
