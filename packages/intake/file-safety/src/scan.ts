// The scan of every file: taking up what capture took in, the team's own scanner over a batch, this package's look at
// each file's structure, the tools that work on every file, and the lookups of web addresses.
import { scannerLimits, type ToolKind, type Verdict } from "@civicsmith/fleet-file-scanner";
import { type FileArrived, filesArrived, useJudged } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { addressesDue, lookUp } from "./addresses.ts";
import { givenAltered, givenSound, soundAt } from "./altered.ts";
import { readDue, readingDue } from "./bytes.ts";
import { begin as beginCopy, copiesDue, doCopies } from "./copy.ts";
import { scanBy, submit } from "./deeper.ts";
import { ARRIVALS, type FileRow, fileOf, limitedTo, rowOf, sourceOf, targetOf } from "./files.ts";
import { changing, isUnchecked, judged } from "./judge.ts";
import { carryOwed, latestNote, lookBegun, type Noted, note, owedCarries } from "./notes.ts";
import { runIn, type SafetyState, setMark } from "./state.ts";
import { STRUCTURE, structureNoted, structureOf } from "./structure.ts";
import { BYTES, COPY, FILE, SUBMITTED, TELL } from "./tables.ts";
import { isOutsideCompany, type ToolRow, toolRows, toolsOn } from "./tool-rows.ts";
import { ANSWER_MS, CLAIM_MS, DAY, HOUR, retryAfter, WEEK } from "./values.ts";
import { noted, notLooked, silenceOf } from "./verdicts.ts";

/** How many files are taken up at once, and the most bytes a batch of several holds. */
const ARRIVED_MOST = 200;
const BATCH_BYTES = 64 * 1_048_576;
/** How late a weekly scan is before it has a share of each batch, and that share: so many files, and so many bytes past
 *  what the others hold. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const LATE = 4 * WEEK;
const LATE_FILES = scannerLimits.scanBatch / 4;
const LATE_BYTES = BATCH_BYTES / 4;

// ---- taking up what arrived ----

type Position = Parameters<typeof filesArrived>[1];

const arrivals = (state: SafetyState, limit: number) =>
  filesArrived(state.given.capturing, state.mark(ARRIVALS) as Position, limit);

// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
function takeUp(state: SafetyState, ctx: CallContext): boolean {
  let did = false;
  for (;;) {
    const { files, next } = arrivals(state, ARRIVED_MOST);
    if (files.length === 0 || next === null) return did;
    did = true;
    state.write(null, (tx) => {
      for (const one of files) takeOne(state, tx, ctx, one);
      setMark(tx, ARRIVALS, next);
    });
  }
}

function takeOne(state: SafetyState, tx: Transaction, ctx: CallContext, one: FileArrived): void {
  const { document, capture: file, bytes, name, mediaType, at, is, sound } = one;
  const [held] = runIn(tx, sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  const row: FileRow =
    held === undefined
      ? {
          no: null,
          document,
          file,
          own: is === "document",
          bytes,
          name,
          mediaType,
          fetched: one.fetched,
          arrived: at,
          alteredAt: null,
        }
      : fileOf(state, held);
  const now = state.now();
  changing(
    state,
    tx,
    ctx,
    row,
    () => {
      if (held === undefined)
        runIn(
          tx,
          sql`INSERT INTO ${FILE} (document, file, is_a, bytes, name, media_type, fetched, arrived, due, look_due) VALUES (${document}, ${file}, ${is}, ${bytes}, ${name}, ${mediaType}, ${one.fetched ? 1 : 0}, ${at}, ${sound ? now : null}, ${is === "document" ? now : null})`,
        );
      if (sound) givenSound(state, tx, { document, file });
      else givenAltered(tx, { document, file }, at);
    },
    held === undefined,
  );
}

/** Tells capture of the documents judged anew, so that what waited on them is made or withheld. */
function tellCapture(state: SafetyState): boolean {
  const told = state.rows(sql`SELECT document FROM ${TELL}`).map(({ document }) => String(document) as Id<string>);
  if (told.length === 0) return false;
  useJudged(state.given.capturing, told);
  state.write(null, (tx) => {
    for (const document of told) runIn(tx, sql`DELETE FROM ${TELL} WHERE document = ${document}`);
  });
  return true;
}

