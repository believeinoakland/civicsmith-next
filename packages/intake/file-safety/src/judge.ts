// Whether a file may be used, worked out from its notes and its holds each time it is asked, and what is done when a
// write changes it.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { cascade, type UseReader } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FileSafety, FileUse, HeldWhy, HoldRelease, UncheckedWhy } from "../contract.ts";
import { type FileRow, fileOf } from "./files.ts";
import { type Hold, holdOf, isCovered } from "./hold-rows.ts";
import { runIn, SafetyState } from "./state.ts";
import { CHANGE, FILE, HOLD, NOTE, TELL } from "./tables.ts";
import { isOn } from "./tool-rows.ts";
import { json, msOf, textOrNull } from "./values.ts";

export const HELD_WHYS: readonly HeldWhy[] = Object.freeze([
  "file_altered",
  "scan_hold",
  "encrypted",
  "awaiting_scan",
  "scanner_absent",
  "scanner_unreachable",
  "signatures_absent",
  "signatures_stale",
  "scan_undecided",
  "file_unreadable",
  "unscannable",
  "too_large",
]);

const isHeldWhy = (word: string): word is HeldWhy => (HELD_WHYS as readonly string[]).includes(word);

/** What the notes of a file's own looks say of it: whether a scanner cleared it, and the last scan that did; the note
 *  by which it needs a password, and the latest scan, which left it held for a cause, each with since when the same was
 *  said of it without a break. */
type Verdict = {
  readonly cleared: boolean;
  readonly clearedAt: number | null;
  readonly encrypted: Row | null;
  readonly encryptedSince: string | null;
  readonly latest: Row | null;
  readonly latestSince: string | null;
};

const DECIDES = ["clean", "found", "suspicious", "not_flagged", "flagged"];

/** Whether a scan's note clears the file: it named nothing, or only what a release covers. */
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
function clears(note: Row, released: readonly Hold[]): boolean {
  if (note.looked !== "scan") return false;
  if (note.result === "clean") return true;
  if (note.result !== "found" && note.result !== "suspicious") return false;
  const is = note.result === "found" ? "found" : "warned";
  const family = json<readonly string[]>(note.family);
  return json<readonly string[]>(note.findings).every((name) => isCovered(released, { family, is, name }));
}

/** When the first of the last notes was written that all say the same. */
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
function sinceOf(notes: readonly Row[], says: (note: Row) => boolean): string | null {
  const other = notes.findLastIndex((note) => !says(note));
  return textOrNull(notes[other + 1]?.at);
}

function verdictOf(notes: readonly Row[], released: readonly Hold[]): Verdict {
  const clearing = notes.filter((note) => clears(note, released));
  // Each engine's last word on whether the file needs a password: one that then looked inside has taken it back.
  const word = new Map<string, Row>();
  const words = notes.filter(({ result }) => result === "encrypted" || DECIDES.includes(String(result)));
  for (const note of words) word.set(String(note.engine), note);
  const encrypted = [...word.values()].filter(({ result }) => result === "encrypted");
  const sinceEach = encrypted.flatMap(
    ({ engine }) =>
      sinceOf(
        words.filter((note) => note.engine === engine),
        ({ result }) => result === "encrypted",
      ) ?? [],
  );
  const scans = notes.filter(({ looked }) => looked === "scan");
  const latest = scans.findLast(({ tool }) => tool === "clamav") ?? scans.at(-1) ?? null;
  const why = causeOf(latest);
  return {
    cleared: clearing.length > 0,
    clearedAt: clearing.length === 0 ? null : Math.max(...clearing.map((note) => msOf(String(note.at)))),
    encrypted: encrypted[0] ?? null,
    encryptedSince: sinceEach.sort()[0] ?? null,
    latest,
    latestSince: sinceOf(
      scans.filter(({ tool }) => tool === latest?.tool),
      (note) => (note.why === null) === (latest?.why === null) && causeOf(note) === why,
    ),
  };
}

/** Everything the answer rests on, for the reads that say more than the answer. */
export type Judged = Verdict & {
  readonly holds: readonly Hold[];
  readonly standing: readonly Hold[];
  readonly released: readonly Hold[];
  readonly why: HeldWhy | null;
};

const ownNotes = (state: SafetyState, { document, file }: FileRow): readonly Row[] =>
  state.rows(
    sql`SELECT looked, tool, engine, family, at, result, findings, why, limit_reached FROM ${NOTE} WHERE document = ${document} AND file = ${file} AND looked IN ('scan', 'sandbox', 'structure') AND carried_from IS NULL ORDER BY note_no`,
  );

export const holdsOn = (state: SafetyState, { document, file }: FileRow): readonly Hold[] =>
  state
    .rows(sql`SELECT * FROM ${HOLD} WHERE document = ${document} AND file = ${file} ORDER BY hold_no DESC`)
    .map(holdOf);

/** The cause for which a file no scanner cleared is held, by its latest scan. */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
function causeOf(latest: Row | null): UncheckedWhy {
  if (latest === null) return "awaiting_scan";
  const why = textOrNull(latest.why) ?? "scan_undecided";
  // The scanner met other bytes: whether they still are is said by `alteredAt`, and none has looked at the file's own.
  if (why === "file_altered") return "awaiting_scan";
  // An outside tool that gave no answer says so by its own code: the file is as one no scanner answered for.
  return isHeldWhy(why) && why !== "scan_hold" ? why : "scanner_unreachable";
}

