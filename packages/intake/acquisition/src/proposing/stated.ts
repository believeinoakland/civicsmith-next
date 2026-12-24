// The readings members put their names to: held beside a document's own reading and never in it.
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
import type { Extent } from "@civicsmith/found-passages";
import type { Cap, Step } from "@civicsmith/found-text-chain";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Instant, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { findable, unfindable } from "../names.ts";
import { stillThere } from "../places.ts";
import { disown, owe } from "../queue.ts";
import { firstEnded, type HeldText } from "../standing.ts";
import { asFlag, asJson, flagIn, jsonIn, longJson, putLongJson, runIn, type State, textIn } from "../state.ts";
import { LONG, STATED, STATED_NAME } from "../tables.ts";
import { plain } from "../values.ts";
import { capWithStep, gradeOf, standsOn, stepOf } from "./earned.ts";
import { cellWords, type Judged, sourceStands } from "./judged.ts";

export type StatedRow = Omit<C.StatedReading, "holds"> & {
  readonly n: number;
  readonly of: C.StatedReading["holds"]["of"];
  readonly stands: StandsHeld | null;
};
/** What stands behind a table or a cleaned text: the cap as it was computed when it was taken up, and the machine's step it
 *  was computed with, so that no later calibration and no other reading of the document moves either. */
type StandsHeld = { readonly on: "text"; readonly cap: Cap | null; readonly step: Step } | { readonly on: "member" };
type ContentHeld =
  | Extract<C.ReadingContent, { readonly of: "table" }>
  | (Extract<C.ReadingContent, { readonly of: "cleaned" }> & { readonly digest: Sha256Hex });

const statedIn = (row: Row): StatedRow => ({
  n: Number(row.n),
  stated: String(row.stated) as C.StatedReadingId,
  document: String(row.document) as InformationId,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  of: String(row.holds) as StatedRow["of"],
  stands: jsonIn(row.stands),
  from:
    row.proposal === null
      ? null
      : ({ proposal: String(row.proposal), uptake: String(row.uptake), machine: jsonIn(row.machine) } as NonNullable<
          C.StatedReading["from"]
        >),
  justification: textIn(row.justification),
  withdrawn:
    row.withdrawn_at === null
      ? null
      : { at: String(row.withdrawn_at) as Instant, reason: String(row.withdrawn_reason) },
});
export function statedRow(state: State, stated: string): StatedRow | null {
  const row = state.row(sql`SELECT * FROM ${STATED} WHERE stated = ${stated}`);
  return row === null ? null : statedIn(row);
}
export const statedBefore = (state: State, document: string, before: number, most: number): readonly StatedRow[] =>
  state
    .rows(sql`SELECT * FROM ${STATED} WHERE document = ${document} AND n < ${before} ORDER BY n DESC LIMIT ${most}`)
    .map(statedIn);

export type StatedNameRow = Omit<C.NameStated, "place"> & {
  readonly place: Extent;
  readonly stands: "text" | "member";
  readonly machineRead: boolean;
};
const nameIn = (row: Row): StatedNameRow => ({
  kind: String(row.kind),
  key: textIn(row.key),
  label: textIn(row.label),
  place: JSON.parse(String(row.place)) as Extent,
  quote: String(row.quote),
  facts: JSON.parse(String(row.facts)) as C.NameStated["facts"],
  stands: String(row.stands) as StatedNameRow["stands"],
  machineRead: flagIn(row.machine_read),
});
export const namesStated = (state: State, stated: string): readonly StatedNameRow[] =>
  state.rows(sql`SELECT * FROM ${STATED_NAME} WHERE stated = ${stated} ORDER BY at`).map(nameIn);
export function nameStatedAt(state: State, stated: string, at: number): StatedNameRow | null {
  const row = state.row(sql`SELECT * FROM ${STATED_NAME} WHERE stated = ${stated} AND at = ${at}`);
  return row === null ? null : nameIn(row);
}

const ownerOf = (stated: string): string => `stated:${stated}`;

/** Holds what a member states or takes up, judged already, under their name; has its names found, and resolved once the
 *  document can be cited. The act awaits `arm` after it. */
