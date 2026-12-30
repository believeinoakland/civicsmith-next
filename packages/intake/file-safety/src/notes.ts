// Verdict notes: writing one, with the hold a finding or a warning places and the holds a clean look ends; carrying a
// finding to another document of the same bytes; and reading them.
import type { CallCode, VerdictTool } from "@civicsmith/fleet-file-scanner";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ActivePart,
  DeeperCheckId,
  DocumentUnknown,
  FileUnknown,
  HoldFinding,
  HoldId,
  HoldRelease,
  NoteId,
  NoteResult,
  PositionMalformed,
  SafetyPage,
  VerdictNote,
  WarningEnded,
} from "../contract.ts";
import { foundAltered, foundWhole, type Of, soundAt } from "./altered.ts";
import { alteredSince, askedFile, type FileRow, fileOf, isHeld, seenByAllWhoSee, sees } from "./files.ts";
import { type Covered, type Hold, holdOf, isCovered, isSameEngine, secondEngineMay } from "./hold-rows.ts";
import { changing, holdsOn } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { count, runIn, type SafetyState } from "./state.ts";
import { FILE, HOLD, NOTE } from "./tables.ts";
import { json, msOf, pageOf, rowsAfter, textOrNull, written } from "./values.ts";

/** What the check of a file's structure came to: looked at whole; the same, and it is a web page, which its source
 *  judges; a picture, which its source judges too and which is not looked into; not all of it could be; a kind it does not look into; one that needs a password; or an archive, whose files
 *  are judged by themselves. */
export type StructureState = "checked" | "page" | "picture" | "unread" | "unchecked" | "encrypted" | "archive";

/** A note as whoever looked gives it. `asked` is when the look was begun (`lookBegun`). */
export type Noted = {
  readonly looked: VerdictNote["looked"];
  readonly tool: VerdictNote["tool"];
  readonly engine: string;
  readonly family: readonly string[];
  readonly version: string | null;
  readonly signaturesAt: Instant | null;
  readonly asked: number;
  readonly result: NoteResult;
  readonly findings: readonly string[];
  readonly why: VerdictNote["why"];
  readonly limit: string | null;
  readonly active?: readonly ActivePart[];
  readonly structure?: StructureState;
  readonly deeper?: DeeperCheckId | null;
  readonly carriedFrom?: Id<string>;
};

/** When a look at a file is begun, as what it finds is weighed: after every hold placed on it so far, and after its
 *  bytes were last found to be others, or whole again, though the clock may not have moved between. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
export function lookBegun(state: SafetyState, { document, file }: Of): number {
  const hold = state.row(sql`SELECT max(since) AS at FROM ${HOLD} WHERE document = ${document} AND file = ${file}`);
  const altered = alteredSince(state, document, file);
  const sound = soundAt(state, { document, file });
  const since = [altered, sound].map((found) => (found === null ? 0 : msOf(found) + 1));
  return Math.max(state.now(), Number(hold?.at ?? 0) + 1, ...since);
}

function insert(state: SafetyState, tx: Transaction, { document, file }: FileRow, given: Noted): NoteId {
  const note = state.drawn("NOTE") as NoteId;
  const { looked, tool, engine, version, signaturesAt, asked, result, why, limit } = given;
  runIn(
    tx,
    sql`INSERT INTO ${NOTE} (note, document, file, looked, tool, engine, family, version, signatures_at, asked, at, result, findings, why, limit_reached, active, structure, deeper, carried_from) VALUES (${note}, ${document}, ${file}, ${looked}, ${tool}, ${engine}, ${written(given.family)}, ${version}, ${signaturesAt}, ${asked}, ${state.instant()}, ${result}, ${written(given.findings)}, ${why}, ${limit}, ${written(given.active ?? [])}, ${given.structure ?? null}, ${given.deeper ?? null}, ${given.carriedFrom ?? null})`,
  );
  return note;
}

/** The note of a file, or of its safe copy, not scanned for the reason it was last not scanned for, by the same tool,
 *  or `null`. What was said of it before its bytes were last found whole again is not said again of them. */
// canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
function sameAgain(state: SafetyState, { document, file }: FileRow, given: Noted): NoteId | null {
  if (given.result !== "not_scanned") return null;
  const last = state.row(
    sql`SELECT note, asked, result, why, limit_reached FROM ${NOTE} WHERE document = ${document} AND file = ${file} AND looked = ${given.looked} AND tool = ${given.tool} AND carried_from IS NULL ORDER BY note_no DESC LIMIT 1`,
  );
  const same = last?.result === "not_scanned" && last.why === given.why && last.limit_reached === given.limit;
  const sound = soundAt(state, { document, file });
  const isOfThese = sound === null || Number(last?.asked) > msOf(sound);
  return same && isOfThese && (given.deeper ?? null) === null ? (String(last.note) as NoteId) : null;
}

