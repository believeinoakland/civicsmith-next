// The sheets, rows and columns that a workbook hides, which are told among what it holds beside its text. The reader of
// its text says of a unit alone that it is hidden, so the file is read once more, whole, as the reading ends.
import { type HiddenPart, readWorkbook } from "@civicsmith/found-formats";
import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type * as C from "../../contract.ts";
import { aboutOf, putAbout, putBeside } from "../body.ts";
import { ownFile, wholeFile } from "../parts/file.ts";
import { beginTry, failTry, goOn, passTry, takeBackTry } from "../queue.ts";
import { rangeOf } from "../regions.ts";
import type { State } from "../state.ts";
import type { BodyOf } from "../units.ts";
import { BATCH_UNITS } from "../values.ts";
import type { Ends } from "./end.ts";
import { landing } from "./run.ts";
import { type Found, saveLadder } from "./saved.ts";

const WORKBOOKS: ReadonlySet<string | null> = new Set(["xlsx", "xls", "ods"]);
export const isWorkbook = ({ carried }: Pick<Found, "carried">): boolean =>
  WORKBOOKS.has(carried.detection?.format ?? null);

const STEP = "hidden-parts";
/** Codes of storage, which another try may pass. */
const PASSES: readonly string[] = ["files_unavailable", "file_absent"];
/** Lands what a workbook hides, and answers whether the reading may go on ending: not where nothing may land any more, nor
 *  where the file is to be asked for again, the row being moved in either case. A workbook larger than is read whole, one
 *  its reader refuses and one that was tried as often as a step may be leave it unsaid that such things were looked for.
 *  `isForGood`: nothing that may throw is run again. */
export async function landHidden(
  run: Ends,
  sheets: ReadonlyMap<string, SheetFacts> | null,
  isForGood: boolean,
): Promise<boolean> {
  const { state, ctx, held, row } = run;
  if (!isWorkbook(run.ladder) || run.ladder.carried.hidden === "told") return true;
  const of: BodyOf = { document: row.document, body: run.ladder.body };
  const go = isForGood ? null : beginTry(state, held, STEP);
  if (go !== null && !go.go && go.why === "lost") return false;
  const read = go?.go === true ? await hiddenIn(state, ctx, row.document) : null;
  if (typeof read === "string" && PASSES.includes(read)) {
    const then = landing(run, STEP, (tx) => failTry(state, tx, held, STEP, read));
    if (then !== "spent") return false;
  } else if (typeof read === "string") {
    landing(run, STEP, (tx) => {
      takeBackTry(tx, held, STEP);
      goOn(state, tx, held);
    });
    return false;
  }
  const found = Array.isArray(read) ? (read as readonly HiddenPart[]) : null;
  const items = (found ?? []).map((one) => itemOf(one, sheets?.get(one.sheet) ?? null));
  for (;;) {
    const { hidden: from } = run.ladder.carried;
    if (from === "told") return true;
    const to = from + BATCH_UNITS;
    const isLast = to >= items.length;
    const kept = landing(run, STEP, (tx) => {
      putBeside(state, tx, of, items.slice(from, to));
      if (isLast) passTry(tx, held, STEP);
      const { lookedFor } = aboutOf(state, of);
      // Where the rest of what it holds could not be looked for, comments among it, neither was all of this kind.
      if (isLast && found !== null && lookedFor.length > 0)
        putAbout(state, tx, of, { lookedFor: [...lookedFor, "envelope"] });
      const carried = { ...run.ladder.carried, hidden: isLast ? ("told" as const) : to };
      return saveLadder(state, tx, row.document, run.ladder, { carried }, null);
    });
    if (kept === null) return false;
    run.ladder = kept;
  }
}
/** What the file hides, in the workbook's order; `null` where that can't be told of it; or the code by which the file was
 *  refused, which says nothing of the workbook. */
async function hiddenIn(
  state: State,
  ctx: Ends["ctx"],
  document: Ends["row"]["document"],
): Promise<readonly HiddenPart[] | string | null> {
  const file = await ownFile(state, ctx, document);
  if (!file.ok) return file.code;
  const bytes = await wholeFile(file.value, readBounds.table.bytes.standard);
  if (!bytes.ok) return bytes.code === "over-limit" ? null : bytes.code;
  const workbook = await readWorkbook(bytes.value);
  if (!workbook.ok) return null;
  const order = new Map(workbook.sheets.map(({ name }, i) => [name, i]));
  return [...workbook.hidden].sort((a, b) => (order.get(a.sheet) ?? 0) - (order.get(b.sheet) ?? 0));
}

/** The largest grid a program writes, for a format that fixes none. */
const GRID = { rows: 1_048_576, columns: 16_384 };
function itemOf(one: HiddenPart, facts: SheetFacts | null): C.BesideItem {
  const { sheet } = one;
  const grid = { bottom: facts?.formatRows ?? GRID.rows, right: facts?.formatColumns ?? GRID.columns };
  const all = { top: 1, left: 1, ...grid };
  const [item, block, ref] =
    one.what === "sheet"
      ? (["hidden-sheet", all, sheet] as const)
      : one.what === "rows"
        ? (["hidden-rows", { ...all, top: one.first, bottom: one.last }, `${sheet}!${one.first}:${one.last}`] as const)
        : (["hidden-columns", { ...all, left: one.first, right: one.last }, refOfColumns(one)] as const);
  const at: Extent = { kind: "sheet-range", ref, sheet, range: rangeOf(block) };
  return { of: "envelope", item, change: null, place: null, at, author: null, date: null, text: null };
}
/** Whole columns as a program names them, `Sheet1!B:C`. */
function refOfColumns({
  sheet,
  first,
  last,
}: {
  readonly sheet: string;
  readonly first: number;
  readonly last: number;
}) {
  const letters = rangeOf({ top: 1, left: first, bottom: 1, right: last }).replaceAll("1", "");
  return `${sheet}!${letters}`;
}
