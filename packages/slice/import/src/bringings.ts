// The bringings in as they are held: how one is read and told, and how one is moved on or ended. What one had brought
// goes as it ends, but for what an edition took.
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CheckOutcome,
  type CheckTurn,
  checkOutcome,
  type DeletedThere,
  type ImportedEditionId,
  type KeysRead,
  type PageSaid,
  type UnplacedDetail,
} from "@civicsmith/slice-import-keeping";
import type { OpenRefused } from "@civicsmith/tool-case-checker";
import type * as C from "../contract.ts";
import type { BringInto, Bringing, BringingFailure, BringingId, BringingWaits, FileGiven } from "../contract.ts";
import { letGo } from "./files.ts";
import { type Edition, editionOf, refOf } from "./held.ts";
import { type ImportState, runIn } from "./state.ts";
import { BRINGING, COMING, GIVEN, GIVEN_PIECE } from "./tables.ts";
import { bit, jsonOrNull, numberOrNull, textOrNull, written } from "./values.ts";

/** Where a bringing in stands on its way. From an address: `page`, `keys`, `manifest`, `archives`, `unpack`, `files`,
 *  `keep`. From files: `hash`, `open`, `keys`, `unpack`, `keep`. To check again with the keys a page lists now: `keys`,
 *  `recheck`. */
export type Step =
  "page" | "keys" | "manifest" | "archives" | "unpack" | "files" | "keep" | "hash" | "open" | "recheck";
export type What = "edition" | "missing" | "check";
/** What the case's page said that later steps need. */
export type PageFacts = {
  readonly said: PageSaid;
  readonly document: Sha256Hex;
  /** The files its publisher deleted since, each by its path and with the entry that did. */
  readonly deleted: readonly { readonly path: string; readonly by: Extract<C.NotCome, { why: DeletedThere }>["by"] }[];
  readonly archives: readonly { readonly sha256: Sha256Hex; readonly bytes: number }[];
};
export type Held = {
  readonly n: number;
  readonly id: BringingId;
  readonly by: Actor;
  /** The member it is done for now. */
  readonly member: Actor;
  readonly at: Instant;
  readonly isListed: boolean;
  readonly what: What;
  readonly into: BringInto;
  readonly again: boolean;
  readonly forEdition: string | null;
  /** The address a member gave of the case; `null` where only files were given. */
  readonly address: string | null;
  readonly askedCase: Id<"CASE"> | null;
  readonly askedEdition: number | null;
  /** The copy whose pages are asked, and who gave its address. */
  readonly publisher: string | null;
  readonly givenBy: "member" | "case" | null;
  readonly state: Bringing["state"];
  readonly step: Step;
  readonly waits: BringingWaits | null;
  readonly due: number | null;
  readonly tries: number;
  readonly touched: number;
  readonly manifest: Sha256Hex | null;
  readonly page: PageFacts | null;
  readonly keys: KeysRead | null;
  readonly row: Row;
};

export const heldRead = (row: Row): Held => ({
  n: Number(row.n),
  id: String(row.bringing) as BringingId,
  by: String(row.by_actor) as Actor,
  member: String(row.member) as Actor,
  at: String(row.at) as Instant,
  isListed: bit(row.listed),
  what: String(row.what) as What,
  into: jsonOrNull<BringInto>(row.for_into) ?? "beside",
  again: bit(row.again),
  forEdition: textOrNull(row.for_edition),
  address: textOrNull(row.address),
  askedCase: textOrNull<Id<"CASE">>(row.asked_case),
  askedEdition: numberOrNull(row.asked_edition),
  publisher: textOrNull(row.publisher),
  givenBy: textOrNull<"member" | "case">(row.given_by),
  state: String(row.state) as Bringing["state"],
  step: String(row.step) as Step,
  waits: jsonOrNull(row.waits),
  due: numberOrNull(row.due),
  tries: Number(row.tries),
  touched: Number(row.touched),
  manifest: textOrNull<Sha256Hex>(row.manifest),
  page: jsonOrNull(row.page),
  keys: jsonOrNull(row.keys),
  row,
});
export function bringingHeld(state: ImportState, id: string): Held | null {
  const row = state.row(sql`SELECT * FROM ${BRINGING} WHERE bringing = ${id}`);
  return row === null ? null : heldRead(row);
}

export const fileRead = (row: Row): FileGiven => ({
  file: Number(row.file),
  name: textOrNull(row.name),
  bytes: Number(row.bytes),
  piecesHeld: Number(row.pieces),
});
/** Whether an edition waits to be checked, or is being, the reading of its publisher's keys for a new check included. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const isChecking = (state: ImportState, { id, checking }: Edition): boolean =>
  checking ||
  state.has(sql`SELECT 1 AS due FROM ${BRINGING} WHERE for_edition = ${id} AND listed = 0 AND state = 'coming'`);

/** The files a member sends, which an archive fetched is none of. */
const filesSent = (state: ImportState, id: string): readonly FileGiven[] =>
  state.rows(sql`SELECT * FROM ${GIVEN} WHERE bringing = ${id} AND part IS NULL ORDER BY file`).map(fileRead);

