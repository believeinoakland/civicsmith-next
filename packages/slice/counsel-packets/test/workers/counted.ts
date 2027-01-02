// A count of people by race in a list that wasn't public, and a question that rests on it.
import { sha256 } from "@civicsmith/kernel-grammar";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { cited, opened } from "@civicsmith/world/slice-inquiry";

export const FOUR = "4 Black applicants were turned away.";
export const FEWER = "Fewer than ten Black applicants were turned away.";
/** A question on which a count of applicants by race rests, of a list that a member brought. */
export async function counted(w: World, hidden = false): Promise<string> {
  const rows = `Race\r\n${"Black\r\n".repeat(4)}${"White\r\n".repeat(hidden ? 12 : 11)}`;
  const { bytes } = await bring(w, rows, { limitedTo: hidden ? [DUES] : null });
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const { key } = await w.done("ann", declareTable, {
    ...{ capture: sha256(bytes), extent: { whole: "file" }, columns: [{ ...column, name: "Race" }] },
    ...{ header: ["Race"], vintage: null, focus: null },
  } as never);
  const { id: calculation } = await w.done("ann", createCalculation, {
    question: "How many were turned away?",
    terms: { counts: "applicants", population: null, definition: null, measuresOn: null },
    period: { value: "2025", precision: "edtf", zone: "America/Los_Angeles" },
    kind: "count",
    inputs: [{ name: "a", ref: { table: key } }],
    recipe: {
      method: "bio-calc/2",
      inputs: [{ name: "a", kind: "table" }],
      steps: [{ as: "n", op: "group", from: "a", by: ["Race"], measure: { op: "count" } }],
      output: "n",
    },
    ...{ threshold: null, methodNote: null, evidenceOf: [], focus: null },
  } as never);
  const question = await opened(w, hidden ? "Who was turned away, by race?" : "Were they turned away by race?", {
    project: TIPS,
  });
  await cited(w, question, { target: { kind: "calculation", calculation } } as never, { limited: hidden });
  return question;
}