export function judged(state: SafetyState, row: FileRow): Judged {
  const holds = holdsOn(state, row);
  const standing = holds.filter((hold) => hold.state === "stands");
  const released = holds.filter((hold) => hold.state === "released");
  const verdict = verdictOf(ownNotes(state, row), released);
  const why =
    row.alteredAt !== null
      ? "file_altered"
      : standing.length > 0
        ? "scan_hold"
        : verdict.encrypted !== null
          ? "encrypted"
          : verdict.cleared
            ? null
            : causeOf(verdict.latest);
  return { ...verdict, holds, standing, released, why };
}

/** What could be done next about a held file, the lightest first. */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
function nextFor(state: SafetyState, why: HeldWhy, { standing }: Judged): Extract<FileUse, { use: "held" }>["next"] {
  switch (why) {
    case "awaiting_scan":
      return ["wait"];
    case "scanner_absent":
      return ["tell_administrator"];
    case "scanner_unreachable":
    case "signatures_absent":
    case "signatures_stale":
    case "file_unreadable":
      return ["wait", "tell_administrator"];
    case "scan_undecided":
      return ["wait", ...(isOn(state, "scan") ? (["deeper_check"] as const) : []), "tell_administrator"];
    case "file_altered":
      return ["readable_copy", "tell_administrator"];
    case "encrypted":
      return ["copy_without_password"];
    case "unscannable":
    case "too_large":
      return [...(isOn(state, "scan") ? (["deeper_check"] as const) : []), "readable_copy", "tell_administrator"];
    case "scan_hold": {
      const another = isOn(state, "scan") || isOn(state, "sandbox");
      const mayEnd = standing.some(
        ({ warning, findings }) =>
          (another && findings.every(({ tool }) => tool === "clamav")) ||
          (warning && findings.every(({ tool }) => tool === "clamav" || isOn(state, null, tool))),
      );
      return mayEnd && another ? ["deeper_check", "release_hold"] : ["release_hold"];
    }
  }
}

/** The instant the file last came into use, or went out of it. */
const changedAt = (state: SafetyState, { document, file }: FileRow, to: string): Instant | null =>
  textOrNull<Instant>(
    state.row(
      sql`SELECT at FROM ${CHANGE} WHERE document = ${document} AND file = ${file} AND now_use = ${to} ORDER BY position DESC LIMIT 1`,
    )?.at,
  );

function heldSince(row: FileRow, why: HeldWhy, { standing, encryptedSince, latestSince }: Judged): Instant {
  const since =
    why === "file_altered"
      ? row.alteredAt
      : why === "scan_hold"
        ? standing.map((hold) => hold.sinceAt).sort()[0]
        : why === "encrypted"
          ? encryptedSince
          : latestSince;
  return String(since ?? row.arrived) as Instant;
}

export function useFrom(state: SafetyState, row: FileRow, of: Judged): FileUse {
  const { why } = of;
  if (why === null) {
    const releases = of.released.flatMap(({ released }): readonly HoldRelease[] =>
      released === null ? [] : [released],
    );
    return {
      use: "released",
      since: changedAt(state, row, "released") ?? (row.arrived as Instant),
      by: releases.length > 0 ? "hold_released" : "clear_verdict",
      releases,
    };
  }
  const limited = why === "encrypted" ? of.encrypted : why === "unscannable" || why === "too_large" ? of.latest : null;
  return {
    use: "held",
    why,
    since: heldSince(row, why, of),
    limit: textOrNull(limited?.limit_reached),
    next: nextFor(state, why, of),
  };
}

export const useNow = (state: SafetyState, row: FileRow): FileUse => useFrom(state, row, judged(state, row));

/** Whether a file has no verdict: it was not looked at and flagged, and no scanner cleared it. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export const isUnchecked = (why: HeldWhy | null): why is UncheckedWhy => why !== null && why !== "scan_hold";

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function useReader(safety: FileSafety): UseReader {
  const state = SafetyState.of(safety);
  const held = (code: HeldWhy) => ({ use: "held", code: code as string as ForeignCode }) as const;
  return (document, files) => {
    if (files.length === 0) return held("awaiting_scan");
    const whys = files.map((file) => {
      const row = state.row(sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
      return row === null ? "awaiting_scan" : judged(state, fileOf(state, row)).why;
    });
    const why = HELD_WHYS.find((one) => whys.includes(one));
    return why === undefined ? { use: "released" } : held(why);
  };
}

// ---- when it changes ----

/** The present row of a file, inside a transaction that may have changed it. */
const present = (state: SafetyState, tx: Transaction, { document, file }: FileRow): FileRow | null => {
  const [row] = runIn(tx, sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  return row === undefined ? null : fileOf(state, row);
};

/** Does work that may change whether a file is in use and, where it did, flags what cites the document of a file
 *  withdrawn, and then keeps the change for those who follow. `isNew` says that nobody was ever told of the file. */
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:tnxf4b — The removal of cited material is never silent
export function changing<T>(
  state: SafetyState,
  tx: Transaction,
  ctx: CallContext,
  row: FileRow,
  work: () => T,
  isNew = false,
): T {
  const wasInUse = !isNew && judged(state, present(state, tx, row) ?? row).why === null;
  const done = work();
  const now = present(state, tx, row);
  if (now === null) return done;
  const { why } = judged(state, now);
  if (wasInUse === (why === null)) return done;
  // One already removed from the record has nothing left that could cite it.
  if (why !== null && now.own) cascade(state.given.record, tx, ctx, { cause: "source_status", source: now.document });
  runIn(
    tx,
    sql`INSERT INTO ${CHANGE} (document, file, own, at, now_use, why) VALUES (${now.document}, ${now.file}, ${now.own ? 1 : 0}, ${state.instant()}, ${why === null ? "released" : "withdrawn"}, ${why})`,
  );
  runIn(tx, sql`INSERT OR IGNORE INTO ${TELL} (document) VALUES (${now.document})`);
  return done;
}