/** How much of a case has come: its own files, and what of its archives they have not been taken from yet. */
function comeOf(state: ImportState, { id, row }: Held): Bringing["come"] {
  const files = Number(
    state.row(sql`SELECT sum(held_bytes) AS bytes FROM ${COMING} WHERE bringing = ${id}`)?.bytes ?? 0,
  );
  const archives = Number(
    state.row(
      sql`SELECT sum(bytes) AS bytes FROM ${GIVEN} WHERE bringing = ${id} AND part IS NOT NULL AND state = 'whole'`,
    )?.bytes ?? 0,
  );
  const of = numberOrNull(row.of_bytes);
  const bytes = Math.max(files, archives);
  return { bytes: of === null ? bytes : Math.min(bytes, of), of };
}

/** Where a bringing in stands whose edition is kept: being checked, until a check ends that answers what it asked for;
 *  or done, and when. `null` once the edition is expunged. */
export function comeTo(
  state: ImportState,
  { state: at, touched, row }: Held,
): { readonly is: "checking" } | { readonly is: "done"; readonly at: number } | null {
  const outcome = checkOutcome(state.given.held, String(row.edition) as ImportedEditionId);
  if (!outcome.ok) return null;
  if (at === "done") return { is: "done", at: touched };
  const { ended }: CheckOutcome = outcome.value;
  return ended !== null && ended.turn >= (Number(row.turn) as CheckTurn)
    ? { is: "done", at: Date.parse(ended.at) }
    : { is: "checking" };
}

/** When a bringing in ended; one under way ends later than any time. */
export function endedAt(state: ImportState, held: Held): number {
  if (held.state === "taking_files" || held.state === "coming") return Number.POSITIVE_INFINITY;
  const come = held.state === "checking" ? comeTo(state, held) : null;
  if (come !== null) return come.is === "done" ? come.at : Number.POSITIVE_INFINITY;
  return held.touched;
}

/** A bringing in as it is told. */
export function bringingShown(state: ImportState, held: Held, waitMs: number): Bringing {
  const { id, by, at, what, address, row } = held;
  const team = textOrNull<TeamSlug>(row.team);
  const base = {
    bringing: id,
    by,
    at,
    what: what === "edition" ? what : ("missing" as const),
    from: address,
    case: team === null ? null : { team, case: String(row.case_id) as Id<"CASE">, edition: Number(row.number) },
    files: held.state === "taking_files" || held.state === "coming" ? filesSent(state, id) : [],
    come: comeOf(state, held),
  };
  switch (held.state) {
    case "taking_files":
      return { ...base, state: "taking_files", until: new Date(held.touched + waitMs).toISOString() as Instant };
    case "coming":
      return { ...base, state: "coming", waits: held.waits };
    case "stopped":
      return { ...base, state: "stopped" };
    case "failed":
      return {
        ...base,
        state: "failed",
        why: String(row.why) as Extract<Bringing, { state: "failed" }>["why"],
        opening: jsonOrNull<OpenRefused>(row.opening),
        held: textOrNull<Sha256Hex>(row.held_sha),
        given: textOrNull<Sha256Hex>(row.given_sha),
        fits: jsonOrNull<readonly C.ImportId[]>(row.fits) ?? [],
      };
    default: {
      const edition = editionOf(state, String(row.edition ?? ""));
      const come = edition === null ? null : comeTo(state, held);
      // An edition that was expunged since took what this one brought with it.
      if (edition === null || come === null)
        return { ...base, state: "failed", why: "edition_expunged", opening: null, held: null, given: null, fits: [] };
      return come.is === "checking"
        ? { ...base, state: "checking", edition: refOf(edition) }
        : {
            ...base,
            state: "done",
            edition: refOf(edition),
            held: String(row.held) as "new" | "already" | "added",
          };
    }
  }
}

/** Drops all that a bringing in had brought or read and no edition took. */
export function dropBrought(state: ImportState, tx: Transaction, id: string): void {
  letGo(state, tx, id as BringingId, "all");
  for (const table of [COMING, GIVEN_PIECE, GIVEN]) runIn(tx, sql`DELETE FROM ${table} WHERE bringing = ${id}`);
  // What the publisher said of itself is kept beside the case alone, where it can be removed.
  runIn(tx, sql`UPDATE ${BRINGING} SET page = NULL, keys = NULL WHERE bringing = ${id}`);
}
/** Ends a bringing in with nothing kept. */
export function fail(
  state: ImportState,
  tx: Transaction,
  id: string,
  { why, held = null, given = null, fits = [] }: { readonly why: BringingFailure } & Partial<UnplacedDetail>,
  opening: OpenRefused | null = null,
): void {
  dropBrought(state, tx, id);
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET state = 'failed', why = ${why}, held_sha = ${held}, given_sha = ${given}, fits = ${written(fits)}, opening = ${opening === null ? null : written(opening)}, waits = NULL, due = NULL, touched = ${state.now()} WHERE bringing = ${id}`,
  );
}
/** Goes on to a step at once. */
export function goOn(state: ImportState, tx: Transaction, id: string, step: Step): void {
  const now = state.now();
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET step = ${step}, waits = NULL, due = ${now}, tries = 0, touched = ${now} WHERE bringing = ${id}`,
  );
}
