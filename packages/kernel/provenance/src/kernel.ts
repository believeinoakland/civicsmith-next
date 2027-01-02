// Provenance's handle: its store handle, its hold on the record and the clock, made once at startup; and the reads
// every item shares, each applying the caller's sight to the project a row names.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf, type Sight } from "@civicsmith/kernel-ops";
import {
  bundleHistory,
  positionRead,
  positionShown,
  type RecordHold,
  readBundle,
  wholeRestriction,
} from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { ActReader, DirectingActKind, Provenance, TaskJudge } from "../contract.ts";

/** What a provenance handle holds; the act readers and the judge of tasks are added once each, at startup. */
export class Kernel {
  readonly store: PackageStore;
  readonly hold: RecordHold;
  readonly clock: Clock;
  readonly actReaders = new Map<DirectingActKind, ActReader>();
  taskJudge: TaskJudge | null = null;

  constructor(store: PackageStore, hold: RecordHold, clock: Clock) {
    this.store = store;
    this.hold = hold;
    this.clock = clock;
  }

  static of(provenance: Provenance): Kernel {
    if (!(provenance instanceof Kernel)) throw new TypeError("provenance: not a handle startProvenance made");
    return provenance;
  }

  /** The present, written to the millisecond, as every row is stamped. */
  now(): Instant {
    return instantAt(this.clock.now(), "millisecond");
  }
}

/** Reads through provenance's own handle; a refusal is a defect in a statement of this package's own. */
export function rows(kernel: Kernel, statement: Statement): readonly Row[] {
  const outcome = read(kernel.store, statement);
  if (!outcome.ok) throw new Error(`provenance: a read of its own tables was refused (${outcome.code})`);
  return outcome.value;
}

/** Runs a statement in a joined transaction; a refusal is a defect in a statement of this package's own. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  const outcome = run(tx, statement);
  if (!outcome.ok) throw new Error(`provenance: a statement on its own tables was refused (${outcome.code})`);
  return outcome.value;
}

/** Takes the next number of a counter, which is given to nothing else. Where the counter has given none, it goes on past
 *  the greatest number `held` finds, as `last`: a copy put back from one that did not carry the counter holds rows that
 *  were numbered by it. */
export function numbered(tx: Transaction, counter: TableDeclaration, held: Statement | null): number {
  const [given] = runIn(tx, sql`UPDATE ${counter} SET last = last + 1 WHERE only = 1 RETURNING last`);
  if (given !== undefined) return Number(given.last);
  const first = Number((held === null ? undefined : runIn(tx, held)[0])?.last ?? 0) + 1;
  runIn(tx, sql`INSERT INTO ${counter} (only, last) VALUES (1, ${first})`);
  return first;
}

/** Whether a caller of that sight may see a row about a document recorded under the project (`null` for team-wide
 *  material). A project seen only as a skeleton is out of sight: provenance holds no skeleton material. A team-wide
 *  row may yet be restricted to projects, which `Seen` applies. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function visible(sight: Sight, project: string | null): boolean {
  if (project === null || sight.projects === "all") return true;
  return sight.projects.includes(project as Id<string>);
}

/** The two values a statement binds to apply sight: whether every project is seen, and the projects seen, as JSON. */
export function sightValues(sight: Sight): { readonly all: number; readonly seen: string } {
  return sight.projects === "all"
    ? { all: 1, seen: "[]" }
    : { all: 0, seen: JSON.stringify(sight.projects.map((project) => String(project))) };
}

/** What a write records of the document's sight: the project it is recorded under, and, for a team-wide document
 *  restricted to projects, those projects as JSON (as many of them as the writer sees), else `null`. */
export type DocumentSight = { readonly project: Id<string> | null; readonly restrictedTo: string | null };

/** Reads the document the call names as the context sees it: its sight as a write records it, or `null` when it is
 *  not held where provenance's hold reaches or the caller may not see it. */
export function documentProject(kernel: Kernel, ctx: CallContext, document: Id<string>): DocumentSight | null {
  const view = readBundle(kernel.hold, ctx, document);
  if (!view.ok) return null;
  const { project, restrictedTo } = view.value;
  return { project, restrictedTo: restrictedTo === null ? null : JSON.stringify(restrictedTo.map(String)) };
}

/** The projects whose members alone may see a document of that sight, in order, or `null` when the whole team may. */
export function limitedTo({ project, restrictedTo }: DocumentSight): readonly string[] | null {
  if (project !== null) return [project];
  return restrictedTo === null ? null : [...(JSON.parse(restrictedTo) as string[])].sort();
}

// The projects a row's restriction names, or `null` when it names none; a restriction that cannot be read names no
// project, so its row is seen only by a caller who may read its document.
function restrictionOf(row: Row): readonly string[] | null {
  const held = row.restricted_to;
  if (held === null || held === undefined) return null;
  try {
    const parsed: unknown = typeof held === "string" ? JSON.parse(held) : null;
    return Array.isArray(parsed) ? parsed.filter((one): one is string => typeof one === "string") : [];
  } catch {
    return [];
  }
}

