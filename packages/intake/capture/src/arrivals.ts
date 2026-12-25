// The rows of arrivals, read as what they are.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Came } from "./observed.ts";
import { documentRow, runIn, type State } from "./state.ts";
import { ARRIVAL, NOTE, NOTED } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** An arrival whose mark as a paid result is still to be asked of `PaidReader`, though its document may be gone. */
export type Asked = {
  readonly document: C.InformationId;
  readonly by: Actor;
  readonly at: Instant;
  readonly signedIn: boolean | null;
};
/** One way by which bytes came from outside, with what that earns: `letter` and `by` as in a grade note, before any mark
 *  of `asked` is counted, and `null` there where no mark could change it. */
export type Way = Pick<C.GradeNote, "letter" | "by" | "lowered" | "unprotected"> & { readonly asked: Asked | null };

/** One arrival as its row has it (`ARRIVAL`). */
export type ArrivalRow = {
  readonly n: number;
  readonly arrival: C.ArrivalId;
  readonly document: C.InformationId;
  readonly at: Instant;
  readonly ownReceipt: boolean;
  readonly receiptAt: Instant | null;
  readonly came: Came;
  readonly route: C.ObservationNoted["route"];
  readonly confirmed: "first" | C.AlreadyHeld["confirmed"];
  readonly caller: Actor;
  readonly by: Actor | null;
  readonly asked: Instant | null;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly address: string | null;
  readonly normal: string | null;
  readonly cut: boolean;
  readonly servedBy: C.AddressServed["by"] | null;
  readonly servedAt: Instant | null;
  readonly directedBy: C.AddressServed["directedBy"];
  readonly signedIn: boolean | null;
  readonly from: C.InformationId | null;
  readonly fromCopy: boolean | null;
  readonly depth: number | null;
  readonly pageAt: Instant | null;
  readonly letter: C.ReceivedLetter | null;
  readonly letterBy: Actor | null;
  readonly kept: readonly Way[] | null;
  readonly unprotected: boolean;
  readonly fetched: boolean;
  readonly public: boolean;
  readonly given: boolean;
  readonly said: string;
  readonly transport: C.Transport | null;
  readonly copy: C.CopySaid | null;
  readonly root: {
    readonly arrival: string;
    readonly address: string;
    readonly by: Actor | null;
    readonly signedIn: boolean | null;
  } | null;
};
const flag = (value: unknown): boolean | null => (value === null || value === undefined ? null : Number(value) === 1);
const parsed = (value: unknown): unknown => (value === null || value === undefined ? null : JSON.parse(String(value)));
export const arrivalOf = (row: Row): ArrivalRow =>
  ({
    n: Number(row.n),
    arrival: String(row.arrival),
    document: String(row.document),
    at: String(row.at),
    ownReceipt: flag(row.own_receipt),
    receiptAt: textOrNull(row.receipt_at),
    came: String(row.came),
    route: String(row.route),
    confirmed: String(row.confirmed),
    caller: String(row.caller),
    by: textOrNull(row.by_actor),
    asked: textOrNull(row.asked),
    name: textOrNull(row.name),
    mediaType: textOrNull(row.media_type),
    address: textOrNull(row.address),
    normal: textOrNull(row.normal),
    cut: flag(row.address_cut),
    servedBy: textOrNull(row.served_by),
    servedAt: textOrNull(row.served_at),
    directedBy: parsed(row.directed),
    signedIn: flag(row.signed_in),
    from: textOrNull(row.from_document),
    fromCopy: flag(row.from_copy),
    depth: row.depth === null ? null : Number(row.depth),
    pageAt: textOrNull(row.page_at),
    letter: textOrNull(row.letter),
    letterBy: textOrNull(row.letter_by),
    kept: parsed(row.kept),
    unprotected: flag(row.unprotected),
    fetched: flag(row.fetched),
    public: flag(row.public),
    given: flag(row.given),
    said: String(row.said),
    transport: parsed(row.transport),
    copy: parsed(row.copy_said),
    root:
      row.root_arrival === null
        ? null
        : {
            arrival: String(row.root_arrival),
            address: String(row.root_address),
            by: textOrNull(row.root_by),
            signedIn: flag(row.root_signed_in),
          },
  }) as unknown as ArrivalRow;

/** What a row of `ARRIVAL` holds, by its columns. */
export type ArrivalColumns = Readonly<
  Record<
    | "n"
    | "arrival"
    | "document"
    | "at"
    | "own_receipt"
    | "receipt_at"
    | "came"
    | "route"
    | "confirmed"
    | "caller"
    | "by_actor"
    | "asked"
    | "name"
    | "media_type"
    | "address"
    | "normal"
    | "address_cut"
    | "served_by"
    | "served_at"
    | "directed"
    | "signed_in"
    | "from_document"
    | "from_copy"
    | "depth"
    | "page_at"
    | "letter"
    | "letter_by"
    | "kept"
    | "unprotected"
    | "fetched"
    | "public"
    | "given"
    | "said"
    | "transport"
    | "copy_said"
    | "root_arrival"
    | "root_address"
    | "root_by"
    | "root_signed_in",
    Row[string]
  >