// ---- when the scan is due ----

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function scanDue(state: SafetyState): number | null {
  const isOwed =
    arrivals(state, 1).files.length > 0 ||
    state.row(sql`SELECT 1 AS told FROM ${TELL} LIMIT 1`) !== null ||
    owedCarries(state).length > 0;
  if (isOwed) return state.now();
  const dues = [
    state.row(
      sql`SELECT min(due) AS due FROM ${FILE} WHERE due IS NOT NULL AND (document, file) NOT IN (SELECT document, file FROM ${BYTES} WHERE altered_at IS NOT NULL)`,
    )?.due,
    readingDue(state),
    addressesDue(state),
    copiesDue(state, "made"),
  ].flatMap((due) => (due === null || due === undefined ? [] : [Number(due)]));
  return dues.length === 0 ? null : Math.min(...dues);
}

export async function scan(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
  let did = takeUp(state, ctx);
  did = carryOwed(state, ctx) || did;
  // First, since a file found to be its own again is scanned in the same run; and for no more than its share.
  did = (await readDue(state, ctx, until)) || did;
  while (state.now() < until) {
    const batch = claimBatch(state);
    if (batch === null) break;
    did = true;
    await state.within(scanName(batch.mark), ANSWER_MS, () => scanBatch(state, ctx, batch));
  }
  did = (await lookUpDue(state, ctx, until)) || did;
  did = (await doCopies(state, ctx, until, "made")) || did;
  did = carryOwed(state, ctx) || did;
  return tellCapture(state) || did;
}

// ---- one batch ----

const scanName = (mark: string): string => `scan ${mark}`;

/** Whether a scan of the file goes on here now, begun by the weekly work. */
export function isBeingScanned(state: SafetyState, { document, file }: FileRow): boolean {
  const claim = state.row(sql`SELECT claim FROM ${FILE} WHERE document = ${document} AND file = ${file}`)?.claim;
  return claim !== null && claim !== undefined && state.isGoing(scanName(String(claim)));
}

type Batch = { readonly mark: string; readonly files: readonly FileRow[] };

/** Claims the files next to be scanned: those never scanned first, then those that have waited longest, with room kept
 *  for the weekly scans that are far too late. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function claimBatch(state: SafetyState): Batch | null {
  const now = state.now();
  const late = state.rows(
    sql`SELECT * FROM ${FILE} WHERE owed <= ${now - LATE} AND due <= ${now} AND (document, file) NOT IN (SELECT document, file FROM ${BYTES} WHERE altered_at IS NOT NULL) ORDER BY owed, file_no LIMIT ${LATE_FILES}`,
  );
  const due = state.rows(
    sql`SELECT * FROM ${FILE} WHERE due <= ${now} AND (document, file) NOT IN (SELECT document, file FROM ${BYTES} WHERE altered_at IS NOT NULL) ORDER BY scanned, due, file_no LIMIT ${scannerLimits.scanBatch}`,
  );
  const share = withinBytes(state, late, LATE_BYTES);
  const isShared = new Set(share.map(({ no }) => no));
  const others = due.filter(({ file_no }) => !isShared.has(Number(file_no)));
  const first = withinBytes(state, others.slice(0, scannerLimits.scanBatch - share.length), BATCH_BYTES);
  const files = [...first, ...share];
  if (files.length === 0) return due.length === 0 ? null : claimBatch(state);
  const mark = state.drawn("claim");
  claimFiles(state, files, mark);
  return { mark, files };
}

/** The first of the files that hold no more bytes together than given, and one at least. */
function withinBytes(state: SafetyState, rows: readonly Row[], most: number): readonly FileRow[] {
  const files: FileRow[] = [];
  let bytes = 0;
  for (const held of rows) {
    const row = fileOf(state, held);
    // One whose batch still goes on here is not asked for twice: what comes of it is taken under its own mark.
    if (held.claim !== null && state.isGoing(scanName(String(held.claim)))) {
      claimFiles(state, [row], String(held.claim));
      continue;
    }
    if (files.length > 0 && bytes + row.bytes > most) break;
    files.push(row);
    bytes += row.bytes;
  }
  return files;
}

