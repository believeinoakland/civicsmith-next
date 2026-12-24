// What is made of a document once it is in use: when each thing of it is due, the making of it a document at a time,
// and its digests, by which one repeats another. How a page looked and where it links is made in `companion.ts`.
import { decodeText } from "@civicsmith/found-formats-container";
import { pageBounds } from "@civicsmith/found-html-capture";
import { digests, type StackHandler, stackRegistry } from "@civicsmith/found-recognisers";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { makePage } from "./companion.ts";
import { letGo, RUN_CLAIM, readBytes, wait, waited } from "./keep.ts";
import { tellLinking, writeEdges, writeVerdicts } from "./links.ts";
import { insert, remove, rowOf, runIn, update } from "./rows.ts";
import { arrivalRows, docRow, documentStanding, inUse, limitsOf, partInUse, seenDoc } from "./sight.ts";
import { claim, keep, page, type Run, release, type Standing, State } from "./state.ts";
import {
  COMPANION,
  DIGEST,
  type DigestRow,
  DOCUMENT,
  type DocRow,
  IN_FOLDER,
  LINK,
  PAGE_OVER,
  PLAN,
  SWEEP,
  type SweepRow,
  type SweepWhat,
} from "./tables.ts";
import { accept, digestOf, refuse } from "./values.ts";

export { companionOf } from "./companion.ts";

// ---- what is due ----

/** What each word a caller may mark asks to be made. What a document is to the pages that link to it goes with its own
 *  edges: whoever marks these has changed who may see it, or whether it may be used. */
const MEANS: Readonly<Record<SweepWhat, readonly SweepWhat[]>> = {
  digests: ["digests"],
  links: ["links"],
  companion: ["links"],
  edges: ["edges", "linked"],
  verdicts: ["verdicts"],
  linked: ["linked"],
  folder: ["folder"],
};
const OF_A_PAGE: ReadonlySet<SweepWhat> = new Set(["links", "edges", "verdicts"]);

/** Marks what is made of a document due: what isn't made yet, and what turns on other documents, unless `what` says
 *  which. One marked already keeps its place, and one that waited for the document's use waits no more. */
export function markDue(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  what: readonly SweepWhat[] | null = null,
): void {
  const row = docRow(state, document);
  // Nothing is made of a source that was cited and not captured.
  if (row === null || row.capture === null) return;
  const asked = new Set((what ?? unmade(state, row)).flatMap((one) => MEANS[one]));
  for (const one of asked) if (row.page || !OF_A_PAGE.has(one)) mark(tx, state, document, one);
}
const holds = (state: State, statement: ReturnType<typeof sql>): boolean => state.rows(statement).length > 0;
function unmade(state: State, { document }: DocRow): readonly SweepWhat[] {
  const digested = holds(state, sql`SELECT 1 AS held FROM ${DIGEST} WHERE document = ${document}`);
  const shown =
    holds(state, sql`SELECT 1 AS held FROM ${COMPANION} WHERE document = ${document}`) ||
    holds(state, sql`SELECT 1 AS held FROM ${PAGE_OVER} WHERE document = ${document}`);
  const placed = holds(state, sql`SELECT 1 AS held FROM ${IN_FOLDER} WHERE document = ${document}`);
  return [
    ...(digested ? [] : (["digests"] as const)),
    // The making of a page's links marks the rest of what rests on them.
    ...(shown ? (["edges", "verdicts"] as const) : (["links", "linked"] as const)),
    ...(placed ? [] : (["folder"] as const)),
  ];
}
/** A page that can't be read stays given up, and all else is tried anew. */
function mark(tx: Transaction, state: State, document: C.InformationId, what: SweepWhat): void {
  const now = state.instant();
  runIn(
    tx,
    sql`INSERT INTO ${SWEEP} (document, what, since, due, tries, over) VALUES (${document}, ${what}, ${now}, ${now}, 0, 0)
        ON CONFLICT (document, what) DO UPDATE SET due = COALESCE(due, excluded.due), tries = 0, over = 0
        WHERE over = 0 OR what <> 'links'`,
  );
}

const STEP = "made";
/** The stacks as they are recognized now. A page's digests are made anew when they change, since what one recognizer set
 *  aside is not to be compared with what another did. */
