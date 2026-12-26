// The bringings in as they are held: how one is read and told, and how one is moved on or ended. What one had brought
// goes as it ends, but for what an edition took.
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as K from "@civicsmith/slice-import-keeping";
import type { BringInto } from "@civicsmith/slice-import-keeping";
import {
  checkOutcome,
  type DeletedThere,
  type ImportedEditionId,
  type KeysRead,
  type PageSaid,
  type UnplacedDetail,
} from "@civicsmith/slice-import-keeping";
import type { OpenRefused } from "@civicsmith/tool-case-checker";
import type { Bringing, BringingFailure, BringingId, BringingWaits, FileGiven } from "../contract.ts";
import { letGo } from "./files.ts";
import { editionOf, type Imported, importedOf, refOf } from "./held.ts";
import { type ArrivalsState, runIn } from "./state.ts";
import { BRINGING, COMING, GIVEN, GIVEN_PIECE, GONE_SAID } from "./tables.ts";
import { bit, json, jsonOrNull, numberOrNull, textOrNull, written } from "./values.ts";

/** Where a bringing in stands on its way. From an address: `page`, `keys`, `manifest`, `archives`, `unpack`, `files`,
 *  `keep`. From files: `hash`, `open`, `unpack`, `keys`, `keep`. To check again with the keys a page lists now: `keys`,
 *  `recheck`. */
export type Step =
  "page" | "keys" | "manifest" | "archives" | "unpack" | "files" | "keep" | "hash" | "open" | "recheck";
