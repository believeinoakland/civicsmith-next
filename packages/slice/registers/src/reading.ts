// A row read with its versions, and rows read by their ids.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { REGISTERS_PAGE_MAX } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { removedAlready, rowAsked, rowHeld } from "./asked.ts";
import { ROWS_ANSWER_MAX } from "./bounds.ts";
import { jobOf, type RowRow } from "./moving.ts";
import { bytesOf, historyIn, isVersionKept, registerRows, type Shelf, shelfFor, versionOf } from "./rows.ts";
import { numberAt, positionAt, State } from "./state.ts";
import { cellsOf, keptAt } from "./texts.ts";
import { accept, jsonOf, limitOf, refuse, there } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T extends JsonValue, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;

/** A row with what it is told by. One whose last document was expunged, though its mark isn't written yet, answers as
 *  the removed row it is about to be. */
export async function shelved(state: State, ctx: CallContext, id: string) {
  const found = rowAsked(state, id);
  if (!found.ok) return found;
  const row = found.value;
  const shelf = await shelfFor(state, ctx, [row]);
  if (historyIn(shelf, row).runs.length > 0) return accept({ row, shelf });
  const kept = keptAt(
    state,
    [...shelf.ready.texts.values()].map((text) => text.kept),
  );
  const going = [...kept.values()].flatMap(({ n, register, part }) => {
    const job = jobOf(state, register, part, "bar")?.job;
    return job?.job === "bar" ? job.of.filter((one) => one.kept === n) : [];
  });
  return removedAlready(there(going[0], "why the row's last document went"));
}
export const oneRow = async (shelf: Shelf, row: RowRow): Promise<C.RegisterRow> =>
  there((await registerRows(shelf, [row]))[0], "the row");

export async function readRun(
  state: State,
  ctx: CallContext,
  { row: asked, after, limit }: ArgsOf<typeof C.readRow>,
): Promise<AnswerOf<typeof C.readRow>> {
  if (ctx.class === "assistant") return refuse("assisted_waits");
  const found = await shelved(state, ctx, asked);
  if (!found.ok) return found;
  const { row, shelf } = found.value;
  const list = jsonOf(["row", row.row]);
  const { runs } = historyIn(shelf, row);
  // It is judged of every version, not of a page's, or one that is given could not be reached past those kept.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if (runs.every((run) => isVersionKept(shelf, run))) return refuse("not_a_session");
  let begins = 0;
  if (after !== null) {
    // Each version is known by the file that is told to have it first.
    const from = numberAt(state, list, after);
    begins = from.ok ? runs.findIndex((run) => run.from === from.value) + 1 : 0;
    if (begins === 0) return refuse("position_malformed");
  }
  const page = runs.slice(begins, begins + limitOf(limit, REGISTERS_PAGE_MAX));
  const cells = await cellsOf(
    state,
    page.map(({ text }) => there(shelf.ready.texts.get(text), "a text")),
  );
  const items: C.RowVersion[] = [];
  let bytes = 0;
  for (const run of page) {
    const version = versionOf(shelf, run, cells.get(run.text) ?? null);
    bytes += bytesOf(version);
    if (items.length > 0 && bytes > ROWS_ANSWER_MAX) break;
    items.push(version);
  }
  const last = page[items.length - 1];
  const whole = await oneRow(shelf, row);
  return accept({
    row: whole,
    items,
    next: last !== undefined && begins + items.length < runs.length ? positionAt(state, list, last.from) : null,
  });
}

// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export const rowsNamed: typeof C.rowsNamed = async (registers, ctx, rows) => {
  if (rows.length > REGISTERS_PAGE_MAX) throw new TypeError("registers: more rows were asked for than one page holds");
  const state = State.of(registers);
  const held = rows.map((id) => rowHeld(state, id));
  const shelf = await shelfFor(state, ctx, [
    ...new Map(held.flatMap((row) => (row === null ? [] : [[row.n, row] as const]))).values(),
  ]);
  const answers: (C.RegisterRow | null)[] = [];
  let bytes = 0;
  for (const row of held) {
    const read = row === null || historyIn(shelf, row).runs.length === 0 ? null : await oneRow(shelf, row);
    const isRead = read !== null && read.latest.heldFrom === null;
    bytes += isRead ? bytesOf(read.latest) : 0;
    if (answers.length > 0 && bytes > ROWS_ANSWER_MAX) break;
    answers.push(isRead ? read : null);
  }
  return answers;
};