// canon:yf46t8 — Two captures are compared by evidentiary digest only when both normalize under the same handler, key and version, with certainty
const STACKS = stackRegistry();
const methodOf = ({ key, version }: Pick<StackHandler, "key" | "version">): string => `${key}@${version}`;
const METHODS = STACKS.all().map(methodOf).join(" ");
const METHODS_KEPT = "digests made by";
const otherMethods = (state: State): boolean => {
  const kept = state.kept(METHODS_KEPT);
  return kept !== null && kept !== METHODS;
};
/** Whether a page was made while its parts were still coming, and they now have, or can't any more. */
const settledSince = (state: State): readonly C.InformationId[] =>
  state
    .rows(
      sql`SELECT c.document AS document FROM ${COMPANION} AS c WHERE c.open = 1
          AND NOT EXISTS (SELECT 1 FROM ${PLAN} AS p WHERE p.document = c.document AND p.open = 1) LIMIT 100`,
    )
    .map((row) => row.document as C.InformationId);

/** When something of a document in use is next to be made. One held out of use wants nothing until `useJudged`. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function nextDue(state: State, now: Instant): Instant | null {
  const [row] = state.rows(sql`SELECT MIN(due) AS due FROM ${SWEEP} WHERE due IS NOT NULL AND what <> 'folder'`);
  const noticed = otherMethods(state) || settledSince(state).length > 0;
  return waited(state, STEP, noticed ? now : ((row?.due ?? null) as Instant | null));
}

/** The most made in one run, whatever the clock says: of all, and of what reads a page's bytes. */
const MOST = 60;
const MOST_PAGES = 6;

/** Makes what is due, one thing of one document at a time: digests, links and companion, edges, verdicts. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export async function workDue(state: State, ctx: CallContext, until: number): Promise<boolean> {
  const held = claim(state, "documents-made", RUN_CLAIM);
  if (held === null) {
    wait(state, STEP);
    return false;
  }
  let ended = false;
  try {
    notice(state);
    let pages = 0;
    for (let done = 0; done < MOST && pages < MOST_PAGES && state.now() < until; done += 1) {
      const [found] = state.rows(
        sql`SELECT * FROM ${SWEEP} WHERE due <= ${state.instant()} AND what <> 'folder' ORDER BY due, document, what LIMIT 1`,
      );
      if (found === undefined) break;
      const row = rowOf(SWEEP, found);
      if (row.what === "digests" || row.what === "links") pages += 1;
      if (!(await make(state, ctx, row))) {
        wait(state, STEP);
        break;
      }
      ended = true;
    }
  } finally {
    release(state, held);
  }
  return ended;
}
/** Marks what no act marked: a page whose parts have ended, and every page's digests where the recognizers changed. */
function notice(state: State): void {
  const settled = settledSince(state);
  if (settled.length === 0 && !otherMethods(state)) return;
  state.transact(null, (tx) => {
    for (const document of settled) {
      update(tx, COMPANION, { document }, { open: false });
      markDue(tx, state, document, ["links"]);
    }
    if (otherMethods(state)) {
      const now = state.instant();
      runIn(
        tx,
        sql`INSERT INTO ${SWEEP} (document, what, since, due, tries, over)
            SELECT document, 'digests', ${now}, ${now}, 0, 0 FROM ${DOCUMENT} WHERE page = 1
            ON CONFLICT (document, what) DO UPDATE SET tries = 0, over = 0`,
      );
      keep(tx, METHODS_KEPT, METHODS);
    }
    return accept(true);
  });
}

/** Makes one thing that is due; `false` where the files can't be reached, which says nothing of the document. */
async function make(state: State, ctx: CallContext, { document, what }: SweepRow): Promise<boolean> {
  const row = docRow(state, document);
  if (row === null || inUse(state, ctx, document) !== null) {
    state.transact(ctx, (tx) => accept(park(tx, state, ctx, document)));
    return true;
  }
  if (what === "digests") return makeDigests(state, ctx, row);
  if (what === "links") return makePage(state, ctx, row);
  const work = {
    edges: writeEdges,
    verdicts: writeVerdicts,
    linked: (tx: Transaction) => tellLinking(tx, state, addressesOf(state, document)),
  }[what as "edges" | "verdicts" | "linked"];
  const making = begin(state, document, what);
  if (making !== null) finish(state, ctx, document, making, (tx) => work(tx, state, ctx, row));
  return true;
}
/** Puts all of a document that is out of use out of the alarm's way, or away if the document is gone. */
function park(tx: Transaction, state: State, ctx: CallContext, document: C.InformationId): void {
  if (docRow(state, document) === null) remove(tx, SWEEP, { document });
  else if (inUse(state, ctx, document) !== null) update(tx, SWEEP, { document }, { due: null });
}
const addressesOf = (state: State, document: C.InformationId): readonly string[] => [
  ...new Set(arrivalRows(state, document).flatMap((one) => (one.cut ? [] : (one.address_norm ?? [])))),
];

