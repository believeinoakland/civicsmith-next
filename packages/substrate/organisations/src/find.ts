// What organisations answers to a search: its standing lines, in the order recorded and as the call's sight allows. A
// member's declared tie is never answered or counted, whoever calls.
import type { Validity } from "@civicsmith/found-civil-time";
import { type Holding, instantHeld, keysHeld, validDuring } from "@civicsmith/found-query";
import {
  type FindDeclaration,
  type FindField,
  type FindRecord,
  type FindSource,
  findField,
  findParts,
  type RecordedAt,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Line } from "../contract.ts";
import { CAPACITIES, LINE_KINDS, LINE_ROLES, LINE_TYPE } from "./declare.ts";
import { lineView } from "./lines.ts";
import { text } from "./shapes.ts";
import type { OrgState, Standing } from "./state.ts";
import { LINE } from "./tables.ts";
import { inOrder } from "./validity.ts";

export const ORGANISATIONS_LOOK_MAX = 2000 as const;

/** How many rows one statement of a look reads. */
const ROWS = 200;

export const ORGANISATIONS_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("line_kind", "closed", { values: LINE_KINDS }),
  findField("role", "closed", { values: [...new Set(Object.values(LINE_ROLES).flat())] }),
  findField("capacity", "closed", { values: CAPACITIES }),
  findField("title", "text"),
  findField("from", "id"),
  findField("to", "id"),
  findField("grade", "grade"),
  findField("recorded", "date"),
]);

/** What a line gives a search, and how it is answered. */
function candidate(line: Line): FindRecord {
  const from = "entity" in line.from ? line.from.entity : "";
  const to = line.to.entity;
  const statement = "testimony" in line.basis ? line.basis.testimony.statement : null;
  const { kind, role, capacity, title } = line;
  const valid = inOrder(line.valid) as unknown as Validity;
  const concerns = [from, to] as readonly string[] as readonly Id<string>[];
  const passages = "passage" in line.basis ? [line.basis.passage] : [];
  const cites = passages.map((one) => ({ document: one.document as Id<string>, extent: one.extent as never }));
  const fields: Readonly<Record<string, Holding | null>> = {
    line_kind: keysHeld(kind),
    role: keysHeld(role),
    capacity: keysHeld(capacity),
    title: title === null ? null : { holds: "text", texts: [title] },
    from: keysHeld(from),
    to: keysHeld(to),
    grade: { holds: "grade", letter: line.assertion.letter },
    recorded: instantHeld(line.at),
  };
  return {
    place: { at: line.at, id: line.id },
    type: LINE_TYPE,
    concerns: () => concerns,
    cites: () => cites,
    texts: () => [title, statement].filter((one): one is string => one !== null),
    field: (name) => fields[name] ?? null,
    during: (on, zone) => validDuring(valid, on, zone),
    item: () => ({
      record: line.id as string as Id<string>,
      type: LINE_TYPE,
      shown: findParts({
        line_kind: kind,
        from,
        to,
        role: role ?? undefined,
        capacity: capacity ?? undefined,
        title: title ?? undefined,
        statement: statement ?? undefined,
        machine_written: line.machineWritten,
        recorded: line.at,
      }),
      concerns,
      cites,
      grounds: {
        basis: { cites: cites.map((one) => one.document) },
        grade: line.assertion,
        ...(line.ends === null ? {} : { ends: line.ends }),
      },
      valid,
    }),
  };
}

/** A standing line as the call reads it, or `null` where it is withdrawn or not one the call may see. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
// canon:p80hn5 — A fact from a public document follows that document's visibility
function standing(state: OrgState, ctx: CallContext, row: Row, stands: Standing): Line | null {
  const line = lineView(state, ctx, row, "no ties", stands);
  return line === null || line.withdrawn !== null ? null : line;
}

/** Every standing line the call may see, in the order recorded, read a few rows at a time so a look stops where it is
 *  told to. A place names the instant recorded, never a count of rows, which would tell how many the call may not see. */
function records(state: OrgState, ctx: CallContext): FindSource {
  return function* (after) {
    let [at, id] = after === null ? ["", ""] : [after.at, after.id];
    for (;;) {
      const rows = state.rows(
        sql`SELECT * FROM ${LINE} WHERE (made_at, id) > (${at}, ${id}) ORDER BY made_at, id LIMIT ${ROWS}`,
      );
      // A look may pause between two of these and go on later.
      const stands = state.standing();
      for (const row of rows) {
        const line = standing(state, ctx, row, stands);
        if (line !== null) yield candidate(line);
      }
      const last = rows.at(-1);
      if (last === undefined || rows.length < ROWS) return;
      [at, id] = [text(last.made_at), text(last.id)];
    }
  };
}

/** The standing lines citing a document the call may see, with who recorded each. */
function* recordedIn(state: OrgState, ctx: CallContext, document: string): Iterable<RecordedAt> {
  if (!state.sees(ctx, document)) return;
  const stands = state.standing();
  for (const row of state.rows(sql`SELECT * FROM ${LINE} WHERE document = ${document} ORDER BY made_at, id`)) {
    const line = standing(state, ctx, row, stands);
    if (line !== null && "passage" in line.basis)
      yield {
        record: line.id as string as Id<string>,
        type: LINE_TYPE,
        extent: line.basis.passage.extent as never,
        recordedBy: line.by as string as RecordedAt["recordedBy"],
      };
  }
}

/** What organisations declares to a search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const organisationsFind = (state: OrgState): FindDeclaration => ({
  ...searchOver(
    ORGANISATIONS_FIND_FIELDS,
    () => ({ zone: state.zone(), most: ORGANISATIONS_LOOK_MAX, places: /^\d{4}-/ }),
    (ctx) => records(state.serve(), ctx),
  ),
  recordedAt: (ctx, ask) => ({
    ok: true,
    value: recordedWithin(recordedIn(state.serve(), ctx, ask.document), ask, ORGANISATIONS_LOOK_MAX),
  }),
});