function claimFiles(state: SafetyState, files: readonly FileRow[], mark: string): void {
  state.write(null, (tx) => {
    for (const { no } of files)
      runIn(tx, sql`UPDATE ${FILE} SET due = ${state.now() + CLAIM_MS}, claim = ${mark} WHERE file_no = ${no}`);
  });
}

async function scanBatch(state: SafetyState, ctx: CallContext, { files, mark }: Batch): Promise<void> {
  // A file is looked at here before a scanner clears it, so that one that needs a password is never in use between.
  // One whose bytes the storage did not give is therefore not scanned either, and both are tried again.
  const ready: FileRow[] = [];
  for (const file of files)
    if (await lookAtStructure(state, ctx, file)) ready.push(file);
    else settle(state, ctx, file, mark, state.now(), "file_unreadable");
  if (ready.length === 0) return;
  const asked = ready.map((file) => lookBegun(state, file));
  const isTurn = ready.map((file) => takeToolsTurn(state, file, mark));
  const answer = await state.scanner.scan(ready.map((file) => targetOf(state, file)));
  for (const [at, file] of ready.entries()) {
    const said = answer.ok ? (answer.verdicts[at] ?? null) : silenceOf(answer);
    settle(state, ctx, file, mark, asked[at] ?? 0, said);
  }
  for (const [at, file] of ready.entries()) {
    if (isTurn[at]) await everyFileTools(state, ctx, file, asked[at] ?? 0);
    copyOfEveryFile(state, file);
  }
}

/** Looks at a file's structure once: its bytes do not change, but for one found altered and whole again since, whose
 *  other bytes may be what was looked at. Answers whether that is done. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
async function lookAtStructure(state: SafetyState, ctx: CallContext, file: FileRow): Promise<boolean> {
  const last = latestNote(state, file, STRUCTURE, STRUCTURE);
  if (last !== null && String(last.at) >= (soundAt(state, file) ?? "")) return true;
  const asked = state.now();
  const seen = await structureOf(sourceOf(state, file.file, file.bytes), file.mediaType);
  if (seen === "unavailable") return false;
  state.write(null, (tx) => note(state, tx, ctx, file, structureNoted(seen, asked)));
  return true;
}

type Silence = ReturnType<typeof silenceOf>;

/** Notes what the built-in scanner said of a file, and sets when it is next scanned. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
export function settle(
  state: SafetyState,
  ctx: CallContext,
  file: FileRow,
  mark: string,
  asked: number,
  answer: Verdict | Silence | null,
): void {
  const said =
    answer === null
      ? null
      : typeof answer === "string"
        ? notLooked("clamav", "scan", asked, answer)
        : noted(answer, "scan", asked);
  const hasRead = said !== null && said.result !== "not_scanned";
  state.write(null, (tx) => {
    if (said !== null) note(state, tx, ctx, file, said);
    const [row] = runIn(
      tx,
      sql`SELECT tries, claim, tools_due FROM ${FILE} WHERE document = ${file.document} AND file = ${file.file}`,
    );
    if (row === undefined || row.claim !== mark) return;
    const { due, owed, tries } = nextScan(state, said, asked, row);
    // One first looked at with no answer is owed its next scan from the day that falls due, however often it is tried.
    const isScanned = hasRead || said?.why === "too_large";
    runIn(
      tx,
      sql`UPDATE ${FILE} SET scanned = max(scanned, ${isScanned ? 1 : 0}), due = ${due}, owed = coalesce(${owed}, owed, ${isScanned ? due : null}), tries = ${tries}, claim = NULL WHERE document = ${file.document} AND file = ${file.file}`,
    );
  });
}

/** When a file is next scanned, and when its next weekly scan falls due: `null` where this scan was none. */
function nextScan(
  state: SafetyState,
  said: Noted | null,
  asked: number,
  row: Row,
): { readonly due: number; readonly owed: number | null; readonly tries: number } {
  // The run had no room for it: it goes with the next.
  if (said === null) return { due: state.now(), owed: null, tries: 0 };
  // It is scanned once it is found whole again, whenever this says (`foundWhole`).
  if (said.why === "file_altered") return { due: asked + DAY, owed: null, tries: 0 };
  // A team that has no scanner gets one with a new release, whose first firing asks again.
  if (said.why === "scanner_absent") return { due: state.now() + HOUR, owed: null, tries: 0 };
  if (said.result === "unknown" || (said.result === "not_scanned" && said.why !== "too_large")) {
    const tries = Number(row.tries) + 1;
    return { due: state.now() + retryAfter(tries - 1), owed: null, tries };
  }
  // The tools of every file keep their own week, which a scan tried again or made for an opening does not begin anew.
  const isTheirs = toolRows(state).some((tool) => tool.everyFile && tool.state === "on");
  const theirs = isTheirs ? Math.max(state.now(), Number(row.tools_due)) : asked + WEEK;
  return { due: Math.min(asked + WEEK, theirs), owed: asked + WEEK, tries: 0 };
}