/** Every project the document a row names is limited to now, in order, whoever may see them, one removed since included;
 *  or `null` where the record limits it to none, as it does one never limited, one opened since and one it does not
 *  hold. A row says how its document stood as it was written, and the document may have been limited or opened since. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function limitedNow(kernel: Kernel, document: unknown): readonly string[] | null {
  if (typeof document !== "string" || document === "") return null;
  const projects = wholeRestriction(kernel.hold, document as Id<string>);
  return projects === null ? null : [...projects].map(String).sort();
}

/** Whether the document a row names is open to the team now: never limited, or limited and opened since. What was
 *  opened is seen by every caller, after its deletion too, so one the caller may not see is not. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function openNow(kernel: Kernel, ctx: CallContext, row: Row): boolean {
  if (row.project !== null || limitedNow(kernel, row.document) !== null) return false;
  if (row.restricted_to === null) return true;
  const document = row.document as Id<string>;
  const view = readBundle(kernel.hold, ctx, document);
  if (view.ok) return view.value.restrictedTo === null;
  const history = bundleHistory(kernel.hold, ctx, document, 0, 1);
  return history.ok && history.value.releases.length > 0;
}

// The documents whose facts a receipt's row states beside its own: those of the containers it was cut from, and of the
// page whose fetch it has; `null` where the row does not name them all. None for a row that is no receipt.
function sourcesOf(row: Row): readonly Id<string>[] | null {
  const cutFrom = typeof row.cut_from === "string" ? (JSON.parse(row.cut_from) as Id<string>[]) : [];
  if (cutFrom.length < Number(row.depth ?? 0)) return null;
  if (typeof row.page_document === "string") return [...cutFrom, row.page_document as Id<string>];
  return row.route === "with_page" ? null : cutFrom;
}

/** Whether the caller may see a document now, deleted or not. */
export const seesDocument = (kernel: Kernel, ctx: CallContext, document: Id<string>): boolean =>
  readBundle(kernel.hold, ctx, document).ok || bundleHistory(kernel.hold, ctx, document, 0, 1).ok;

/** Whether the caller may see a row whose project its statement already applied sight to: a row about a team-wide
 *  document restricted to projects is seen when the caller sees every project, or has joined one of those that restrict
 *  it now, or that the row records where none does, or may see the document (its restriction released), which the
 *  record's history answers once the document is deleted, its versions expunged or not: a release outlives them. For a
 *  caller from whom some projects' material is kept away the document alone answers, since a row may name fewer
 *  projects than limit it; and, unless that document is open to the team, a receipt is seen by such a caller only with
 *  every document whose facts it states, a container's or a page's, which may be limited to more projects than its own.
 *  To any other caller the row is absent, as the record answers the document. Made per call; each document is read
 *  once. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function seenBy(kernel: Kernel, ctx: CallContext): (row: Row) => boolean {
  const joined = joinedOf(ctx.sight);
  const readable = new Map<string, boolean>();
  const limits = new Map<string, readonly string[] | null>();
  const standing = (document: unknown): readonly string[] | null => {
    if (typeof document !== "string") return null;
    const known = limits.get(document);
    if (known !== undefined) return known;
    const now = limitedNow(kernel, document);
    limits.set(document, now);
    return now;
  };
  const sees = (document: string): boolean => {
    const known = readable.get(document);
    if (known !== undefined) return known;
    const seen = document !== "" && seesDocument(kernel, ctx, document as Id<string>);
    readable.set(document, seen);
    return seen;
  };
  return (row) => {
    if (joined === "all") return true;
    const restricted = standing(row.document) ?? restrictionOf(row);
    if (restricted === null) return true;
    const keptAway = (ctx.sight.keptAway ?? []).length > 0;
    if (!keptAway && restricted.some((project) => joined.includes(project as Id<string>))) return true;
    if (typeof row.document !== "string" || !sees(row.document)) return false;
    return !keptAway || openNow(kernel, ctx, row) || (sourcesOf(row)?.every(sees) ?? false);
  };
}

/** Reads a page of rows in order, after a position: each batch the statement for that position reads, kept as far as
 *  the caller may see each row, until the limit is filled or the rows run out; with the position of the last row
 *  kept, or the one given where none was: a place moved past a row the caller may not see would tell of it. */
export function seenPage(
  kernel: Kernel,
  ctx: CallContext,
  limit: number,
  after: number,
  batch: (from: number, size: number) => Statement,
  position: (row: Row) => number,
): { readonly found: readonly Row[]; readonly last: number } {
  const size = pageSize(limit);
  const seen = seenBy(kernel, ctx);
  const found: Row[] = [];
  let last = after;
  let kept = after;
  while (found.length < size) {
    const read = rows(kernel, batch(last, size));
    for (const row of read) {
      last = position(row);
      if (!seen(row)) continue;
      found.push(row);
      kept = last;
      if (found.length === size) break;
    }
    if (read.length < size) break;
  }
  return { found, last: kept };
}

/** The position a reader is shown for a receipt's number, or `null` where the scope has recorded nothing. */
// canon:dcw5xt — An id carries no count and is never issued again
export const shownAt = (kernel: Kernel, seq: number): number | null => positionShown(kernel.hold, seq);

/** The receipt's number a position names; the start for the start's and for what no position is. */
export const startingAfter = (kernel: Kernel, position: number | null): number =>
  position === null || position === 0 ? 0 : (positionRead(kernel.hold, position) ?? 0);

/** Answers the outcome's value, or throws: for an outcome only a defect refuses. */
export function must<T, C extends string>(outcome: Outcome<T, C>, what: string): T {
  if (!outcome.ok) throw new Error(`provenance: ${what} refused (${outcome.code})`);
  return outcome.value;
}

/** A whole number at least the least given, or the least. */
export const wholeAtLeast = (value: unknown, least: number): number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= least ? value : least;

/** A page's size: at least none and at most two hundred. */
export const pageSize = (limit: number): number => Math.min(wholeAtLeast(limit, 0), 200);
