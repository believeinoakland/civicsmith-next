// Whether the call may see a set or a draw, and what a draw drew and how each thing drawn stands by its visits: the one
// answer to each, asked by every act and read here and by what is offered to the package that computes.
import { type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { DrawStanding } from "../contract.ts";
import { tableRow } from "./datasets.ts";
import { heldList, listOf } from "./lists.ts";
import { json, text } from "./shapes.ts";
import type { DatasetsState } from "./state.ts";
import { DRAW, FROZEN_SET, VISIT } from "./tables.ts";

/** A capture grade nothing settles. */
export const UNDETERMINED_CAPTURE: Grade = { scale: "capture", letter: null };

/** The weakest of the grades given; with none, undetermined. */
export const weakest = (grades: readonly Grade[]): Grade =>
  grades.reduce<Grade | null>((a, b) => (a === null ? b : weakerGrade(a, b)), null) ?? UNDETERMINED_CAPTURE;

/** A frozen set held, by its first freezing not fenced from the call, when the call may see every id it holds. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export function setRow(state: DatasetsState, ctx: CallContext, key: string): Row | null {
  const row = state
    .rows(sql`SELECT * FROM ${FROZEN_SET} WHERE key = ${key} ORDER BY seq`)
    .find((one) => state.open(ctx, one.focus));
  if (row === undefined) return null;
  return idsOf(state, key).every((id) => state.sees(ctx, id)) ? row : null;
}

/** The ids of a set, in their order. */
export const idsOf = (state: DatasetsState, set: string): readonly string[] => heldList<string>(state, listOf.ids(set));

/** Whether the call may see what a draw is made from: a frozen set, or a table. */
export const frameSeen = (state: DatasetsState, ctx: CallContext, key: string): boolean =>
  setRow(state, ctx, key) !== null || tableRow(state, ctx, key) !== null;

/** Whether the call may see a draw from what it sees already: it was not made in a project fenced from the call, and
 *  the testimony and exhibits of every visit to it are seen. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const drawSeen = (state: DatasetsState, ctx: CallContext, row: Row): boolean =>
  state.open(ctx, row.focus) &&
  state
    .rows(sql`SELECT testimony, exhibits FROM ${VISIT} WHERE draw = ${text(row.key)}`)
    .every((visit) =>
      [text(visit.testimony), ...json<readonly string[]>(visit.exhibits)].every((id) => state.sees(ctx, id)),
    );

/** A draw held, when the call may see it and what it was drawn from. */
export function drawRow(state: DatasetsState, ctx: CallContext, key: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${key}`);
  if (row === undefined || !drawSeen(state, ctx, row)) return null;
  return frameSeen(state, ctx, text(row.frame)) ? row : null;
}

/** The name a row of a declared table has as a thing drawn. */
export const rowName = (table: string, row: number): string => `${table}:${row}`;

/** The name of what a visit to a draw was made to, from how the visit holds it: a declared table's row by its number. */
export const visitedOf = (draw: Row, item: unknown): string =>
  /^\d+$/.test(text(item)) ? rowName(text(draw.frame), Number(item)) : text(item);

/** One thing drawn: its name, and the number of the row it names, for one of a declared table (`null` otherwise). */
export type Drawn = { readonly item: string; readonly row: number | null };

/** The things a draw drew, in rank order. A table's are held as the numbers of its rows, and named as they are read. */
export const drawnOf = (state: DatasetsState, row: Row): readonly Drawn[] =>
  heldList<string | number>(state, listOf.drawn(text(row.key))).map((one) =>
    typeof one === "number" ? { item: rowName(text(row.frame), one), row: one } : { item: one, row: null },
  );

/** The names of the things a draw drew, in rank order. */
export const sampleOf = (state: DatasetsState, row: Row): readonly string[] =>
  drawnOf(state, row).map(({ item }) => item);

/** How each thing drawn stands by its visits: yes or no where they agree, disagree where they find both, could not tell
 *  where none finds either, and not visited where there is none. */
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
export function standingsOf(
  state: DatasetsState,
  draw: Row,
  sample: readonly string[],
): readonly { readonly item: string; readonly standing: DrawStanding }[] {
  const found = new Map<string, Set<string>>();
  for (const visit of state.rows(sql`SELECT item, finding FROM ${VISIT} WHERE draw = ${text(draw.key)}`)) {
    const item = visitedOf(draw, visit.item);
    found.set(item, (found.get(item) ?? new Set()).add(text(visit.finding)));
  }
  return sample.map((item) => {
    const findings = found.get(item);
    if (findings === undefined) return { item, standing: "not_visited" };
    const [yes, no] = [findings.has("yes"), findings.has("no")];
    return { item, standing: yes && no ? "disagree" : yes ? "yes" : no ? "no" : "could_not_tell" };
  });
}

/** The grade of what rests on a draw's visits to the items that `counts` says count: testimony's, naming who made the
 *  first of them recorded, since a grade names one member and every visit names its own; `null` where there is none. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
export function accountOf(state: DatasetsState, draw: Row, counts: (item: string) => boolean): Grade | null {
  const first = state
    .rows(sql`SELECT item, author FROM ${VISIT} WHERE draw = ${text(draw.key)} ORDER BY seq`)
    .find((visit) => counts(visitedOf(draw, visit.item)));
  return first === undefined ? null : { scale: "testimony", letter: "D", author: text(first.author) as Actor };
}
