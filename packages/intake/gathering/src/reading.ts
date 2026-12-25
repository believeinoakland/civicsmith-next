// Reading the pages that were filed unread, and, in a copy put back, every page anew for its plan. What each goes
// through is the table in the head of `state.ts`.
import { documentsDue, markDue } from "@civicsmith/intake-capture";
import { type FileKept, keptFiles } from "@civicsmith/intake-captured-files";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { TIMES } from "./attempt.ts";
import type { Work } from "./consumers.ts";
import { pageCame } from "./filed.ts";
import { BROWSER_WAITS } from "./nothing.ts";
import { AGAIN, comingOf, isNamedCut, keepPlan, type PageRead, readPage, settleToCome, writeRead } from "./pages.ts";
import { begin, ended, holdOff, keep, orNull, type Rows, rowsIn, runIn, type State } from "./state.ts";
import { BEGUN, KEPT, PAGE, PLAN } from "./tables.ts";
import { accept, refuse } from "./values.ts";
import { CLAIM, FIRING } from "./working.ts";

/** In a copy put back, how far `documentsDue` was read for pages to read anew: until none is left, a page is read only
 *  once it is heard there that its document is in use, since its bytes may not be there before. */
const COPIED = "plans_from";
/** Has every page read anew, as a copy is put back. */
export const readAnew = (tx: Transaction): void => {
  runIn(tx, sql`DELETE FROM ${PLAN}`);
  keep(tx, COPIED, "");
};

/** The pages to be read, each with until when it waits, or is another call's: those unread, and those `heard` marked. */
const unread = (rows: Rows): readonly Row[] =>
  rows(
    sql`SELECT p.*, b.until AS until FROM ${PAGE} p LEFT JOIN ${BEGUN} b ON b.document = p.document AND b.work = 'read'
        WHERE p.state = 'unread' AND (b.work IS NOT NULL OR NOT EXISTS (SELECT 1 FROM ${KEPT} WHERE name = ${COPIED}))
      UNION ALL SELECT p.*, b.until AS until FROM ${BEGUN} b JOIN ${PAGE} p ON p.document = b.document WHERE b.work = 'read' AND p.state = 'read'
      ORDER BY until, document`,
  );
const at = ({ until }: Row): number => (until === null ? 0 : Date.parse(String(until)));

// canon:kkz2bh — The path of a document
export const unreadPages: Work = {
  wake: (state) => {
    if (heardOf(state, 1).length > 0) return state.now();
    const [first] = unread(state.rows);
    return first === undefined ? null : Math.max(at(first), 0) || state.now();
  },
  run: async (state, ctx) => {
    const heard = hear(state, ctx);
    const stop = state.now() + FIRING;
    let isAny = heard;
    for (const page of unread(state.rows)) {
      if (at(page) > state.now() || state.now() > stop) break;
      isAny = true;
      await readOne(state, ctx, page);
    }
    return isAny;
  },
};

const position = (state: State): string | null => state.kept(COPIED);
function heardOf(state: State, limit: number) {
  const from = position(state);
  if (from === null) return [];
  const after = (from === "" ? null : Number(from)) as Parameters<typeof documentsDue>[1];
  return documentsDue(state.given.captureHold, after, limit).due;
}
/** Marks the pages to be read whose documents are in use now. One that isn't is heard of again as that is judged. */
function hear(state: State, ctx: CallContext): boolean {
  let isAny = false;
  for (;;) {
    const due = heardOf(state, 200);
    const last = due.at(-1);
    if (last === undefined) return isAny;
    isAny = true;
    state.transact(ctx, (tx) => {
      const lacks = (document: string): boolean =>
        runIn(
          tx,
          sql`SELECT 1 FROM ${PAGE} p WHERE document = ${document} AND (state = 'unread'
            OR (state = 'read' AND NOT EXISTS (SELECT 1 FROM ${PLAN} l WHERE l.document = p.document)))`,
        ).length > 0;
      for (const { document } of due)
        if (lacks(document) && isInUse(state, ctx, document)) holdOff(tx, document, "read", state.instant());
      keep(tx, COPIED, last.position);
      rest(tx);
      return accept(true);
    });
  }
}
const isInUse = (state: State, ctx: CallContext, document: string): boolean => {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.inUse;
};

/** Reads one page. A reading that is cut off three times is not begun a fourth. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function readOne(state: State, ctx: CallContext, page: Row): Promise<void> {
  const document = String(page.document);
  const until = state.from(CLAIM.long);
  const claimed = state.transact(ctx, (tx) => {
    const [now] = unread(rowsIn(tx)).filter((one) => one.document === document);
    if (now === undefined || at(now) > state.now()) return refuse("claimed");
    const times = begin(tx, document, "read");
    runIn(tx, sql`UPDATE ${BEGUN} SET until = ${until} WHERE document = ${document} AND work = 'read'`);
    return accept(times);
  });
  if (!claimed.ok) return;
  const capture = String(page.capture) as Sha256Hex;
  const file: Pick<FileKept, "capture" | "bytes"> = {
    capture,
    bytes: keptFiles(state.given.fileHold).known(capture)?.bytes ?? 0,
  };
  const found: PageRead | null =
    claimed.value > TIMES
      ? { page: "unreadable", why: "page_unreadable", named: null }
      : await readPage(state, file, orNull(page.base), orNull(page.charset));
  state.transact(ctx, (tx) => {
    if (!isMine(tx, document, until)) return refuse("gone");
    if (found === null) holdOff(tx, document, "read", state.from(BROWSER_WAITS));
    else {
      write(state, tx, page, found);
      markDue(state.given.captureHold, tx, document as Id<string>);
      pageCame(state, tx, document);
      rest(tx);
    }
    return accept(true);
  });
}
const isMine = (tx: Transaction, document: string, until: Instant): boolean =>
  runIn(tx, sql`SELECT 1 FROM ${BEGUN} WHERE document = ${document} AND work = 'read' AND until = ${until}`).length > 0;

function write(state: State, tx: Transaction, page: Row, found: PageRead): void {
  const document = String(page.document);
  if (page.state === "unread") return writeRead(state, tx, document, found, null);
  // It has its parts, each as it was settled: only what to ask for next is made again.
  ended(tx, document, "read");
  if (found.page === "unreadable") settleToCome(tx, document, () => "capture_stopped");
  const isToCome = found.page === "read" && comingOf(rowsIn(tx), document) > 0;
  keepPlan(tx, document, !isToCome ? "" : isNamedCut(rowsIn(tx), document) ? AGAIN : found.plan);
}
/** Ends the reading anew of a copy's pages with the last of them. */
function rest(tx: Transaction): void {
  runIn(
    tx,
    sql`DELETE FROM ${KEPT} WHERE name = ${COPIED} AND NOT EXISTS (SELECT 1 FROM ${PAGE} p WHERE p.state = 'unread'
      OR (p.state = 'read' AND NOT EXISTS (SELECT 1 FROM ${PLAN} l WHERE l.document = p.document)))`,
  );
}