/** Writes a note, places the hold what it says asks for, releases or ends those it answers for, and does what follows
 *  where the file came into use or went out of it. The caller's transaction holds it all. Nothing is written, and
 *  `null` answered, of a file forgotten since the look was begun. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function note(state: SafetyState, tx: Transaction, ctx: CallContext, row: FileRow, given: Noted): NoteId | null {
  if (!isHeld(state, row.document, row.file)) return null;
  return changing(state, tx, ctx, row, () => {
    const isOfFile = given.looked === "scan" || given.looked === "sandbox";
    if (isOfFile && given.why === "file_altered") foundAltered(state, tx, row, given.asked);
    if (isOfFile && given.result !== "not_scanned") foundWhole(state, tx, row, given.asked);
    const again = sameAgain(state, row, given);
    if (again !== null) return again;
    const id = insert(state, tx, row, given);
    if (!isOfFile) return id;
    if (given.looked === "scan" && given.result !== "not_scanned") count(state, tx, "files_scanned");
    if (given.result === "found") count(state, tx, "files_found");
    if (given.result === "found" || given.result === "suspicious") place(state, tx, row, id, given);
    if (given.result === "clean") answerHolds(state, tx, row, id, given);
    return id;
  });
}

/** Places a hold for what no hold that stands or was released covers. */
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
// canon:psrxfs — A release covers only the findings its hold named; a new finding places a new hold
function place(state: SafetyState, tx: Transaction, row: FileRow, id: NoteId, given: Noted): void {
  const is: HoldFinding["is"] = given.result === "found" ? "found" : "warned";
  const { family, engine } = given;
  const covering = holdsOn(state, row).filter((hold) => hold.state !== "ended");
  const findings: readonly Covered[] = [...new Set(given.findings)]
    .filter((name) => !isCovered(covering, { family, is, name }))
    .map((name) => ({ engine, tool: given.tool as VerdictTool, is, name, family }));
  if (findings.length === 0) return;
  placeHold(state, tx, row, id, findings, false);
}

function placeHold(
  state: SafetyState,
  tx: Transaction,
  { document, file }: FileRow,
  id: NoteId,
  findings: readonly Covered[],
  carried: boolean,
): void {
  const warning = findings.every(({ is }) => is === "warned") ? 1 : 0;
  runIn(
    tx,
    sql`INSERT INTO ${HOLD} (hold, document, file, note, findings, warning, placed, since, state, carried) VALUES (${state.drawn("HOLD") as HoldId}, ${document}, ${file}, ${id}, ${written(findings)}, ${warning}, ${state.instant()}, ${state.now()}, 'stands', ${carried ? 1 : 0})`,
  );
  count(state, tx, "holds_placed");
}

/** Releases the holds a different engine's clean look may, and ends those whose every warning its engine took back.
 *  Only a look begun after a hold last began to stand counts for it. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
function answerHolds(state: SafetyState, tx: Transaction, row: FileRow, id: NoteId, given: Noted): void {
  for (const hold of holdsOn(state, row)) {
    if (hold.state !== "stands" || given.asked <= hold.since) continue;
    const isAnother = hold.findings.every(({ family }) => !isSameEngine(family, given.family));
    if (secondEngineMay(hold) && isAnother) {
      const release: HoldRelease = {
        hold: hold.hold,
        at: state.instant(),
        findings: hold.findings.map(({ family: _, ...finding }) => finding),
        how: "second_engine",
        tool: given.tool as VerdictTool,
        engine: given.engine,
        note: id,
      };
      runIn(tx, sql`UPDATE ${HOLD} SET state = 'released', released = ${written(release)} WHERE hold = ${hold.hold}`);
      count(state, tx, "holds_released");
    } else if (hold.warning) {
      const looks = looksEnding(state, row, hold);
      if (looks === null) continue;
      const ended: WarningEnded = { at: state.instant(), looks };
      runIn(tx, sql`UPDATE ${HOLD} SET state = 'ended', ended = ${written(ended)} WHERE hold = ${hold.hold}`);
    }
  }
}

/** The clean look, since the hold began to stand, of each engine that warned; or `null` while one has made none. */
function looksEnding(state: SafetyState, { document, file }: FileRow, hold: Hold): WarningEnded["looks"] | null {
  const clean = state.rows(
    sql`SELECT note, tool, engine, family FROM ${NOTE} WHERE document = ${document} AND file = ${file} AND looked IN ('scan', 'sandbox') AND result = 'clean' AND asked > ${hold.since} AND carried_from IS NULL ORDER BY note_no DESC`,
  );
  const looks = new Map<string, WarningEnded["looks"][number]>();
  for (const { family } of hold.findings) {
    const look = clean.find((one) => isSameEngine(json(one.family), family));
    if (look === undefined) return null;
    looks.set(String(look.note), {
      tool: String(look.tool) as VerdictTool,
      engine: String(look.engine),
      note: String(look.note) as NoteId,
    });
  }
  return [...looks.values()];
}