// ---- the tools that work on every file ----

/** Whether the tools that work on every file are to be given a file with this scan, being once each week however often
 *  the scan is tried. The turn is claimed, and is over once they were given it. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:amzw46 — A claim carries its time and expires by itself
const takeToolsTurn = (state: SafetyState, { document, file }: FileRow, mark: string): boolean =>
  state.write(
    null,
    (tx) =>
      runIn(
        tx,
        sql`UPDATE ${FILE} SET tools_due = ${state.now() + CLAIM_MS} WHERE document = ${document} AND file = ${file} AND claim = ${mark} AND tools_due <= ${state.now()} RETURNING file_no`,
      ).length > 0,
  );

/** Has each scanner and sandbox set to work on every file work on one, but for an outside company's where the document
 *  is limited to projects: nobody asked, and only its receiver may. */
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
async function everyFileTools(state: SafetyState, ctx: CallContext, file: FileRow, asked: number): Promise<void> {
  for (const tool of ofEveryFile(state, "scan", file)) {
    const came = await scanBy(state, ctx, tool.tool, file, false);
    if (!came.sent) continue;
    state.write(null, (tx) => {
      for (const one of came.notes) note(state, tx, ctx, file, one);
    });
  }
  for (const tool of ofEveryFile(state, "sandbox", file)) {
    const isWithIt = state.row(
      sql`SELECT 1 AS sent FROM ${SUBMITTED} WHERE tool = ${tool.tool} AND document = ${file.document} AND file = ${file.file} LIMIT 1`,
    );
    if (isWithIt !== null) continue;
    const said = await submit(state, ctx, tool.tool, file, false, null);
    if (said?.sent) state.write(null, (tx) => note(state, tx, ctx, file, said.note));
  }
  // The next scan stood at the end of their claim, so that one cut short is made again.
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${FILE} SET due = iif(due = tools_due, ${asked + WEEK}, due), tools_due = ${asked + WEEK} WHERE document = ${file.document} AND file = ${file.file}`,
    ),
  );
}

const ofEveryFile = (state: SafetyState, kind: ToolKind, { document }: FileRow): readonly ToolRow[] =>
  toolsOn(state, kind).filter(
    ({ everyFile, handling }) => everyFile && !(isOutsideCompany(handling) && limitedTo(state, document) !== null),
  );

/** Asks for the copy that a rebuilder set to work on every file makes of each, once the file has a verdict. */
function copyOfEveryFile(state: SafetyState, file: FileRow): void {
  const now = rowOf(state, file.document, file.file);
  if (now === null) return;
  const rebuilds = ofEveryFile(state, "rebuild", file).map(({ tool }) => tool as string);
  if (rebuilds.length === 0 || isUnchecked(judged(state, now).why)) return;
  const hasCopy = state.row(
    sql`SELECT 1 AS held FROM ${COPY} WHERE document = ${file.document} AND file = ${file.file}`,
  );
  if (hasCopy === null) state.write(null, (tx) => beginCopy(state, tx, file, rebuilds));
}

// ---- web addresses ----

async function lookUpDue(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const due = addressesDue(state);
    if (due === null || due > state.now()) break;
    const row = state.row(
      sql`SELECT * FROM ${FILE} WHERE look_due <= ${state.now()} ORDER BY look_due, file_no LIMIT 1`,
    );
    if (row === null) break;
    did = true;
    const file = fileOf(state, row);
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${FILE} SET look_due = ${state.now() + CLAIM_MS} WHERE file_no = ${file.no}`),
    );
    await state.within(`addresses ${file.no}`, ANSWER_MS, () => lookUp(state, ctx, file));
  }
  return did;
}