// ---- one making ----

/** How often a making is begun and never ended before it is given up: what stops the worker each time would else stop
 *  all the rest with it. */
const TRIES = 3;
export type Making = { readonly what: SweepWhat; readonly tries: number; readonly at: Instant };
/** Counts a try before the work; `null`, and the row out of the way, once three never ended. */
export function begin(state: State, document: C.InformationId, what: SweepWhat): Making | null {
  const begun = state.transact(null, (tx) => {
    const [found] = state.rows(sql`SELECT * FROM ${SWEEP} WHERE document = ${document} AND what = ${what}`);
    if (found === undefined) return accept(null);
    const row = rowOf(SWEEP, found);
    if (row.tries >= TRIES) {
      update(tx, SWEEP, { document, what }, { due: null, over: true });
      return accept(null);
    }
    const tries = row.tries + 1;
    const at = row.pinned ?? state.instant();
    update(tx, SWEEP, { document, what }, { tries, pinned: at });
    return accept({ what, tries, at });
  });
  return begun.ok ? begun.value : null;
}
/** Takes back a try that the files' being out of reach ended. */
export const takeBack = (state: State, document: C.InformationId, { what, tries }: Making): void =>
  void state.transact(null, (tx) => accept(update(tx, SWEEP, { document, what, tries }, { tries: tries - 1 })));
/** Writes what was made, and last that it is no longer due. What was marked anew while it was being made is made again
 *  instead, and what fell out of use meanwhile is not written. Answers whether it was written. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function finish(
  state: State,
  ctx: CallContext,
  document: C.InformationId,
  { what, tries }: Making,
  write: (tx: Transaction) => void,
): boolean {
  const done = state.transact(ctx, (tx) => {
    const [mine] = state.rows(
      sql`SELECT 1 AS held FROM ${SWEEP} WHERE document = ${document} AND what = ${what} AND tries = ${tries}`,
    );
    if (mine === undefined) return accept(false);
    if (docRow(state, document) === null || inUse(state, ctx, document) !== null) {
      park(tx, state, ctx, document);
      return accept(false);
    }
    write(tx);
    remove(tx, SWEEP, { document, what });
    return accept(true);
  });
  return done.ok && done.value;
}

/** What a page's markup is decoded by, and its stack recognized from: what its first fetch said of it. */
export function servedAs(state: State, { document, media_type }: DocRow) {
  const arrivals = arrivalRows(state, document);
  const transport = arrivals.find((one) => one.transport !== null)?.transport ?? null;
  const headers = Object.fromEntries((transport?.headers ?? []).map(({ name, value }) => [name, value]));
  const contentType = media_type ?? headers["content-type"] ?? null;
  const charset = /;\s*charset\s*=\s*"?([^\s";]+)/i.exec(contentType ?? "")?.[1] ?? null;
  const addressed = arrivals.find((one) => one.address !== null && !one.cut) ?? null;
  return { headers, contentType, charset, locator: addressed?.address ?? null, addressed };
}

// ---- digests ----

const BYTES = "bytes";
type Made = Omit<DigestRow, "document">;
/** Makes a document's digests. Those beyond the identity are only of a page whose stack is recognized with certainty,
 *  and that isn't a bare shell, whose text says nothing of which page it is. */