// ---- carrying a finding to another document of the same bytes ----

type Carry = { readonly to: FileRow; readonly from: Hold; readonly findings: readonly Covered[] };

/** The findings and warnings now owed to another document of the same bytes, every reader of which may see the one
 *  they were made for. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m3nb22 — A count is a disclosure
export function owedCarries(state: SafetyState): readonly Carry[] {
  const pairs = state.rows(
    sql`SELECT h.hold AS from_hold, f.file_no AS to_no FROM ${HOLD} h JOIN ${FILE} f ON f.file = h.file AND f.document <> h.document WHERE h.carried = 0 AND h.state <> 'ended' ORDER BY h.hold_no`,
  );
  return pairs.flatMap((pair): readonly Carry[] => {
    const from = state.row(sql`SELECT * FROM ${HOLD} WHERE hold = ${String(pair.from_hold)}`);
    const to = state.row(sql`SELECT * FROM ${FILE} WHERE file_no = ${Number(pair.to_no)}`);
    if (from === null || to === null) return [];
    const [hold, row] = [holdOf(from), fileOf(state, to)];
    const theirs = holdsOn(state, row).filter((one) => one.ended === null || msOf(one.ended.at) >= msOf(hold.placed));
    const findings = hold.findings.filter((finding) => !isCovered(theirs, finding));
    return findings.length > 0 && seenByAllWhoSee(state, row.document, hold.document)
      ? [{ to: row, from: hold, findings }]
      : [];
  });
}

export function carryOwed(state: SafetyState, ctx: CallContext): boolean {
  const owed = owedCarries(state);
  for (const { to, from, findings } of owed) {
    const made = state.row(sql`SELECT * FROM ${NOTE} WHERE note = ${from.note}`);
    if (made === null) continue;
    state.write(null, (tx) =>
      changing(state, tx, ctx, to, () => {
        const id = insert(state, tx, to, {
          looked: String(made.looked) as Noted["looked"],
          tool: String(made.tool) as Noted["tool"],
          engine: String(made.engine),
          family: json(made.family),
          version: textOrNull(made.version),
          signaturesAt: textOrNull(made.signatures_at),
          asked: Number(made.asked),
          result: String(made.result) as NoteResult,
          findings: findings.map(({ name }) => name),
          why: null,
          limit: null,
          carriedFrom: from.document,
        });
        placeHold(state, tx, to, id, findings, true);
      }),
    );
  }
  return owed.length > 0;
}

// ---- reading ----

export const noteShown = (state: SafetyState, ctx: CallContext, row: Row): VerdictNote => {
  const from = textOrNull<Id<string>>(row.carried_from);
  return {
    note: String(row.note) as NoteId,
    looked: String(row.looked) as VerdictNote["looked"],
    tool: String(row.tool) as VerdictNote["tool"],
    engine: String(row.engine),
    version: textOrNull(row.version),
    signaturesAt: textOrNull(row.signatures_at),
    at: String(row.at) as Instant,
    result: String(row.result) as NoteResult,
    findings: json(row.findings),
    why: textOrNull<CallCode>(row.why),
    limit: textOrNull(row.limit_reached),
    active: json(row.active),
    deeperCheck: textOrNull(row.deeper),
    carriedFrom: from !== null && sees(state, ctx, from) ? from : null,
  };
};

export const noteRow = (state: SafetyState, id: string): Row | null =>
  state.row(sql`SELECT * FROM ${NOTE} WHERE note = ${id}`);

/** The latest note of one kind of look by one tool, the file's own. */
export const latestNote = (
  state: SafetyState,
  { document, file }: FileRow,
  looked: VerdictNote["looked"],
  tool: VerdictNote["tool"],
): Row | null =>
  state.row(
    sql`SELECT * FROM ${NOTE} WHERE document = ${document} AND file = ${file} AND looked = ${looked} AND tool = ${tool} AND carried_from IS NULL ORDER BY note_no DESC LIMIT 1`,
  );

export function verdictNotes(
  state: SafetyState,
  ctx: CallContext,
  asked: { readonly document: string; readonly file: string | null },
  after: string | null,
  limit: number,
): Outcome<SafetyPage<VerdictNote>, DocumentUnknown | FileUnknown | PositionMalformed> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const { document, file } = found.value;
  const rows = state.rows(
    sql`SELECT * FROM ${NOTE} WHERE document = ${document} AND file = ${file} ORDER BY note_no DESC`,
  );
  const place = (row: Row) => String(row.note);
  const rest = rowsAfter(rows, after, place);
  return rest === null
    ? refuse("position_malformed")
    : accept(pageOf(rest, limit, (row) => noteShown(state, ctx, row), place));
}
