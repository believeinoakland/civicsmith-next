// When an original opens, and opening one: the scan made first where the last clean one is over a week old, and the
// bytes handed over. Nothing says that it was opened, or by whom.
import type { FileAbsent } from "@civicsmith/intake-capture";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, sql } from "@civicsmith/kernel-store";
import type {
  DocumentUnknown,
  FileSafetyShown,
  FileUnknown,
  HeldWhy,
  OpeningWarning,
  OriginalOpened,
  OriginalOpens,
  OriginalWithheld,
  ScanPending,
  ThreatGrade,
  WarningsUnconfirmed,
} from "../contract.ts";
import { markAltered } from "./arrivals.ts";
import { CHECKING, REBUILDING, toolsAsked } from "./asked.ts";
import { checkShown, hasFreshCheck, latestCheck } from "./deeper.ts";
import { inPieces } from "./derived.ts";
import { askedFile, type FileRow, ownSession, targetOf } from "./files.ts";
import { gradeOf } from "./grade.ts";
import { shown } from "./hold-rows.ts";
import { type Judged, judged, useFrom } from "./judge.ts";
import { latestNote, lookBegun, noteShown } from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import { rangeOf } from "./ranges.ts";
import { isBeingScanned, settle } from "./scan.ts";
import { runIn, type SafetyState } from "./state.ts";
import { FILE } from "./tables.ts";
import { CLAIM_MS, OPENING_MS, WEEK } from "./values.ts";
import { silenceOf } from "./verdicts.ts";

const WARNINGS: readonly OpeningWarning[] = Object.freeze(["own_device", "macros_off"]);

/** Whether a scan no older than a week found the file clean, or named only what a release covers. */
const isFresh = (state: SafetyState, { clearedAt }: Judged): boolean =>
  clearedAt !== null && clearedAt >= state.now() - WEEK;

/** Why no scan could be made now, as far as the last one tells. One the scanner didn't answer may go well the next
 *  time. */
const LASTING = ["scanner_absent", "signatures_absent", "signatures_stale"];

// canon:a6888d — When the original of a file opens
export function opensAs(state: SafetyState, row: FileRow, of: Judged, { threat }: ThreatGrade): OriginalOpens {
  if (of.why !== null) return { opens: "not_now", why: "file_not_in_use" };
  const scanFirst = !isFresh(state, of);
  if (scanFirst && LASTING.includes(String(latestNote(state, row, "scan", "clamav")?.why)))
    return { opens: "not_now", why: "scan_not_fresh" };
  if (threat === "low") return { opens: "in_one_step", after: "low", scanFirst };
  if (hasFreshCheck(state, row)) return { opens: "in_one_step", after: "deeper_check", scanFirst };
  return { opens: "after_warnings", confirm: WARNINGS, scanFirst };
}

type Asked = { readonly document: string; readonly file: string | null };

// canon:6ee1tw — Opening a file
export async function fileSafetyOf(
  state: SafetyState,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<FileSafetyShown, DocumentUnknown | FileUnknown>> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = found.value;
  const threat = await gradeOf(state, ctx, row);
  // Asked for and judged anew after the last wait, so that the parts of one answer agree, and one taken from the
  // caller's sight meanwhile is not told of.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  const of = judged(state, still.value);
  const latest = latestNote(state, row, "scan", "clamav");
  const check = latestCheck(state, row);
  return accept({
    document: row.document,
    file: row.file,
    use: useFrom(state, still.value, of),
    threat,
    holds: of.holds.map((hold) => shown(state, hold)),
    latestScan: latest === null ? null : noteShown(state, ctx, latest),
    deeperCheck: check === null ? null : checkShown(check),
    original: opensAs(state, row, of, threat),
    deeperTools: toolsAsked(state, ctx, row, CHECKING),
    copyTools: toolsAsked(state, ctx, row, REBUILDING),
  });
}

type Opening = Outcome<
  OriginalOpened,
  | ArgumentsMalformed
  | NotASession
  | DocumentUnknown
  | FileUnknown
  | OriginalWithheld
  | WarningsUnconfirmed
  | ScanPending
  | FileAbsent
  | FilesUnavailable,
  { readonly why?: HeldWhy }
>;

// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export async function openOriginal(
  state: SafetyState,
  ctx: CallContext,
  asked: Asked,
  confirmed: readonly OpeningWarning[],
): Promise<Opening> {
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = found.value;
  const threat = await gradeOf(state, ctx, row);
  // After each wait the file is asked for anew: it may have been expunged, or taken from the caller's sight.
  const graded = askedFile(state, ctx, asked);
  if (!graded.ok) return graded;
  const of = judged(state, graded.value);
  if (of.why !== null) return refuse("file_not_in_use", { why: of.why });
  const opens = opensAs(state, row, of, threat);
  if (opens.opens === "after_warnings" && !opens.confirm.every((warning) => confirmed.includes(warning)))
    return refuse("warnings_unconfirmed");
  if (!isFresh(state, of)) {
    if (isBeingScanned(state, row)) return refuse("scan_pending");
    const scanned = await state.within(`opening ${row.document} ${row.file}`, OPENING_MS, () =>
      scanNow(state, ctx, row),
    );
    const seen = askedFile(state, ctx, asked);
    if (!seen.ok) return seen;
    if (scanned.late) return refuse("scan_pending");
    const now = judged(state, seen.value);
    if (now.why !== null) return refuse("file_not_in_use", { why: now.why });
    if (!isFresh(state, now)) return refuse("scan_not_fresh");
  }
  const begun = lookBegun(state, row);
  const size = await state.given.raw.size(row.file);
  if (size.ok && size.value !== row.bytes) markAltered(state, ctx, row, begun);
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  const { why } = judged(state, still.value);
  if (why !== null) return refuse("file_not_in_use", { why });
  if (!size.ok) return size;
  const mayHave = (): boolean => ownSession(state, ctx) && askedFile(state, ctx, asked).ok;
  return accept({
    bytes: inPieces(row.bytes, mayHave, async (offset, length) => {
      const got = await rangeOf(state, ctx, row, offset, length);
      if (!got.ok) throw new Error(`file safety: an original could not be read (${got.code})`);
      return got.value;
    }),
    size: row.bytes,
    digest: row.file,
    name: row.name,
    mediaType: row.mediaType,
  });
}

/** Scans a file with the team's own scanner alone, before its original opens. The claim is the weekly scan's own, so
 *  that one asks nothing meanwhile, and the note that is left is as any other's. */
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
async function scanNow(state: SafetyState, ctx: CallContext, row: FileRow): Promise<void> {
  const mark = state.drawn("claim");
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${FILE} SET due = ${state.now() + CLAIM_MS}, claim = ${mark} WHERE document = ${row.document} AND file = ${row.file}`,
    ),
  );
  const asked = lookBegun(state, row);
  const answer = await state.scanner.scan([targetOf(state, row)]);
  settle(state, ctx, row, mark, asked, answer.ok ? (answer.verdicts[0] ?? null) : silenceOf(answer));
}