>;
/** Writes an arrival's row, whole. */
export function insertArrival(tx: Transaction, of: ArrivalColumns): void {
  runIn(
    tx,
    sql`INSERT INTO ${ARRIVAL} (n, arrival, document, at, own_receipt, receipt_at, came, route, confirmed, caller, by_actor, asked, name, media_type, address, normal, address_cut, served_by, served_at, directed, signed_in, from_document, from_copy, depth, page_at, letter, letter_by, kept, unprotected, fetched, public, given, said, transport, copy_said, root_arrival, root_address, root_by, root_signed_in) VALUES (${of.n}, ${of.arrival}, ${of.document}, ${of.at}, ${of.own_receipt}, ${of.receipt_at}, ${of.came}, ${of.route}, ${of.confirmed}, ${of.caller}, ${of.by_actor}, ${of.asked}, ${of.name}, ${of.media_type}, ${of.address}, ${of.normal}, ${of.address_cut}, ${of.served_by}, ${of.served_at}, ${of.directed}, ${of.signed_in}, ${of.from_document}, ${of.from_copy}, ${of.depth}, ${of.page_at}, ${of.letter}, ${of.letter_by}, ${of.kept}, ${of.unprotected}, ${of.fetched}, ${of.public}, ${of.given}, ${of.said}, ${of.transport}, ${of.copy_said}, ${of.root_arrival}, ${of.root_address}, ${of.root_by}, ${of.root_signed_in})`,
  );
}

/** Every arrival of a document, the first first. */
export const arrivalRows = (state: State, document: string): readonly ArrivalRow[] =>
  state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE document = ${document} ORDER BY n`).map(arrivalOf);

/** Writes the words a stranger sent with an arrival, and that they sent some. */
export function putNote(tx: Transaction, arrival: string, document: string, words: string): void {
  runIn(tx, sql`INSERT INTO ${NOTE} (arrival, document, words) VALUES (${arrival}, ${document}, ${words})`);
  runIn(tx, sql`INSERT INTO ${NOTED} (arrival, document) VALUES (${arrival}, ${document}) ON CONFLICT DO NOTHING`);
}

/** The words strangers sent with a document, or that they aren't here, by the arrival each came with. */
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export const notesOf = (state: State, document: string): ReadonlyMap<string, string | C.NoteNotHere> =>
  new Map(
    state
      .rows(
        sql`SELECT d.arrival, n.words FROM ${NOTED} AS d LEFT JOIN ${NOTE} AS n ON n.arrival = d.arrival WHERE d.document = ${document}`,
      )
      .map(({ arrival, words }) => [String(arrival), words === null ? { words: null } : String(words)]),
  );

/** Every arrival that stands whole at an address, the last served first. A source only cited there served nothing. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const arrivalsAt = (state: State, normal: string): readonly ArrivalRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${ARRIVAL} WHERE normal = ${normal} AND address_cut = 0 AND came <> 'cited' ORDER BY served_by IS 'archive' AND served_at IS NULL, coalesce(served_at, at) DESC, n DESC`,
    )
    .map(arrivalOf);

/** Every arrival that stands whole at a web address that begins so, over http or https. */
export const arrivalsBeneath = (state: State, start: string): readonly ArrivalRow[] =>
  ["http://", "https://"].flatMap((scheme) =>
    state
      .rows(
        sql`SELECT * FROM ${ARRIVAL} WHERE normal >= ${scheme + start} AND normal < ${`${scheme}${start}\u{ffff}`} AND address_cut = 0 AND came <> 'cited'`,
      )
      .map(arrivalOf),
  );

/** Whether a file cut from this archive, by an arrival of now, was cut from the team's own redacted copy
 *  (`Arrived.fromCopy`): by its first arrival, or because each before the first that is a redacted copy is itself a
 *  cutting from one that counts so. */
export function isOwnCopy(state: State, archive: string, within: ReadonlySet<string> = new Set()): boolean {
  const inside = new Set([...within, archive]);
  // An archive may hold itself, at any depth, and that way says nothing of where it is from.
  const all = arrivalRows(state, archive).filter(({ from }) => from === null || !inside.has(from));
  const made = all.findIndex(({ came }) => came === "redacted");
  const before = made === -1 ? all : all.slice(0, made);
  return before.every((one) => one.came === "unpacked" && cutFromCopy(state, one, inside));
}
/** Whether this one file came so: asked of its archive while that is held, and as last kept once it isn't. */
export const cutFromCopy = (state: State, one: ArrivalRow, within?: ReadonlySet<string>): boolean =>
  one.from !== null && documentRow(state, one.from) !== null
    ? isOwnCopy(state, one.from, within)
    : one.fromCopy === true;
