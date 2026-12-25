// Safe copies: a file rebuilt by an outside tool without the parts that act. One is asked for, made, scanned as a file
// of its own before anyone is handed it, and scanned again each week.
import type { OfferedToolId, Verdict } from "@civicsmith/fleet-file-scanner";
import type { NotTheReceiver } from "@civicsmith/intake-withholding";
import type { NotASession } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  DerivedOpened,
  DocumentUnknown,
  FileUnknown,
  NoTool,
  NotMade,
  NoVerdict,
  SafeCopy,
  ScanNotFresh,
  ScanPending,
  ToolsChanged,
} from "../contract.ts";
import { markAltered } from "./arrivals.ts";
import { REBUILDING } from "./asked.ts";
import { type Claimed, claimDue } from "./claims.ts";
import { askRefused, callWhy, toolNotes } from "./deeper.ts";
import { derivedPieces, type Gone, isStill, letGo, putWhole, wholeOf } from "./derived.ts";
import { sendTo } from "./door.ts";
import { askedFile, type FileRow, limitedTo, ownSession, rowOf, targetOf } from "./files.ts";
import { isUnchecked, judged } from "./judge.ts";
import { lookBegun, type Noted, note, noteRow, noteShown } from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import { count, digestOf, runIn, type SafetyState } from "./state.ts";
import { COPY } from "./tables.ts";
import { ANSWER_MS, DAY, json, numberOrNull, OPENING_MS, retryAfter, TRIES_MOST, WEEK, written } from "./values.ts";
import { noted, notLooked, silenceOf, unsent } from "./verdicts.ts";

type NotMadeWhy = Extract<SafeCopy, { copy: "not_made" }>["why"];

/** The most a copy may hold: it comes with no digest, so the whole of it is held while that is taken. */
const COPY_MOST = 50 * 1_048_576;

const copyRow = (state: SafetyState, { document, file }: Pick<FileRow, "document" | "file">): Row | null =>
  state.row(sql`SELECT * FROM ${COPY} WHERE document = ${document} AND file = ${file}`);

function copyShown(state: SafetyState, ctx: CallContext, row: Row): SafeCopy {
  const of = digestOf(row.file);
  switch (row.state) {
    case "made":
      return {
        of,
        copy: "made",
        tool: String(row.tool) as OfferedToolId,
        digest: digestOf(row.digest),
        size: Number(row.size),
        mediaType: String(row.media_type),
        removed: json(row.removed),
        removedInAll: Number(row.removed_in_all),
        made: String(row.made) as Instant,
      };
    case "kept_back": {
      const kept = noteRow(state, String(row.note));
      if (kept === null) throw new TypeError("file safety: a copy kept back names no note");
      return { of, copy: "kept_back", note: noteShown(state, ctx, kept) };
    }
    case "not_made":
      return { of, copy: "not_made", why: String(row.why) as NotMadeWhy };
    default:
      return { of, copy: "waiting", since: String(row.since) as Instant };
  }
}

type Asked = { readonly document: string; readonly file: string | null };

export function safeCopyOf(
  state: SafetyState,
  ctx: CallContext,
  asked: Asked,
): Outcome<SafeCopy | null, DocumentUnknown | FileUnknown> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = copyRow(state, found.value);
  return accept(row === null ? null : copyShown(state, ctx, row));
}

/** Whether the file has a verdict, a scan hold being one. */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
const hasVerdict = (state: SafetyState, row: FileRow): boolean => !isUnchecked(judged(state, row).why);

// canon:a6888d — When the original of a file opens
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export function askCopy(
  state: SafetyState,
  ctx: CallContext,
  asked: Asked & { readonly tools: readonly string[] },
): Outcome<SafeCopy, DocumentUnknown | FileUnknown | NoVerdict | NotTheReceiver | NoTool | ToolsChanged> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = found.value;
  if (!hasVerdict(state, row)) return refuse("no_verdict");
  const held = copyRow(state, row);
  if (held?.state === "made") return accept(copyShown(state, ctx, held));
  const refused = askRefused(state, ctx, row, asked.tools, REBUILDING);
  if (refused !== null) return refuse(refused);
  if (held?.state !== "waiting") state.write(null, (tx) => begin(state, tx, row, asked.tools));
  const now = copyRow(state, row);
  if (now === null) throw new TypeError("file safety: a copy asked for is not held");
  return accept(copyShown(state, ctx, now));
}

