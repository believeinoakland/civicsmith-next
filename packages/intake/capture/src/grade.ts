// What a copy is worth, computed at each reading and never kept but where what it rested on may go.
import { type ArchiveSaveChoice, type Attestations, attestationsOf } from "@civicsmith/intake-fetch";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf, registeredHomes } from "@civicsmith/kernel-provenance";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { weighingOf } from "./acts.ts";
import { isTeamsCopy } from "./archives.ts";
import { runIn } from "./rows.ts";
import { arrivalRows, docRow, limitsOf, readersAlso, seenDoc } from "./sight.ts";
import { paidStanding } from "./standing.ts";
import { State } from "./state.ts";
import { ARRIVAL, type ArrivalRow, type DocRow, PART } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** Whose sight a note is made under. `whole` applies none: it is for a note that is kept, and is told to nobody as it
 *  is made; the context is then only that of the act that keeps it. */
type Reading = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly whole: boolean;
  /** The documents on the way here: an archive may hold a file of its own bytes, and rests on nothing by that. */
  readonly on: readonly string[];
};

const FETCHED: C.GradeNote = {
  letter: "B",
  rests: "fetched",
  by: null,
  coAttested: false,
  owed: [],
  lowered: false,
  unprotected: false,
  gap: "no_replayable_archive",
};

/** The grade note of a document the call sees, from what it may see of the receipts; one it doesn't see is a defect. */
export function gradeNote(state: State, ctx: CallContext, document: C.InformationId): C.GradeNote {
  const row = seenDoc(state, ctx, document);
  if (row === null) throw new TypeError("capture: the grade of a document was asked for by who doesn't see it");
  return noteOf({ state, ctx, whole: false, on: [] }, row);
}
/** A document's note with no sight applied, to stand on the arrival of what is made from it (`grade_kept`). It says
 *  nothing is owed: once the original is gone nobody brings what was. */
export const keptGrade = (state: State, ctx: CallContext, document: C.InformationId): C.GradeNote =>
  kept(state, ctx, document, null);
