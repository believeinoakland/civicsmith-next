// What a document's reader found, as it is kept: written by the landing alone, and read by whoever tells of it.
import type { Extent } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Point } from "./given.ts";
import { runIn, type State, soundAt } from "./state.ts";
import { FOUND, FOUND_TEXT } from "./tables.ts";

/** Where an item of an agenda stands, once for each place that gives its number (`Stretch` of `found/recognisers`). */
export type StretchKept = { readonly opens: Point | null; readonly keyed: Point; readonly ends: Point | null };
/** One thing found, as it is kept: what is told of it, and, of an agenda's item, where it stands. */
export type Thing = {
  readonly kind: string;
  readonly key: string | null;
  readonly label: string | null;
  readonly facts: Readonly<Record<string, JsonValue>>;
  readonly places: readonly Extent[];
  readonly machineRead: boolean;
  readonly stretches?: readonly StretchKept[];
};
/** What a kind's reader made of one text of one document: `KindFound`. */
export class Found {
  readonly document: string;
  readonly type: string | null;
  readonly version: string | null;
  readonly why: C.ContentUnread | null;
  readonly ofPart: boolean;
  readonly cutAt: Extent | null;
  readonly machineRead: boolean;
  readonly facts: Readonly<Record<string, JsonValue>>;
  readonly things: readonly Thing[];
  constructor(
    document: string,
    of: Pick<Found, "type" | "version" | "why" | "ofPart"> &
      Partial<Pick<Found, "cutAt" | "machineRead" | "facts" | "things">>,
  ) {
    this.document = document;
    this.type = of.type;
    this.version = of.version;
    this.why = of.why;
    this.ofPart = of.ofPart;
    this.cutAt = of.cutAt ?? null;
    this.machineRead = of.machineRead ?? false;
    this.facts = of.facts ?? {};
    this.things = of.things ?? [];
  }
}

// ---- long texts, in rows ----

/** The most characters of one row: at three bytes each, well within the platform's limit on a value. */
const ROW_CHARS = 400_000;
/** A text in as many as a row holds each, never cut inside a character. */
export function rowsOf(text: string): readonly string[] {
  const rows: string[] = [];
  for (let from = 0; from < text.length; ) {
    let to = Math.min(from + ROW_CHARS, text.length);
    const last = text.charCodeAt(to - 1);
    if (to < text.length && last >= 0xd800 && last <= 0xdbff) to -= 1;
    rows.push(text.slice(from, to));
    from = to;
  }
  return rows;
}

/** The most things, and about how many characters of them, that one text of `things` holds. */
const LIST = { things: 200, chars: 200_000 } as const;
function writeText(tx: Transaction, document: string, of: "facts" | "things", first: number, value: unknown): void {
  for (const [part, text] of rowsOf(JSON.stringify(value)).entries())
    runIn(
      tx,
      sql`INSERT INTO ${FOUND_TEXT} (document, of, first, part, text) VALUES (${document}, ${of}, ${first}, ${part}, ${text})`,
    );
}

/** Puts what was found in place of what is held of the document. */
export function writeFound(
  tx: Transaction,
  found: Found,
  landed: { readonly at: string; readonly judges: string; readonly entered: number },
): void {
  dropFound(tx, found.document);
  const { document, type, version, why, things } = found;
  const cutAt = found.cutAt === null ? null : JSON.stringify(found.cutAt);
  runIn(
    tx,
    sql`INSERT INTO ${FOUND} (document, at, type, version, judges, why, of_part, cut_at, machine_read, things, entered, outdated) VALUES (${document}, ${landed.at}, ${type}, ${version}, ${landed.judges}, ${why}, ${found.ofPart ? 1 : 0}, ${cutAt}, ${found.machineRead ? 1 : 0}, ${things.length}, ${landed.entered}, 0)`,
  );
  writeText(tx, document, "facts", 0, found.facts);
  let list: Thing[] = [];
  let first = 0;
  let chars = 0;
  for (const thing of things) {
    list.push(thing);
    chars += JSON.stringify(thing).length;
    if (list.length < LIST.things && chars < LIST.chars) continue;
    writeText(tx, document, "things", first, list);
    first += list.length;
    list = [];
    chars = 0;
  }
  if (list.length > 0) writeText(tx, document, "things", first, list);
}
export function dropFound(tx: Transaction, document: string): void {
  for (const table of [FOUND, FOUND_TEXT] satisfies readonly TableDeclaration[])
    runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
}

// ---- what is held ----

/** What is held of what a document's reader found, all but the facts and the things. */
export type FoundHeld = Pick<Found, "type" | "version" | "why" | "ofPart" | "cutAt" | "machineRead"> & {
  readonly at: string;
  readonly count: number;
  readonly entered: number;
  /** Whether it was found in words some of which are gone, those of pages being read again. */
  readonly isOutdated: boolean;
};
export const orNull = (value: unknown) => (value === null || value === undefined ? null : String(value));
const heldOf = (row: Row): FoundHeld => ({
  type: orNull(row.type),
  version: orNull(row.version),
  why: orNull(row.why) as C.ContentUnread | null,
  ofPart: Number(row.of_part) === 1,
  cutAt: row.cut_at === null ? null : JSON.parse(String(row.cut_at)),
  machineRead: Number(row.machine_read) === 1,
  at: String(row.at),
  count: Number(row.things),
  entered: Number(row.entered),
  isOutdated: Number(row.outdated) === 1,
});
/** What is held of a document, `null` for nothing, or nothing that may be told since its bytes were found sound again,
 *  or since words of pages being read again landed. Whether the call may be told of the document is `textStands`' to
 *  say. */
export function foundHeld(state: State, document: string): FoundHeld | null {
  const found = foundLast(state, document);
  return found === null || found.isOutdated ? null : found;
}
/** The same, whether or not pages are being read again: for what of it changes only as a reading ends. */
export function foundLast(state: State, document: string): FoundHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${FOUND} WHERE document = ${document}`);
  return row === undefined || !soundAt(state, document, String(row.at)) ? null : heldOf(row);
}
const joined = (rows: readonly Row[]): string => rows.map(({ text }) => String(text)).join("");
export const factsHeld = (state: State, document: string): Readonly<Record<string, JsonValue>> =>
  JSON.parse(
    joined(
      state.rows(sql`SELECT text FROM ${FOUND_TEXT} WHERE document = ${document} AND of = 'facts' ORDER BY part`),
    ) || "{}",
  );
/** The things found in a document from the one with that number on, in the order read, each with its number. They are
 *  read a list at a time, as they are walked. */
export function* thingsHeld(
  state: State,
  document: string,
  from: number,
): Iterable<{ readonly n: number; readonly thing: Thing }> {
  const [at] = state.rows(
    sql`SELECT max(first) AS first FROM ${FOUND_TEXT} WHERE document = ${document} AND of = 'things' AND first <= ${from}`,
  );
  for (let first = Number(at?.first ?? 0); ; ) {
    const text = joined(
      state.rows(
        sql`SELECT text FROM ${FOUND_TEXT} WHERE document = ${document} AND of = 'things' AND first = ${first} ORDER BY part`,
      ),
    );
    if (text === "") return;
    const list = JSON.parse(text) as readonly Thing[];
    for (const [i, thing] of list.entries()) if (first + i >= from) yield { n: first + i, thing };
    first += list.length;
  }
}