// canon:k9m1nc — Digests beyond identity are computed only when the stack was identified with certainty
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:16rx33 — A boundary that does not match normalizes nothing and records that it missed
async function makeDigests(state: State, ctx: CallContext, row: DocRow): Promise<boolean> {
  const { document, bytes } = row;
  const capture = digestOf(row.capture ?? "");
  const alone: Made = {
    identity: capture,
    rendition: capture,
    evidentiary: capture,
    normalized: [],
    method: BYTES,
    missed: false,
  };
  const write = (made: Made) => (tx: Transaction) => {
    insert(tx, DIGEST, { document, ...made }, "replace");
    if (state.kept(METHODS_KEPT) === null) keep(tx, METHODS_KEPT, METHODS);
  };
  const making = begin(state, document, "digests");
  if (making === null) {
    // It was tried and never ended, so nothing beyond the bytes can be said of it.
    state.transact(ctx, (tx) => {
      if (docRow(state, document) !== null) write(alone)(tx);
      return accept(remove(tx, SWEEP, { document, what: "digests" }));
    });
    return true;
  }
  let made = alone;
  if (row.page && bytes !== null && bytes <= pageBounds.bytes.bound) {
    const read = await readBytes(state, capture, 0, bytes);
    if (!read.ok && read.code === "files_unavailable") {
      takeBack(state, document, making);
      return false;
    }
    if (read.ok) made = digested(state, row, read.value) ?? alone;
  }
  finish(state, ctx, document, making, write(made));
  return true;
}
// canon:bwrgtd — Comparison normalizes known-volatile regions on a copy, never the raw bytes
// canon:fhj2ah — What was normalized is recorded by family, count and volume
// canon:k3bxyg — Three digests are kept: identity, rendition and evidentiary
function digested(state: State, row: DocRow, bytes: Uint8Array): Made | null {
  const { headers, contentType, charset, locator } = servedAs(state, row);
  const decoded = decodeText(bytes, { declared: charset, kind: "html" });
  if (!decoded.ok) return null;
  const seen = { headers, contentType, charset, locator, text: decoded.text };
  const { handler, confidence, shell } = STACKS.identify(seen);
  if (confidence !== "certain" || shell === true) return null;
  const found = digests(bytes, handler, seen);
  if (!found.textual) return null;
  return {
    identity: digestOf(found.identity),
    rendition: digestOf(found.rendition),
    evidentiary: digestOf(found.evidentiary),
    normalized: found.applied.map(({ rule, count, bytes: volume }) => ({ family: rule, count, bytes: volume })),
    method: methodOf(handler),
    missed: found.boundaryMissed === true,
  };
}
const digestRow = (state: State, document: C.InformationId): DigestRow | null => {
  const [row] = state.rows(sql`SELECT * FROM ${DIGEST} WHERE document = ${document}`);
  return row === undefined ? null : rowOf(DIGEST, row);
};
export const digestsOf: typeof C.digestsOf = (capturing, ctx, asked) => {
  const state = State.of(capturing);
  const row = seenDoc(state, ctx, asked);
  if (row === null) return refuse("document_unknown");
  if (inUse(state, ctx, row.document) !== null) return refuse("document_not_in_use");
  const made = digestRow(state, row.document);
  if (made === null) return refuse("not_derived_yet");
  const { identity, rendition, evidentiary, normalized, method } = made;
  return accept({ identity, rendition, evidentiary, normalized, method });
};

// ---- repeats ----

/** The documents whose bytes, or whose rendition under one method, are this one's: those before it from the first on,
 *  or those after it from the last back, past the one numbered `from`. */
function alike(state: State, row: DocRow, which: "before" | "after", from: number | null, most: number) {
  const made = digestRow(state, row.document);
  const [method, rendition] = made === null || made.method === BYTES ? ["", ""] : [made.method, made.rendition];
  const rows =
    which === "before"
      ? sql`SELECT * FROM ${DOCUMENT} WHERE document IN (
              SELECT document FROM ${DOCUMENT} WHERE capture = ${row.capture}
              UNION SELECT document FROM ${DIGEST} WHERE method = ${method} AND rendition = ${rendition})
            AND n < ${row.n} AND n > ${from ?? 0} ORDER BY n LIMIT ${most}`
      : sql`SELECT * FROM ${DOCUMENT} WHERE document IN (
              SELECT document FROM ${DOCUMENT} WHERE capture = ${row.capture}
              UNION SELECT document FROM ${DIGEST} WHERE method = ${method} AND rendition = ${rendition})
            AND n > ${row.n} AND n < ${from ?? Number.MAX_SAFE_INTEGER} ORDER BY n DESC LIMIT ${most}`;
  return state.rows(rows).map((one) => rowOf(DOCUMENT, one));
}
/** Whether whoever may see one document may see the other: it is open, or limited to at least each project the one is. */
// canon:m3nb22 — A count is a disclosure
export function seenByReadersOf(state: State, other: C.InformationId, one: C.InformationId): boolean {
  const theirs = limitsOf(state, other);
  return theirs === null || (limitsOf(state, one)?.every((project) => theirs.includes(project)) ?? false);
}
const usable = (state: State, ctx: CallContext | null, { document, capture }: DocRow): boolean =>
  (ctx === null ? partInUse(state, document, capture) : inUse(state, ctx, document)) === null;