/** What a document made from another may tell of that one to readers who may not see it, as a redacted copy does, or the
 *  part kept of a register's file: its letter, and never whose it is, since whoever wrote it wrote it of the original;
 *  its weighing; and that it was captured for the same. Of a limited original neither who weighed it nor what it was had
 *  for is told, though the copy be limited too: that may be opened by itself. The weighing is then the member's whose
 *  call makes the copy. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function toldOfOriginal(
  state: State,
  ctx: CallContext,
  original: C.InformationId,
): {
  readonly grade: C.GradeNote;
  readonly weighing: { readonly weighing: C.Weighing; readonly by: Actor | null };
  readonly askedFor: "as_its_source" | readonly [];
} {
  const { by, ...weighing } = weighingOf(state, original);
  const confided = limitsOf(state, original) !== null;
  return {
    grade: { ...keptGrade(state, ctx, original), by: null },
    weighing: { weighing, by: confided && by !== null ? ctx.caller : by },
    askedFor: confided ? [] : "as_its_source",
  };
}
/** The same of one arrival of a page, whose letter a part served with it has. */
export const keptGradeOfArrival = (
  state: State,
  ctx: CallContext,
  document: C.InformationId,
  arrival: C.ArrivalId,
): C.GradeNote => kept(state, ctx, document, arrival);
function kept(state: State, ctx: CallContext, document: C.InformationId, arrival: C.ArrivalId | null): C.GradeNote {
  const row = docRow(state, document);
  if (row === null) throw new TypeError("capture: the grade of a document that is not held was asked for");
  return { ...noteOf({ state, ctx, whole: true, on: [] }, row, arrival), owed: [] };
}
/** Brings up to date what is kept with whatever was made from a document, the notes, that it was published and whether
 *  it was the team's redacted copy: as the document comes by one more route, and, in the transaction that removes it,
 *  before any of it goes. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
export function keepGradesFrom(tx: Transaction, state: State, ctx: CallContext, document: C.InformationId): void {
  const rows = state
    .rows(
      sql`SELECT DISTINCT came, CASE came WHEN 'with_page' THEN through_arrival END AS arrival FROM ${ARRIVAL}
          WHERE from_document = ${document} AND came IN ('unpacked', 'with_page')`,
    )
    .map(({ came, arrival }) => ({ came: String(came), arrival: arrival as C.ArrivalId | null }));
  for (const { came, arrival } of rows) {
    const note = JSON.stringify(kept(state, ctx, document, arrival));
    runIn(
      tx,
      sql`UPDATE ${ARRIVAL} SET grade_kept = ${note}
          WHERE from_document = ${document} AND came = ${came} AND (came = 'unpacked' OR through_arrival IS ${arrival})`,
    );
  }
  if (rows.some(({ came }) => came === "unpacked"))
    runIn(
      tx,
      sql`UPDATE ${ARRIVAL} SET from_copy = ${Number(isTeamsCopy(state, document))}
          WHERE from_document = ${document} AND came = 'unpacked'`,
    );
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  if (arrivalRows(state, document).some((one) => one.published))
    runIn(tx, sql`UPDATE ${ARRIVAL} SET published = 1 WHERE from_document = ${document}`);
}
export const gradeOf: typeof C.gradeOf = (capturing, ctx, document) => {
  const state = State.of(capturing);
  const row = seenDoc(state, ctx, document);
  return row === null ? refuse("document_unknown") : accept(gradeNote(state, ctx, row.document));
};

/** The letter of a file of another team's case: what that team's edition states for it, no higher than a fetched
 *  copy's, and C where it states none. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const importedLetter = (stated: string | null): C.ReceivedLetter =>
  stated === "A" || stated === "B" ? "B" : "C";

// ---- a document ----

/** The strongest of a document's arrivals, or that of the one named. Of several alike, one that was not lowered, and
 *  then the earliest. */
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
function noteOf(reading: Reading, row: DocRow, of: C.ArrivalId | null = null): C.GradeNote {
  const { state } = reading;
  const all = arrivalRows(state, row.document);
  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  if (row.capture === null) return { ...FETCHED, letter: "C", rests: "cited_only" };
  const [part] = state.rows(
    sql`SELECT 1 AS found FROM ${PART} WHERE document = ${row.document} AND unprotected = 1 AND capture IS NOT NULL
        LIMIT 1`,
  );
  const received = all.filter((arrival) => arrival.receipt_at !== null && (of === null || arrival.arrival === of));
  const seen = seenReceipts(reading, row);
  // What a file was made from may be gone, and its receipt with it: the note kept as it was made then speaks for it.
  const shown = received.filter(
    (arrival) => seen === null || seen.has(arrival.receipt_at) || arrival.grade_kept !== null,
  );
  const notes = (shown.length > 0 ? shown : received)
    .map((arrival) => noteOfArrival(reading, arrival, part !== undefined))
    .filter((note) => note !== null);
  const [first, ...rest] = notes;
  if (first === undefined) return of === null ? { ...FETCHED, letter: "C" } : noteOf(reading, row);
  const better = (a: C.GradeNote, b: C.GradeNote) =>
    Number(a.letter === "B") - Number(b.letter === "B") || Number(b.lowered) - Number(a.lowered);
  const best = rest.reduce((best, one) => (better(one, best) > 0 ? one : best), first);
  // A file cut from an archive has the archive's attestations, which its note carries.
  return best.rests === "container" ? best : { ...best, ...attested(reading, row) };
}

/** The instants of a document's receipts that the call sees, `null` where no sight is applied. */
function seenReceipts({ state, ctx, whole }: Reading, row: DocRow): ReadonlySet<ArrivalRow["receipt_at"]> | null {
  if (whole || row.capture === null) return null;
  // The same bytes may be other documents too: what is said of those says nothing of this one.
  const receipts = receiptsOf(state.given.provenance, ctx, row.capture).filter((one) => one.document === row.document);
  return new Set(receipts.map((one) => one.at));
}

// ---- one arrival ----

