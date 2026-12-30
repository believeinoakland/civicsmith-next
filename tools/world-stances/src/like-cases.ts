// `substrate/like-cases` in a world of `tools/world`, for the slices that ask it whether a calculation may leave the team;
// and one calculation that goes by a frozen table of an office's acts, beside one that goes by another table.
import { sha256 } from "@civicsmith/kernel-grammar";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable, freezeUses } from "@civicsmith/substrate-datasets";
import { LIKE_CASES_PACKAGE, startLikeCases } from "@civicsmith/substrate-like-cases";
import { starter, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { analysisOf, datasetsOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { timeOf } from "@civicsmith/world/substrate-time";

export const likeCasesOf = starter("substrate-like-cases", (w) =>
  value(
    startLikeCases({
      ops: w.holds(LIKE_CASES_PACKAGE).ops,
      datasets: datasetsOf(w),
      analysis: analysisOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      dimensions: everyDimension(w),
      jurisdiction: w.jurisdiction,
    }),
  ),
);

/** What both of the counts below are asked. */
export const COUNTED = "How many of the 40 permits were looked at?";
/** Two counts that a member calculated: of the rows of a frozen table of acts, which holds none here, and of a table of
 *  two rows that was read in from a document. */
export async function countsOf(
  w: World,
): Promise<{ readonly ofActs: string; readonly ofRows: string; readonly document: string }> {
  const counted = async (table: string) =>
    (
      await w.done("ann", createCalculation, {
        question: COUNTED,
        terms: { counts: "permits", population: null, definition: null, measuresOn: null },
        period: { value: "2025", precision: "edtf", zone: "America/Halifax" },
        kind: "count",
        inputs: [{ name: "rows", ref: { table } }],
        recipe: {
          method: "bio-calc/2",
          inputs: [{ name: "rows", kind: "table" }],
          steps: [{ as: "count", op: "count", from: "rows" }],
          output: "count",
        },
        ...{ threshold: null, methodNote: null, evidenceOf: [], focus: null },
      } as never)
    ).id as string;
  const { document, bytes } = await bring(w, "permit\r\nP-1\r\nP-2\r\n");
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const { key } = await w.done("ann", declareTable, {
    ...{ capture: sha256(bytes), extent: { whole: "file" }, columns: [{ ...column, name: "permit" }] },
    ...{ header: ["permit"], vintage: null, focus: null },
  } as never);
  const uses = { powers: null, office: null, from: null, to: null, classBy: null, focus: null };
  const { table } = await w.done("ann", freezeUses, uses);
  return { ofActs: await counted(table.key), ofRows: await counted(key), document };
}
