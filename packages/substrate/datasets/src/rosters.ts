// The rosters that a call is told went, read in a letter whose file gave way since, or matched by a crosswalk that was. A
// roster is found by the organisations that its rows name, which go with it, so a note is left on each of them as they do.
// What days it was of is gone too, so it is told on whatever day is asked of. It stands on an organisation, so of what
// went as confidential only whoever could see the document removed is told.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { keepRemovedNote, type NotePlace, type ReadThen, type RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Column } from "../contract.ts";
import { declarationOf, declarationsOf } from "./datasets.ts";
import { toldOf } from "./notes.ts";
import { json, text } from "./shapes.ts";
import type { DatasetsState } from "./state.ts";
import { EXPUNGED, ROSTER_MATCH } from "./tables.ts";

const noted = (organisation: string): NotePlace => ({ of: organisation as Id<string>, field: "rosters" });

/** Declarations of one table by their numbers, as `seenBy` names them: its key is a digest of what went, and isn't kept. */
const declared = (rows: readonly Row[]): Id<string> => rows.map(({ seq }) => Number(seq)).join(",") as Id<string>;
/** Whether the call sees any of those declarations, or did till the file of its letter gave way: by its project, and by
 *  its document, which stays. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const seesDeclared = (state: DatasetsState, ctx: CallContext, named: Id<string>): boolean =>
  named.split(",").some((seq) => {
    const row = declarationOf(state, Number(seq));
    return (
      row !== undefined && state.open(ctx, row.focus) && (row.document === null || state.sees(ctx, text(row.document)))
    );
  });

const read = (row: Row, seenBy: readonly Id<string>[]): ReadThen => ({
  readIn: [text(row.document) as Id<string>],
  seenBy,
  at: text(row.made_at) as Instant,
});

/** What a roster's matches were read in: its own document; and that of each crosswalk they were made through, once no
 *  declaration of that stands. Nothing of one whose columns were taken, whose note was left then. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
function rosterRead(state: DatasetsState, declaration: number): readonly ReadThen[] {
  const row = declarationOf(state, declaration);
  if (row === undefined) return [];
  const itself = declared([row]);
  const through = json<readonly Column[]>(row.columns).flatMap(({ role, resolves }) =>
    (role === "roster_organisation" || role === "roster_person") && resolves !== null && "crosswalk" in resolves
      ? [{ role, rows: declarationsOf(state, resolves.crosswalk) }]
      : [],
  );
  // Whoever may not see how the organisations were matched is told of no roster by them.
  const by = through.flatMap(({ role, rows }) =>
    role === "roster_organisation" && rows.length > 0 ? [declared(rows)] : [],
  );
  const lost = through
    .map(({ rows }) => rows.filter(({ document }) => document !== null))
    .filter((rows) => rows.every((one) => !state.standsIn(text(one.document), text(one.made_at) as Instant)));
  return [
    ...(row.document === null || row.columns === "[]" ? [] : [read(row, [itself, ...by])]),
    ...lost.flat().map((one) => read(one, [itself])),
  ];
}

/** Leaves on each organisation that the rows of these declarations name the note that they go, before the matches or the
 *  columns do; nothing where a letter itself goes, of which nobody is told. */
// canon:tnxf4b — The removal of cited material is never silent
export function keepRosterNotes(state: DatasetsState, tx: Transaction, declarations: readonly number[]): void {
  const { store, record } = state;
  for (const declaration of new Set(declarations)) {
    const named = state.rows(
      sql`SELECT DISTINCT json_extract(resolved, '$.roster_organisation') AS organisation FROM ${ROSTER_MATCH} WHERE declaration = ${declaration} AND json_type(resolved, '$.roster_organisation') IS NOT NULL`,
    );
    if (named.length === 0) continue;
    const rests = rosterRead(state, declaration);
    for (const { organisation } of named)
      keepRemovedNote(tx, { store, record, tables: EXPUNGED }, noted(text(organisation)), rests);
  }
}

/** What the call is told went of the rosters whose rows named any of these organisations, by the matches held still or by
 *  the note left of them. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function rostersRemoved(
  state: DatasetsState,
  ctx: CallContext,
  organisations: readonly string[],
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const matched = state.rows(
    sql`SELECT DISTINCT declaration, json_extract(resolved, '$.roster_organisation') AS organisation FROM ${ROSTER_MATCH} WHERE json_extract(resolved, '$.roster_organisation') IN (SELECT value FROM json_each(${canonicalJson(organisations)}))`,
  );
  return organisations.flatMap((organisation) => {
    const rests = matched
      .filter((one) => one.organisation === organisation)
      .flatMap(({ declaration }) => rosterRead(state, Number(declaration)));
    const what = { holds: "several", rests, about: "party" } as const;
    const { of, field } = noted(organisation);
    return toldOf(state, ctx, of, field, what, (call, named) => seesDeclared(state, call, named));
  });
}