/** Asks for a copy by the tools given, in the place of any that was not made or is kept back. */
export function begin(
  state: SafetyState,
  tx: Transaction,
  { document, file }: FileRow,
  tools: readonly string[],
): void {
  const wasOpen = limitedTo(state, document) === null ? 1 : 0;
  runIn(tx, sql`DELETE FROM ${COPY} WHERE document = ${document} AND file = ${file}`);
  runIn(
    tx,
    sql`INSERT INTO ${COPY} (document, file, state, since, was_open, tools, due) VALUES (${document}, ${file}, 'waiting', ${state.instant()}, ${wasOpen}, ${written(tools)}, ${state.now()})`,
  );
}

// ---- making one, and scanning it ----

export const copiesDue = (state: SafetyState, of: "waiting" | "made"): number | null =>
  numberOrNull(
    state.row(
      of === "waiting"
        ? sql`SELECT min(due) AS due FROM ${COPY} WHERE due IS NOT NULL AND state = 'waiting'`
        : sql`SELECT min(due) AS due FROM ${COPY} WHERE due IS NOT NULL AND state <> 'waiting'`,
    )?.due,
  );

/** Makes the copies asked for, and scans again those whose week is over: each kind of work by the consumer it is of. */
export async function doCopies(
  state: SafetyState,
  ctx: CallContext,
  until: number,
  of: "waiting" | "made",
): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const due = copiesDue(state, of);
    if (due === null || due > state.now()) break;
    const claimed = claimDue(state, COPY, "copy", of);
    if (claimed === null) break;
    did = true;
    const work = of === "waiting" ? makeCopy : scanAgain;
    await state.within(claimed.name, ANSWER_MS, () => work(state, ctx, claimed));
  }
  return did;
}

function giveUp(state: SafetyState, claimed: Claimed, why: NotMadeWhy): void {
  state.write(null, (tx) => {
    if (!isStill(tx, claimed)) return;
    runIn(
      tx,
      sql`UPDATE ${COPY} SET state = 'not_made', why = ${why}, due = NULL, claim = NULL, digest = NULL WHERE copy_no = ${Number(claimed.row.copy_no)}`,
    );
  });
}

type Rebuilt = {
  readonly tool: OfferedToolId;
  readonly digest: Sha256Hex;
  readonly size: number;
  readonly mediaType: string;
  readonly removed: readonly string[];
  readonly removedInAll: number;
};

async function makeCopy(state: SafetyState, ctx: CallContext, claimed: Claimed): Promise<void> {
  const { row } = claimed;
  const file = rowOf(state, String(row.document), String(row.file));
  if (file === null) return;
  const asReceiver = Number(row.was_open) === 0;
  let why: NotMadeWhy = "no_longer_on";
  let mayPass = false;
  for (const tool of json<readonly string[]>(row.tools)) {
    const came = await rebuild(state, ctx, claimed, tool, file, asReceiver);
    if (came === "gone") return;
    if ("tool" in came) return keepCopy(state, ctx, claimed, file, came);
    // The word of a tool that was sent the file says more than that another was not on.
    if (came.why !== "no_longer_on") why = came.why;
    mayPass ||= came.again;
  }
  const tries = Number(row.tries) + 1;
  if (!mayPass || tries >= TRIES_MOST) return giveUp(state, claimed, why);
  state.write(null, (tx) => {
    if (isStill(tx, claimed))
      runIn(
        tx,
        sql`UPDATE ${COPY} SET claim = NULL, digest = NULL, tries = ${tries}, due = ${state.now() + retryAfter(tries - 1)} WHERE copy_no = ${Number(row.copy_no)}`,
      );
  });
}

