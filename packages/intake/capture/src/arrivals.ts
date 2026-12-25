// The rows of arrivals, read as what they are.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Came } from "./observed.ts";
import { documentRow, runIn, type State } from "./state.ts";
import { ARRIVAL, NOTE } from "./tables.ts";
import { textOrNull } from "./values.ts";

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
  readonly pageAt: Instant | null;
  readonly letter: C.ReceivedLetter | null;
  readonly letterBy: Actor | null;
  readonly lowered: boolean;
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
    pageAt: textOrNull(row.page_at),
    letter: textOrNull(row.letter),
    letterBy: textOrNull(row.letter_by),
    lowered: flag(row.lowered),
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
    | "page_at"
    | "letter"
    | "letter_by"
    | "lowered"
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
    sql`INSERT INTO ${ARRIVAL} (n, arrival, document, at, own_receipt, receipt_at, came, route, confirmed, caller, by_actor, asked, name, media_type, address, normal, address_cut, served_by, served_at, directed, signed_in, from_document, from_copy, page_at, letter, letter_by, lowered, unprotected, fetched, public, given, said, transport, copy_said, root_arrival, root_address, root_by, root_signed_in) VALUES (${of.n}, ${of.arrival}, ${of.document}, ${of.at}, ${of.own_receipt}, ${of.receipt_at}, ${of.came}, ${of.route}, ${of.confirmed}, ${of.caller}, ${of.by_actor}, ${of.asked}, ${of.name}, ${of.media_type}, ${of.address}, ${of.normal}, ${of.address_cut}, ${of.served_by}, ${of.served_at}, ${of.directed}, ${of.signed_in}, ${of.from_document}, ${of.from_copy}, ${of.page_at}, ${of.letter}, ${of.letter_by}, ${of.lowered}, ${of.unprotected}, ${of.fetched}, ${of.public}, ${of.given}, ${of.said}, ${of.transport}, ${of.copy_said}, ${of.root_arrival}, ${of.root_address}, ${of.root_by}, ${of.root_signed_in})`,
  );
}

/** Every arrival of a document, the first first. */
export const arrivalRows = (state: State, document: string): readonly ArrivalRow[] =>
  state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE document = ${document} ORDER BY n`).map(arrivalOf);

/** The words strangers sent with a document, by the arrival each came with. */
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export const notesOf = (state: State, document: string): ReadonlyMap<string, string> =>
  new Map(
    state
      .rows(sql`SELECT arrival, words FROM ${NOTE} WHERE document = ${document}`)
      .map((row) => [String(row.arrival), String(row.words)]),
  );

/** Every arrival that stands whole at an address, the last served first. A source only cited there served nothing. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const arrivalsAt = (state: State, normal: string): readonly ArrivalRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${ARRIVAL} WHERE normal = ${normal} AND address_cut = 0 AND came <> 'cited' ORDER BY coalesce(served_at, at) DESC, n DESC`,
    )
    .map(arrivalOf);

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