export function putStated(
  state: State,
  tx: Transaction,
  held: HeldText,
  by: Actor,
  says: Exclude<Judged, { readonly of: "parts" }>,
  from: C.StatedReading["from"],
  justification: string | null,
): C.StatedReadingId {
  const { document } = held;
  const stated = state.opaque() as C.StatedReadingId;
  const at = state.instant();
  const machine = from?.machine ?? null;
  const on = standsOn(from && { machine: machine !== null }, from?.uptake ?? null);
  const stands = (place: Extent): StandsHeld => {
    if (on === "member" || machine === null) return { on: "member" };
    const step = stepOf(state, place, machine);
    return { on: "text", cap: capWithStep(state, held, place, step), step };
  };
  const behind = says.of === "names" ? null : asJson(stands(says.place));
  runIn(
    tx,
    sql`INSERT INTO ${STATED} (stated, document, by_actor, at, holds, stands, proposal, uptake, machine, justification) VALUES (${stated}, ${document}, ${by}, ${at}, ${says.of}, ${behind}, ${from?.proposal ?? null}, ${from?.uptake ?? null}, ${machine && asJson(machine)}, ${justification})`,
  );
  if (says.of !== "names") {
    putLongJson(state, tx, LONG, { document, body: null, owner: ownerOf(stated) }, "content", says);
    return stated;
  }
  for (const [i, one] of says.names.entries()) {
    const { kind, key, label, place, quote, facts, machineRead } = one;
    runIn(
      tx,
      sql`INSERT INTO ${STATED_NAME} (stated, at, document, kind, key, label, place, quote, facts, stands, machine_read) VALUES (${stated}, ${i}, ${document}, ${kind}, ${key}, ${label}, ${asJson(place)}, ${quote}, ${asJson(facts)}, ${on}, ${asFlag(machineRead)})`,
    );
    findable(tx, { document, source: "stated", rowOf: stated, at: i, newest: at, key, label });
  }
  owe(state, tx, { document, kind: "stated", about: stated, waits: !firstEnded(state, document) });
  return stated;
}

/** Withdraws a stated reading: it stays, marked, is no longer found by what it names, and what of it was not resolved
 *  yet never is. Withdrawn already, it stays as it was. */
export function withdraw(state: State, tx: Transaction, one: StatedRow, reason: string): void {
  if (one.withdrawn !== null) return;
  runIn(
    tx,
    sql`UPDATE ${STATED} SET withdrawn_at = ${state.instant()}, withdrawn_reason = ${reason} WHERE stated = ${one.stated}`,
  );
  unfindable(tx, one.document, "stated", one.stated);
  disown(state, tx, one.document, "stated", one.stated);
}

function holdsOf(state: State, { stated, document, of, stands }: StatedRow): C.StatedReading["holds"] {
  if (of === "names")
    return {
      of,
      names: namesStated(state, stated).map(({ machineRead: _, stands: on, place, ...name }) => ({
        ...name,
        place: plain(place),
        stands: on === "text" ? { on, grade: gradeOf(name) } : { on },
        still: stillThere(state, document, place, name.quote),
      })),
    };
  const held = longJson<ContentHeld>(state, LONG, document, ownerOf(stated), "content");
  if (held === null || stands === null) throw new TypeError("acquisition: what a member stated is not held");
  const behind = stands.on === "text" ? ({ on: "text", cap: plain(stands.cap) } as const) : stands;
  const place = held.place as unknown as Extent;
  if (held.of === "table")
    return { ...held, stands: behind as never, still: stillThere(state, document, place, cellWords(held.cells)) };
  const { digest, ...content } = held;
  return { ...content, stands: behind as never, still: sourceStands(state, document, place, digest) };
}
export const statedShown = (state: State, row: StatedRow): C.StatedReading => {
  const { stated, document, by, at, from, justification, withdrawn } = row;
  return { stated, document, by, at, holds: holdsOf(state, row), from, justification, withdrawn };
};
/** The same without a word of what it holds, for a document whose text may not be read. */
export const statedWithheld = (row: StatedRow): C.StatedWithdrawn => {
  const { stated, document, by, at, from, justification, withdrawn } = row;
  return { stated, document, by, at, holds: null, from, justification, withdrawn };
};

export const statedNames = (
  state: State,
  stated: string,
): {
  readonly document: InformationId;
  readonly names: readonly (C.NameStated & { readonly still: boolean | null })[];
} | null => {
  const row = statedRow(state, stated);
  if (row === null || row.withdrawn !== null) return null;
  const names = namesStated(state, stated).map(({ machineRead: _, stands: _on, place, ...name }) => ({
    ...name,
    place: place as unknown as JsonValue,
    still: stillThere(state, row.document, place, name.quote),
  }));
  return { document: row.document, names };
};