async function rebuild(
  state: SafetyState,
  ctx: CallContext,
  claimed: Claimed,
  id: string,
  file: FileRow,
  asReceiver: boolean,
): Promise<Rebuilt | Gone | { readonly why: NotMadeWhy; readonly again: boolean }> {
  let begun = 0;
  const answer = await sendTo(state, ctx, id, file.document, asReceiver, (tool) => {
    begun = lookBegun(state, file);
    return state.scanner.rebuild({ target: targetOf(state, file), tool });
  });
  if (!answer.sent) {
    if (answer.why === "not_ready") return { why: "service-unreachable", again: true };
    // One whose budget is spent is used for nothing until the next month, as one that is off is.
    return { why: answer.why === "limited_since" ? answer.why : "no_longer_on", again: false };
  }
  const got = answer.answer;
  if (!got.ok) {
    if (got.code === "rebuild-unsupported") return { why: "kind_not_rebuilt", again: false };
    const why = callWhy(got.code);
    if (why === "too_large" || why === "file_unreadable") return { why, again: why === "file_unreadable" };
    if (why === "file_altered") {
      markAltered(state, ctx, file, begun);
      return { why: "file_unreadable", again: false };
    }
    return { why: why as NotMadeWhy, again: why === "service-unreachable" || why === "time-limit" };
  }
  const whole = await wholeOf(got.bytes, COPY_MOST);
  if (!whole.ok)
    return whole.code === "too_large"
      ? { why: "too_large", again: false }
      : { why: "service-unreachable", again: true };
  const put = await putWhole(state, claimed, whole.value);
  if (!put.ok) return put.code === "gone" ? put.code : { why: "file_unreadable", again: true };
  return {
    tool: answer.offered,
    digest: put.value,
    size: whole.value.length,
    mediaType: got.contentType,
    removed: got.removed,
    removedInAll: got.removedCount,
  };
}

/** What a scan of a copy came to: its notes, and whether the built-in scanner found it clean. */
type Looked = { readonly notes: readonly Noted[]; readonly asked: number };

/** Scans a copy with the team's own scanner, and with every tool that works on every file. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
async function scanCopy(
  state: SafetyState,
  ctx: CallContext,
  document: Id<string>,
  copy: { readonly file: Sha256Hex; readonly bytes: number },
  everyTool: boolean,
): Promise<Looked> {
  const asked = state.now();
  const target = targetOf(state, copy, "derived");
  const answer = await state.scanner.scan([target]);
  const said = answer.ok
    ? answer.verdicts.flatMap((verdict: Verdict) => noted(verdict, "copy", asked) ?? [])
    : [notLooked("clamav", "copy", asked, silenceOf(answer))];
  const notes = said.length > 0 ? said : [notLooked("clamav", "copy", asked, "scanner_unreachable")];
  if (!everyTool) return { notes, asked };
  for (const tool of state.tools.on("scan").filter(({ everyFile }) => everyFile)) {
    if (tool.outsideCompany && limitedTo(state, document) !== null) continue;
    const begun = state.now();
    const also = await sendTo(state, ctx, tool.tool, document, false, (call) =>
      state.scanner.scanWith({ target, tool: call }),
    );
    if (also.sent)
      notes.push(
        ...toolNotes(state, tool.offered, also.answer, begun).map((one) => ({ ...one, looked: "copy" as const })),
      );
    else notes.push(...unsent(tool.offered, "copy", begun, also.why));
  }
  return { notes, asked };
}

const KEEPS_BACK = ["found", "suspicious", "encrypted"];

/** Notes what the scan of a copy came to, and answers the note to keep it back for: of any that found, warned or met
 *  encryption, or, for the first scan of it, of the built-in scanner's where that is not clean. */
function noteCopy(
  state: SafetyState,
  tx: Transaction,
  ctx: CallContext,
  file: FileRow,
  { notes }: Looked,
  isFirst: boolean,
): { readonly keepsBack: string | null; readonly isClean: boolean } {
  let keepsBack: string | null = null;
  for (const one of notes) {
    const id = note(state, tx, ctx, file, one);
    if (KEEPS_BACK.includes(one.result) || (isFirst && one.tool === "clamav" && one.result !== "clean"))
      keepsBack ??= id;
  }
  return { keepsBack, isClean: notes.some(({ tool, result }) => tool === "clamav" && result === "clean") };
}

// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
async function keepCopy(
  state: SafetyState,
  ctx: CallContext,
  claimed: Claimed,
  file: FileRow,
  made: Rebuilt,
): Promise<void> {
  const looked = await scanCopy(state, ctx, file.document, { file: made.digest, bytes: made.size }, true);
  state.write(null, (tx) => {
    const no = Number(claimed.row.copy_no);
    if (!isStill(tx, claimed)) return letGo(state, tx, made.digest);
    // One removed as it was put is named no more, and is made again.
    if (runIn(tx, sql`SELECT digest FROM ${COPY} WHERE copy_no = ${no}`)[0]?.digest !== made.digest) {
      runIn(tx, sql`UPDATE ${COPY} SET claim = NULL, digest = NULL, due = ${state.now()} WHERE copy_no = ${no}`);
      return;
    }
    const { keepsBack } = noteCopy(state, tx, ctx, file, looked, true);
    const [to, due] = keepsBack === null ? ["made", looked.asked + WEEK] : ["kept_back", null];
    runIn(
      tx,
      sql`UPDATE ${COPY} SET state = ${to}, claim = NULL, due = ${due}, tool = ${made.tool}, digest = ${keepsBack === null ? made.digest : null}, size = ${made.size}, media_type = ${made.mediaType}, removed = ${written(made.removed)}, removed_in_all = ${made.removedInAll}, made = ${state.instant()}, clean_at = ${keepsBack === null ? looked.asked : null}, note = ${keepsBack} WHERE copy_no = ${no}`,
    );
    count(state, tx, "safe_copies");
  });
}

async function scanAgain(state: SafetyState, ctx: CallContext, { row }: Claimed): Promise<void> {
  await rescan(state, ctx, row, true);
}

/** Scans a copy once more, and keeps it back where the scan says so. */
async function rescan(state: SafetyState, ctx: CallContext, row: Row, everyTool: boolean): Promise<void> {
  const file = rowOf(state, String(row.document), String(row.file));
  if (file === null) return;
  const copy = { file: digestOf(row.digest), bytes: Number(row.size) };
  const looked = await scanCopy(state, ctx, file.document, copy, everyTool);
  state.write(null, (tx) => {
    const no = Number(row.copy_no);
    if (runIn(tx, sql`SELECT 1 AS held FROM ${COPY} WHERE copy_no = ${no} AND state = 'made'`).length === 0) return;
    const { keepsBack, isClean } = noteCopy(state, tx, ctx, file, looked, false);
    if (keepsBack !== null)
      runIn(
        tx,
        sql`UPDATE ${COPY} SET state = 'kept_back', digest = NULL, due = NULL, claim = NULL, note = ${keepsBack} WHERE copy_no = ${no}`,
      );
    else if (isClean)
      runIn(
        tx,
        sql`UPDATE ${COPY} SET clean_at = ${looked.asked}, due = ${looked.asked + WEEK}, claim = NULL WHERE copy_no = ${no}`,
      );
    else runIn(tx, sql`UPDATE ${COPY} SET due = ${state.now() + DAY}, claim = NULL WHERE copy_no = ${no}`);
  });
}

// ---- handing it over ----

export async function safeCopyBytes(
  state: SafetyState,
  ctx: CallContext,
  asked: Asked,
): Promise<
  Outcome<
    DerivedOpened,
    NotASession | DocumentUnknown | FileUnknown | NoVerdict | NotMade | ScanPending | ScanNotFresh | FilesUnavailable
  >
> {
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = found.value;
  if (!hasVerdict(state, row)) return refuse("no_verdict");
  const mayHave = (): boolean => ownSession(state, ctx) && askedFile(state, ctx, asked).ok;
  const open = (copy: Row): Outcome<DerivedOpened, NotMade> => {
    const [digest, size] = [digestOf(copy.digest), Number(copy.size)];
    return accept({
      bytes: derivedPieces(state, digest, size, mayHave),
      size,
      digest,
      mediaType: String(copy.media_type),
    });
  };
  const isFresh = (copy: Row): boolean => Number(copy.clean_at ?? 0) >= state.now() - WEEK;
  const held = copyRow(state, row);
  if (held?.state !== "made") return refuse("not_made");
  if (isFresh(held)) return open(held);
  // canon:a6888d — When the original of a file opens
  const scan = await state.within(`copy ${Number(held.copy_no)}`, OPENING_MS, () => rescan(state, ctx, held, false));
  // It may have been expunged, or taken from the caller's sight, while it was scanned.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  if (scan.late) return refuse("scan_pending");
  const now = copyRow(state, row);
  if (now?.state !== "made") return refuse("not_made");
  return isFresh(now) ? open(now) : refuse("scan_not_fresh");
}
