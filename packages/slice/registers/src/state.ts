// The state, which the handle is: what the composition root gave, and the slot. It holds nothing read from storage, so
// nothing outlives a request.
//
// Which one place answers each fact:
//
//   what a register is, its limit, its description   `slice/register-list`, at each use
//   which data a file or a row is of                 `data` of `file` and `row`, by the table `data`
//   what a file says of itself                       `dated` and `standing` of `file`, as it was first read
//   what a member said of it                         `dated_by`, `standing_by`, `confirmed`, `why` of `file`; before: `settled`
//   where a file stands among the others             `placesOf` of `src/order.ts` alone, kept in `placed`
//   whether anything goes by a file                  that it stands in `placed`; then it is in `file`, else in `file_alone`
//   which of two files was brought in first          `nth` of `placed`: as something came to go by it
//   which files were the better as a file came in    `lesser`
//   by whose reading a file was read, and how far    `pass`
//   what a file says of a row                        `say`, or where nothing is written `spoke` of `src/moving.ts`; to a
//                                                    call, and by a file read before the row came in, `wordsOf` of
//                                                    `src/between.ts`
//   which row this is                                `src/comparing.ts` alone
//   how a row stands, and which text it shows        `restate` of `src/moving.ts` alone, which writes `row`, by `STANDS` and
//                                                    `TOLD` of `src/history.ts`; with it the feed and the source's status
//   a row's cells                                    its kept file, by the place that `text` gives
//   where a kept file stands                         `meant` while it is being kept, then `kept_file`, moved by `KEPT_MOVES`
//   whether a kept file may be read                  file safety, asked at each use and never kept
//   what may not come in again                       `bar`, written by `src/barring.ts` alone
//   which file was one of a document expunged         a mark in the place of its digests (`goneAs`), by `src/forgetting.ts`
//   by what a mark was made                          `known_by`: every key and set of columns the register had
//   who keeps a file now, and what a stop left       `keeping`, written by `src/keeping.ts` alone
//   whether a file's address was cut back           capture, at each use; `cut_told` what the feed has told of it
//   which row an id names, or that it is removed     `src/asked.ts`
//   what is left of a removal                        `removed`: its places that `text` still has
//   whether what was compared still holds            `mark`
//   what an import is, and who sees it               the slot

import { useReader } from "@civicsmith/intake-file-safety";
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ExpungeGround,
  parseActor,
  type Row,
  read,
  run,
  type SqlValue,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { BAR, BAR_KEY, HELD, KEPT, KEPT_FILE, KNOWN_BY, MARK, MEANT, MOVED, ORIGIN_GONE } from "./tables.ts";
import { accept, digestOf, must, refuse, textIn, utf8 } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("registers"), "the package's own name as an actor");

/** What moves a kept file on, by where it stands: the table at `KeptState`. `meant` is a row of its own table, since it
 *  leaves with no copy. Anything else that is met there doesn't fit, and moves nothing. */
export const KEPT_MOVES = Object.freeze({
  none: { meant: "meant", emptied: "gone" },
  meant: { kept: "waits", dropped: "none" },
  waits: { released: "taking", given_way: "waits", expunged: "barring" },
  taking: { taken: "ready", put_back: "waits", given_way: "waits", expunged: "barring" },
  ready: { put_back: "waits", given_way: "waits", expunged: "barring" },
  barring: { barred: "gone" },
  gone: {},
} as const satisfies Readonly<Record<C.KeptState | "none", Readonly<Record<string, C.KeptState | "none">>>>);
export type KeptEvent = "released" | "taken" | "put_back" | "given_way" | "expunged" | "barred";