export type What = "edition" | "missing" | "check";
/** What the case's page said that later steps need. */
export type PageFacts = {
  /** `to_read_again` once words of the publisher's that it may have held were expunged, until its page is asked again;
   *  `null` where that gave nothing. */
  readonly said: PageSaid | "to_read_again" | null;
  readonly document: Sha256Hex;
  /** The files its publisher deleted since, each by its path and with the entry that did. */
  readonly deleted: readonly { readonly path: string; readonly by: Extract<K.NotCome, { why: DeletedThere }>["by"] }[];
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
export function bringingHeld(state: ArrivalsState, id: string): Held | null {
  const row = state.row(sql`SELECT * FROM ${BRINGING} WHERE bringing = ${id}`);
  return row === null ? null : heldRead(row);
}

export const fileRead = (row: Row): FileGiven => ({
  file: Number(row.file),
  name: textOrNull(row.name),
  bytes: Number(row.bytes),
  piecesHeld: Number(row.pieces),
});
/** Whether a new check of an edition was asked for and waits until its publisher's keys are read. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const isAwaited = (state: ArrivalsState, edition: string): boolean =>
  state.has(sql`SELECT 1 AS due FROM ${BRINGING} WHERE for_edition = ${edition} AND listed = 0 AND state = 'coming'`);

/** The files a member sends, which an archive fetched is none of. */
const filesSent = (state: ArrivalsState, id: string): readonly FileGiven[] =>
  state.rows(sql`SELECT * FROM ${GIVEN} WHERE bringing = ${id} AND part IS NULL ORDER BY file`).map(fileRead);

/** How much of a case has come: its own files, and what of its archives they have not been taken from yet. */
function comeOf(state: ArrivalsState, { id, row }: Held): Bringing["come"] {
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

/** When the check that a bringing in was handed to ended, `null` while none has that answers it. */
function checkedAt(state: ArrivalsState, { row }: Held): number | null {
  const outcome = checkOutcome(state.given.held, String(row.edition) as ImportedEditionId);
  const ended = outcome.ok ? outcome.value.ended : null;
  return ended !== null && ended.turn >= Number(row.turn) ? Date.parse(ended.at) : null;
}
const CHECKING = sql`SELECT * FROM ${BRINGING} WHERE state = 'checking' ORDER BY n`;
/** Whether a check has ended that a bringing in waited for. */
export const isAnyChecked = (state: ArrivalsState): boolean =>
  state.rows(CHECKING).some((row) => checkedAt(state, heldRead(row)) !== null);
/** Keeps of the bringings in whose check has ended when it did: a later check of the edition is none of theirs. */
export function keepChecked(state: ArrivalsState, tx: Transaction): void {
  for (const held of state.rows(CHECKING).map(heldRead)) {
    const at = checkedAt(state, held);
    if (at !== null) runIn(tx, sql`UPDATE ${BRINGING} SET state = 'done', touched = ${at} WHERE bringing = ${held.id}`);
  }
}

/** Where a bringing in stands now, and since when. One whose edition was expunged since came to nothing, which took what
 *  it brought; and one that was handed to a check is done once that has ended. */
export function standsNow(
  state: ArrivalsState,
  held: Held,
): { readonly at: Bringing["state"]; readonly since: number } {
  const { state: at, touched: since, row } = held;
  if (at !== "checking" && at !== "done") return { at, since };
  if (editionOf(state, String(row.edition ?? "")) === null) return { at: "failed", since };
  const checked = at === "checking" ? checkedAt(state, held) : null;
  return checked === null ? { at, since } : { at: "done", since: checked };
}
/** When a bringing in ended; one under way ends later than any time. */
export function endedAt(state: ArrivalsState, held: Held): number {
  const { at, since } = standsNow(state, held);
  return ["taking_files", "coming", "checking"].includes(at) ? Number.POSITIVE_INFINITY : since;
}

/** A bringing in as it is told. */
export function bringingShown(state: ArrivalsState, held: Held, waitMs: number): Bringing {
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
        fits: jsonOrNull<readonly K.ImportId[]>(row.fits) ?? [],
      };
    default: {
      const edition = editionOf(state, String(row.edition ?? ""));
      if (edition === null)
        return { ...base, state: "failed", why: "edition_expunged", opening: null, held: null, given: null, fits: [] };
      return standsNow(state, held).at === "checking"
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
export function dropBrought(state: ArrivalsState, tx: Transaction, id: string): void {
  letGo(state, tx, id as BringingId, "all");
  for (const table of [COMING, GIVEN_PIECE, GIVEN]) runIn(tx, sql`DELETE FROM ${table} WHERE bringing = ${id}`);
  // What the publisher said of itself is kept beside the case alone, where it can be removed.
  runIn(tx, sql`UPDATE ${BRINGING} SET page = NULL, keys = NULL WHERE bringing = ${id}`);
}
/** Drops what the publisher's page said from whatever is being brought in of a case, since words expunged may be in it.
 *  What they need of that page beside stays, and what it says is asked for again before an edition is kept. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetPages(state: ArrivalsState, tx: Transaction, { team, case: its, editions }: Imported): void {
  const ids = JSON.stringify(editions.map(({ id }) => id));
  const rows = state.rows(
    sql`SELECT bringing, page FROM ${BRINGING} WHERE page IS NOT NULL AND ((team = ${team} AND case_id = ${its}) OR for_edition IN (SELECT value FROM json_each(${ids})))`,
  );
  for (const { bringing = null, page = null } of rows) {
    const facts: PageFacts = { ...json<PageFacts>(page), said: "to_read_again" };
    runIn(tx, sql`UPDATE ${BRINGING} SET page = ${written(facts)} WHERE bringing = ${bringing}`);
  }
}
/** What is done here as what a publisher says of itself is expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetSaidOf(state: ArrivalsState, tx: Transaction, imported: string): void {
  runIn(tx, sql`INSERT OR IGNORE INTO ${GONE_SAID} (imported) VALUES (${imported})`);
  const held = importedOf(state, imported);
  if (held !== null) forgetPages(state, tx, held);
}
/** Ends a bringing in with nothing kept. */
export function fail(
  state: ArrivalsState,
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
export function goOn(state: ArrivalsState, tx: Transaction, id: string, step: Step): void {
  const now = state.now();
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET step = ${step}, waits = NULL, due = ${now}, tries = 0, touched = ${now} WHERE bringing = ${id}`,
  );
}