/** Whether the later of two alike repeats the earlier, as both stand now. That bytes are the same is known of any; that
 *  two pages say the same was read in them, and is told only while both may be. A caller from whom a project is kept
 *  may see the later and not the earlier. */
function repeats(state: State, ctx: CallContext | null, later: DocRow, earlier: DocRow): boolean {
  if (!seenByReadersOf(state, earlier.document, later.document)) return false;
  if (ctx !== null && seenDoc(state, ctx, earlier.document) === null) return false;
  return earlier.capture === later.capture || (usable(state, ctx, earlier) && usable(state, ctx, later));
}
const BATCH = 20;
// canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
function firstAlike(state: State, ctx: CallContext | null, document: C.InformationId): C.InformationId | null {
  const row = docRow(state, document);
  if (row === null || row.capture === null) return null;
  for (let from: number | null = null; ; ) {
    const rows = alike(state, row, "before", from, BATCH);
    const found = rows.find((one) => repeats(state, ctx, row, one));
    if (found !== undefined) return found.document;
    if (rows.length < BATCH) return null;
    from = rows.at(-1)?.n ?? null;
  }
}
/** The earlier document that one repeats, that the call may see, judged as both stand now; `null` for none. */
export const repeatedOf = (state: State, ctx: CallContext, document: C.InformationId): C.InformationId | null =>
  firstAlike(state, ctx, document);
/** The same with no sight applied, for what is counted or fed without a call: the earlier document it repeats. */
export const repeatedWhole = (state: State, document: C.InformationId): C.InformationId | null =>
  firstAlike(state, null, document);
/** A later document, where the call may see it and it repeats this one and none before it. */
const repeatOf =
  (state: State, ctx: CallContext, document: C.InformationId) =>
  (later: DocRow): C.InformationId | null =>
    seenDoc(state, ctx, later.document) !== null && repeatedOf(state, ctx, later.document) === document
      ? later.document
      : null;
/** The later documents that repeat one, those the call may see, the newest first. */
export function repeating(state: State, ctx: CallContext, document: C.InformationId): readonly C.InformationId[] {
  const row = docRow(state, document);
  if (row === null || row.capture === null) return [];
  return alike(state, row, "after", null, Number.MAX_SAFE_INTEGER).flatMap(
    (later) => repeatOf(state, ctx, document)(later) ?? [],
  );
}
export const repeatsOfStanding: Standing<typeof C.repeatsOf> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "sight").map(() => ({ code: "document_unknown" }));
export const repeatsOfRun: Run<typeof C.repeatsOf> = async (state, ctx, { document, after, limit }) => {
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  const read = (from: number | null, most: number) =>
    row.capture === null ? [] : alike(state, row, "after", from, most);
  const see = repeatOf(state, ctx, row.document);
  return page(state, `repeats ${row.document}`, after, limit, read, see, (one) => one.n);
};

// ---- what goes with a document ----

/** Takes away what was made of a page's bytes, its file with it. */
export function dropPage(tx: Transaction, state: State, document: C.InformationId): void {
  const files = state.rows(sql`SELECT digest FROM ${COMPANION} WHERE document = ${document}`);
  for (const table of [LINK, COMPANION, PLAN]) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
  letGo(
    tx,
    state,
    files.map((row) => digestOf(String(row.digest))),
    "derived",
  );
}
/** Removes what was made of a document that is being removed, letting its files go, and marks what rested on it due.
 *  Its arrivals still stand: by them the pages that link to it are found. */
export function clearDerived(tx: Transaction, state: State, document: C.InformationId): void {
  tellLinking(tx, state, addressesOf(state, document));
  dropPage(tx, state, document);
  remove(tx, DIGEST, { document });
  remove(tx, SWEEP, { document });
}
