// Whether a calculation may tell of a few people by their race, by where its list came from.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import { sightOnNone } from "../../contract.ts";
import { Eyes } from "../../src/sight.ts";
import { tellsOfFew } from "../../src/small-counts.ts";
import { factsOf, world } from "./world.ts";

/** Four Black applicants, who handed in five papers, and fifteen White ones, all but three of whom were denied. */
const LIST = [
  "Race,outcome,papers",
  "Black,denied,2",
  ...Array.from({ length: 3 }, () => "Black,denied,1"),
  ...Array.from({ length: 12 }, () => "White,denied,1"),
  ...Array.from({ length: 3 }, () => "White,granted,1"),
]
  .map((row) => `${row}\r\n`)
  .join("");
const HEADER = ["Race", "outcome", "papers"];
async function declared(w: World, bytes: Uint8Array) {
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const { key } = await w.done("ann", declareTable, {
    ...{ capture: sha256(bytes), extent: { whole: "file" } },
    columns: HEADER.map((name) => ({ ...column, name, type: name === "papers" ? "integer" : "string" })),
    ...{ header: HEADER, vintage: null, focus: null },
  } as never);
  return { table: key };
}
type Ref = { readonly table: string } | { readonly calculation: string };
async function calculated(w: World, refs: Readonly<Record<string, Ref>>, steps: readonly object[], output: string) {
  const names = Object.entries(refs);
  const { id } = await w.done("ann", createCalculation, {
    question: "How many asked for a permit?",
    terms: { counts: "applicants", population: null, definition: null, measuresOn: null },
    period: { value: "2025", precision: "edtf", zone: "America/Halifax" },
    kind: "count",
    inputs: names.map(([name, ref]) => ({ name, ref })),
    recipe: {
      method: "bio-calc/2",
      inputs: names.map(([name, ref]) => ({ name, kind: "table" in ref ? "table" : "figure" })),
      ...{ steps, output },
    },
    ...{ threshold: null, methodNote: null, evidenceOf: [], focus: null },
  } as never);
  return id as Id<"CALC">;
}
const count = { op: "count" } as const;
const groups = { as: "groups", op: "group", from: "a", by: ["Race"], measure: count };
const ofBlack = { as: "some", op: "select", from: "a", where: [{ field: "Race", test: "eq", value: "Black" }] };

export const Cases = casesObject({
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a calculation that goes by race over a list that a member brought may tell of a few, by a group and through another calculation too, and over one that was public none does":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      const small = async (id: Id<"CALC">, who: Who = "ann") =>
        tellsOfFew(Eyes.of(sightOnNone(factsOf(w), await w.as(who))), id);
      const made = async (a: Ref) => {
        const each = (steps: readonly object[], output: string) => calculated(w, { a }, steps, output);
        return {
          grouped: await each([groups], "groups"),
          // That there are two groups tells of nobody, but which numbers it gives isn't asked.
          many: await each([groups, { as: "many", from: "groups", ...count }], "many"),
          share: await each([ofBlack, { as: "n", op: "share", part: "some", whole: "a", field: "papers" }], "n"),
          black: await each([ofBlack, { as: "n", from: "some", ...count }], "n"),
          all: await each([{ as: "n", from: "a", ...count }], "n"),
          granted: await each(
            [
              { ...ofBlack, where: [{ field: "outcome", test: "eq", value: "granted" }] },
              { as: "n", from: "some", ...count },
            ],
            "n",
          ),
        };
      };
      const mine = await made(await declared(w, (await bring(w, LIST, { limitedTo: [TIPS] })).bytes));
      assert.deepEqual([await small(mine.grouped), await small(mine.black)], ["may", "may"]);
      assert.deepEqual([await small(mine.share), await small(mine.many)], ["may", "may"]);
      assert.deepEqual([await small(mine.all), await small(mine.granted)], ["none", "none"]);
      const rest = await calculated(
        w,
        { whole: { calculation: mine.all }, part: { calculation: mine.black } },
        [{ as: "left", op: "difference", a: "whole", b: "part" }],
        "left",
      );
      assert.equal(await small(rest), "may");
      assert.deepEqual([await small(mine.grouped, "dee"), await small(rest, "dee")], ["unseen", "unseen"]);

      // The same rows in another file, that anybody could get.
      const { bytes } = await capture(w, "https://port.example.gov/asked", `${LIST}White,denied,1\r\n`);
      const open = await made(await declared(w, bytes));
      assert.deepEqual([await small(open.grouped), await small(open.black)], ["none", "none"]);
    },
});