export class State {
  readonly given: C.RegistersStart;
  seen: C.ImportsSeen | null = null;
  asked: C.AskedOfFile | null = null;
  readonly released: ReturnType<typeof useReader>;
  /** What was worked out for a caller and is asked for again by the very value it was given. */
  readonly memo = new WeakMap<object, unknown>();
  constructor(given: C.RegistersStart) {
    this.given = given;
    this.released = useReader(given.safety);
  }
  static of(handle: C.Registers | State): State {
    if (!(handle instanceof State)) throw new TypeError("registers: the handle was not made by startRegisters");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  one(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const row = this.one(sql`SELECT value FROM ${KEPT} WHERE name = 'secret'`);
    if (row !== null) return String(row.value);
    const made = this.drawn();
    this.transact(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES ('secret', ${made})`);
      return accept(true);
    });
    return made;
  }
  /** Why file safety holds a kept file from use now, `null` where it doesn't. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  heldFrom(document: string, file: string): string | null {
    const use = this.released(document as Id<string>, [file as never]);
    return use.use === "released" ? null : use.code;
  }
  /** What the imports answer for a call, and by what a reading asked; nothing where the slot isn't filled or throws. */
  importsSeen(ctx: CallContext | null, register: string): ReturnType<C.ImportsSeen> {
    if (ctx === null || this.seen === null) return [];
    try {
      return this.seen(ctx, register as C.RegisterId);
    } catch {
      return [];
    }
  }
  /** Which readings are of an import that a call sees. */
  readingsSeen(ctx: CallContext | null, register: string): (reading: string) => boolean {
    const seen = this.importsSeen(ctx, register);
    return (reading) => {
      try {
        return seen.some(({ has }) => has(reading as C.ReadingId));
      } catch {
        return false;
      }
    };
  }
  /** A file whose digest went with its document is of no answer, so that nothing it was asked by goes by that. */
  askedOf(reading: string, sha: string | null): ReturnType<C.AskedOfFile> | null {
    if (this.asked === null) return null;
    try {
      return this.asked(reading as C.ReadingId, (sha ?? "") as never);
    } catch {
      return null;
    }
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** The rows of a table in which a column holds one of many values, in as many statements as they need. */
export function rowsIn(
  ask: (statement: Statement) => readonly Row[],
  values: readonly SqlValue[],
  statement: (list: string) => Statement,
): readonly Row[] {
  const found: Row[] = [];
  for (let from = 0; from < values.length; from += 1000)
    found.push(...ask(statement(JSON.stringify(values.slice(from, from + 1000)))));
  return found;
}
export const textOrNull = (value: SqlValue | undefined): string | null =>
  value === null || value === undefined ? null : String(value);
export const numberOrNull = (value: SqlValue | undefined): number | null =>
  value === null || value === undefined ? null : Number(value);
export const parsed = <T>(value: SqlValue | undefined): T => JSON.parse(String(value)) as T;

// ---- who may do what ----

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

// ---- a kept file ----

/** The one function that moves a kept file on from where it stands; whether what happened fits there. */
export function moveKept(tx: Transaction, kept: number, happened: KeptEvent): boolean {
  const [row] = runIn(tx, sql`SELECT stands FROM ${KEPT_FILE} WHERE n = ${kept}`);
  const from = String(row?.stands ?? "gone") as Exclude<C.KeptState, "meant">;
  const to = (KEPT_MOVES[from] as Readonly<Record<string, string | undefined>>)[happened];
  if (to === undefined) return false;
  runIn(tx, sql`UPDATE ${KEPT_FILE} SET stands = ${to} WHERE n = ${kept}`);
  return true;
}
/** Whether a file of a register is kept or is being kept; of a part, whether one is being kept. */
export const isHeld = (state: State, register: string): boolean =>
  state.one(
    sql`SELECT 1 AS held FROM ${MEANT} WHERE register = ${register} UNION ALL SELECT 1 AS held FROM ${KEPT_FILE} WHERE register = ${register} AND stands <> 'gone' LIMIT 1`,
  ) !== null;
export const isBeingKept = (state: State, register: string, part: string): boolean =>
  state.one(sql`SELECT 1 AS held FROM ${MEANT} WHERE register = ${register} AND part = ${part} LIMIT 1`) !== null;

// ---- the mark of a part ----

export const markOf = (state: State, register: string, part: string): number =>
  Number(state.one(sql`SELECT mark FROM ${MARK} WHERE register = ${register} AND part = ${part}`)?.mark ?? 0);
export const bump = (tx: Transaction, register: string, part: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${MARK} (register, part, mark) VALUES (${register}, ${part}, 1) ON CONFLICT (register, part) DO UPDATE SET mark = mark + 1`,
  );
/** Moves the mark of every part of a register that has one. */
export const bumpAll = (tx: Transaction, register: string): void =>
  void runIn(tx, sql`UPDATE ${MARK} SET mark = mark + 1 WHERE register = ${register}`);

// ---- the feed ----

/** Writes one line of the feed; of a row, that what is held of its register changed too, but where a member's word of a
 *  file is all that did. */
export function tell(tx: Transaction, register: string, row: string | null, did: C.RowMoved["did"], at: Instant): void {
  runIn(tx, sql`INSERT INTO ${MOVED} (register, row, did, at) VALUES (${register}, ${row}, ${did}, ${at})`);
}
/** Tells that a register's file says otherwise from where it came, since its document was expunged, and by which act. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function tellOriginGone(
  tx: Transaction,
  register: string,
  { ground: { ground }, by, at }: { readonly ground: ExpungeGround; readonly by: string; readonly at: Instant },
): void {
  tell(tx, register, null, "origin_changed", at);
  if (ground === "confidential" || ground === "unlawful_to_hold")
    runIn(
      tx,
      sql`INSERT INTO ${ORIGIN_GONE} (position, ground, by_actor) SELECT max(position), ${ground}, ${by} FROM ${MOVED}`,
    );
}
export const noteChanged = (tx: Transaction, register: string, at: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${HELD} (register, changed) VALUES (${register}, ${at}) ON CONFLICT (register) DO UPDATE SET changed = excluded.changed`,
  );

// ---- what may not come in again ----

/** What a row would be told by were it known and kept by the keys and columns its register had before, hidden by the
 *  register's random number, since some of those cells are kept no longer. */
export type Older = { readonly known: readonly string[]; readonly cells: readonly string[] };
export const hiddenBy = (secret: string, kind: "known" | "cells" | "same" | "bytes", digest: string): string =>
  digestOf([secret, kind, digest]);
/** What stands in the place of a file's two digests once no document that has the file is held: by it the same file is
 *  known again. No digest has its form. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const goneAs = (secret: string, kind: "same" | "bytes", digest: string): string =>
  `gone ${hiddenBy(secret, kind, digest)}`;
/** A file's digest as it is held, `null` where a mark stands in its place. */
export const digestHeld = (value: SqlValue | undefined): Sha256Hex | null =>
  String(value).startsWith("gone ") ? null : (String(value) as Sha256Hex);
/** The marks a row could bear: by what tells it in its part, whatever its period; and by its cells, in the register; and
 *  by what did so before. */
export function barsOf(secret: string, part: string, known: string, stated: string, older?: Older): readonly string[] {
  const told = [hiddenBy(secret, "known", known), ...(older?.known ?? [])];
  return [...told.map((one) => digestOf([part, one])), hiddenBy(secret, "cells", stated), ...(older?.cells ?? [])];
}
/** Whether a register has any mark. */
export const isBarring = (state: State, register: string): boolean =>
  state.one(sql`SELECT 1 AS held FROM ${BAR} WHERE register = ${register} LIMIT 1`) !== null;
/** Notes a key, or the columns, that rows are known or kept by from now on. */
export const noteKnownBy = (tx: Transaction, register: string, kind: "key" | "columns", by: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KNOWN_BY} (register, kind, by_these) VALUES (${register}, ${kind}, ${by}) ON CONFLICT DO NOTHING`,
  );
/** The random number that a register's marks are keyed by, drawn as the first file of it is kept, since a row is a name,
 *  an amount and a day, and could be found by trying. */
export function barKeyDrawn(state: State, tx: Transaction, register: string): string {
  const held = barKey(state, register);
  if (held !== null) return held;
  const secret = state.drawn();
  runIn(tx, sql`INSERT INTO ${BAR_KEY} (register, secret) VALUES (${register}, ${secret})`);
  return secret;
}
export const barKey = (state: State, register: string): string | null =>
  textOrNull(state.one(sql`SELECT secret FROM ${BAR_KEY} WHERE register = ${register}`)?.secret);

// ---- positions of a page ----

/** An opaque position: the number of the last thing answered, sealed, so that it tells no count of what was passed
 *  over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
/** A position that is a text, such as where a row stands in an order: sealed likewise, so that it tells nothing of itself. */
export function sealedAt(state: State, list: string, text: string): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${text}`).slice(0, 16);
  return `${mark}${hexOf(hidden(secret, mark, utf8(text)))}`;
}
export function textAt(state: State, list: string, position: string) {
  if (!/^([0-9a-f]{2}){9,}$/.test(position) || position.length > 4000) return refuse("position_malformed");
  const text = textIn(hidden(state.secret(), position.slice(0, 16), bytesIn(position.slice(16))));
  return sealedAt(state, list, text) === position ? accept(text) : refuse("position_malformed");
}
const hexOf = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const bytesIn = (hex: string): Uint8Array =>
  Uint8Array.from({ length: hex.length / 2 }, (_, at) => Number.parseInt(hex.slice(at * 2, at * 2 + 2), 16));
/** Bytes hidden by a stream of digests, and shown again by the same. */
function hidden(secret: string, mark: string, bytes: Uint8Array): Uint8Array {
  let stream = "";
  for (let at = 0; stream.length < bytes.length * 2; at += 1) stream += sha256(`${secret}\n${mark}\n${at}`);
  return bytes.map((byte, at) => byte ^ Number.parseInt(stream.slice(at * 2, at * 2 + 2), 16));
}
export function numberAt(state: State, list: string, position: string) {
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