/** The note of one arrival by itself; `null` for one that rests on nothing but itself. */
function noteOfArrival(reading: Reading, arrival: ArrivalRow, partOpen: boolean): C.GradeNote | null {
  const { came } = arrival;
  const by = arrival.letter_by;
  const letter = arrival.letter ?? "C";
  switch (came) {
    case "fetched": {
      // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
      const archived = arrival.route === "archive";
      // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
      const unprotected = arrival.unprotected || partOpen;
      const own = archived || unprotected ? "C" : "B";
      const rests = archived ? "archived" : "fetched";
      return paid(reading, arrival, { ...FETCHED, letter: own, rests, unprotected });
    }
    case "own_browser": {
      const { unprotected } = arrival;
      const own = unprotected ? "C" : letter;
      return paid(reading, arrival, { ...FETCHED, letter: own, rests: "member", by, unprotected });
    }
    case "given":
    case "pulled":
      return paid(reading, arrival, { ...FETCHED, letter, rests: "member", by });
    case "in_person":
      return paid(reading, arrival, { ...FETCHED, letter, rests: "in_person", by });
    case "imported": {
      // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
      const { unprotected } = arrival;
      return { ...FETCHED, letter: unprotected ? "C" : letter, rests: "imported", unprotected };
    }
    // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
    case "unpacked":
      return restingOn(reading, arrival, "container", null);
    case "with_page": {
      const page = restingOn(reading, arrival, "page", arrival.through_arrival);
      if (page === null || !arrival.unprotected) return page;
      return { ...page, letter: "C", unprotected: true };
    }
    // The letter stands as it was when the copy was made, or the part was kept (`toldOfOriginal`).
    case "redacted":
      return arrival.grade_kept === null ? null : { ...arrival.grade_kept, rests: "original" };
    case "register_part": {
      if (arrival.grade_kept !== null) return { ...arrival.grade_kept, rests: "register_part" };
      const { unprotected } = arrival;
      return { ...FETCHED, letter: unprotected ? "C" : "B", rests: "register_part", unprotected };
    }
    case "cited":
      return { ...FETCHED, letter: "C", rests: "cited_only" };
  }
}

/** The note of what a file was cut from or served with, as it is now where that is held and the call sees it, and else
 *  as it stood then. */
function restingOn(
  reading: Reading,
  arrival: ArrivalRow,
  rests: "container" | "page",
  of: C.ArrivalId | null,
): C.GradeNote | null {
  const { state, ctx, whole, on } = reading;
  const source = arrival.from_document;
  if (source === null || source === arrival.document || on.includes(source)) return null;
  const row = whole ? docRow(state, source) : seenDoc(state, ctx, source);
  const note = row === null ? arrival.grade_kept : noteOf({ ...reading, on: [...on, arrival.document] }, row, of);
  return note === null ? null : { ...note, rests };
}

/** Lowers one rank, never below C, what came as a paid or account-gated result, or may have. */
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
function paid({ state }: Reading, arrival: ArrivalRow, note: C.GradeNote): C.GradeNote {
  const lowers = note.letter === "B" && paidStanding(state, arrival) === "paid";
  return lowers ? { ...note, letter: "C", lowered: true } : note;
}

// ---- attestations ----

/** Whether the bytes are co-attested, and what is owed. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
function attested({ state, ctx, whole }: Reading, row: DocRow): Pick<C.GradeNote, "coAttested" | "owed"> {
  const found = attestationsFor(state, ctx, row, whole ? { readersOf: row.document } : "caller");
  return { coAttested: found?.coAttested ?? false, owed: found?.owed ?? [] };
}
/** The attestations of a document's bytes, `null` where there are none to tell of. They are kept by the bytes, so what
 *  is told of them tells of each other document of the same bytes. The caller is told of them over every such document
 *  that it sees. What is kept to be told to whoever sees a document (`readersOf`) says nothing of them where one of
 *  those isn't seen by every such call, or where it can't be read which there are. */
// canon:m3nb22 — A count is a disclosure
export function attestationsFor(
  state: State,
  ctx: CallContext,
  { document, capture }: DocRow,
  told: "caller" | { readonly readersOf: C.InformationId },
): Attestations | null {
  if (capture === null) return null;
  if (told !== "caller") {
    const homes = registeredHomes(state.given.provenance, capture);
    if (homes.home !== "held" || homes.unresolved > 0) return null;
    // Of one that this call doesn't see it is told nothing here either.
    const others = homes.documents.filter(
      (home) => home !== document && heldAndVisible(state.given.record, ctx, home).ok,
    );
    if (others.some((home) => readersAlso(state, home, told.readersOf) !== "every_caller")) return null;
  }
  const found = attestationsOf(state.given.fetching, ctx, capture);
  return found.ok ? found.value : null;
}
/** Whether an act that meets a held document again wants an archive's save of its address that nothing held or owed gives:
 *  one its member asks for; or one left to the team's setting, where every act before declined it for itself. What the
 *  setting found off, or turned off, is not asked again for its sake. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export function asksSave(
  state: State,
  ctx: CallContext,
  document: C.InformationId,
  choice: ArchiveSaveChoice,
): boolean {
  if (choice === "declined") return false;
  const row = docRow(state, document);
  const known = row === null ? null : attestationsFor(state, ctx, row, "caller");
  if (choice === "team_setting") return known?.noArchiveSave === "declined";
  if (known === null) return true;
  const held = known.attempts.some((one) => one.kind === "archive_save" && one.outcome === "held");
  return !held && !known.owed.includes("archive_save");
}
