// The bringings in as they are held: how one is read and told, and how one is moved on or ended. What one had brought
// goes as it ends, but for what an edition took.
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Withholding } from "@civicsmith/slice-public-docket";
import type { OpenRefused } from "@civicsmith/tool-case-checker";
import type { BringInto, Bringing, BringingId, BringingWaits, FileGiven, ImportId } from "../contract.ts";
import { editionOf, refOf } from "./editions.ts";
import { mayDrop } from "./files.ts";
import type { PageSaid } from "./keeping.ts";
import type { KeysRead } from "./keys.ts";
import type { Misplaced } from "./placing.ts";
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
  readonly withheld: readonly Pick<Withholding, "part" | "by">[];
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

/** A bringing in as it is told. */
export function bringingShown(state: ImportState, held: Held, waitMs: number): Bringing {
  const { id, by, at, what, address, row } = held;
  const edition = editionOf(state, String(row.edition ?? held.forEdition ?? ""));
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
        fits: jsonOrNull<readonly ImportId[]>(row.fits) ?? [],
      };
    default:
      // An edition that was expunged since took what this one brought with it.
      if (edition === null)
        return { ...base, state: "failed", why: "edition_expunged", opening: null, held: null, given: null, fits: [] };
      return held.state === "checking"
        ? { ...base, state: "checking", edition: refOf(edition) }
        : {
            ...base,
            state: "done",
            edition: refOf(edition),
            held: String(row.held) as "new" | "already" | "added",
          };
  }
}

/** Drops all that a bringing in had brought or read and no edition took. */
export function dropBrought(state: ImportState, tx: Transaction, id: string): void {
  const digests = runIn(
    tx,
    sql`SELECT held AS sha FROM ${COMING} WHERE bringing = ${id} AND held IS NOT NULL UNION SELECT sha FROM ${GIVEN_PIECE} WHERE bringing = ${id} UNION SELECT sha FROM ${GIVEN} WHERE bringing = ${id} AND sha IS NOT NULL UNION SELECT manifest FROM ${BRINGING} WHERE bringing = ${id} AND manifest IS NOT NULL`,
  );
  mayDrop(
    state,
    tx,
    digests.map((row) => String(row.sha)),
  );
  for (const table of [COMING, GIVEN_PIECE, GIVEN]) runIn(tx, sql`DELETE FROM ${table} WHERE bringing = ${id}`);
  // What the publisher said of itself is kept beside the case alone, where it can be removed.
  runIn(tx, sql`UPDATE ${BRINGING} SET page = NULL, keys = NULL WHERE bringing = ${id}`);
}
/** Ends a bringing in with nothing kept. */
export function fail(
  state: ImportState,
  tx: Transaction,
  id: string,
  { why, held = null, given = null, fits = [] }: Pick<Misplaced, "why"> & Partial<Misplaced>,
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
