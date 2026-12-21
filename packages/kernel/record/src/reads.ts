// Reads, open to every package: each applies the caller's sight, and reaches only where the hold's handle does.
import { type AnnotationId, type Id, type Instant, type Outcome, readDocument } from "@civicsmith/kernel-grammar";
import type { CallContext, CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  Annotation,
  Branch,
  BundleUnknown,
  BundleView,
  Change,
  ChangeKind,
  DeletionEntry,
  DerivedEdge,
  FeedPosition,
  FileLarge,
  FileUnknown,
  InlineFile,
  RecordHold,
  Revision,
  StateEntry,
  StateName,
  VersionKey,
} from "../contract.ts";
import { edgesTo } from "./edges.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { query, type Reach, restrictionIn, restrictionOf, textOf, versionRows, visible } from "./rows.ts";
import { ADDRESSINGS, ANNOTATIONS, DELETIONS, FEED, RESTRICTIONS } from "./tables.ts";
import { liveOf, readReach, writerReader } from "./write.ts";

/** The most rows one page of a read answers. */
export const PAGE_LIMIT = 200;

const pageOf = (limit: number): number => (Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, PAGE_LIMIT) : 0);
const positionOf = (after: number): number => (Number.isSafeInteger(after) && after > 0 ? after : 0);

/** The live view of a bundle the hold reaches and the caller may see, or `null`. */
export function seen(hold: Hold, ctx: CallContext, bundle: string): { reach: Reach; view: BundleView } | null {
  const reach = readReach(hold);
  if (reach === null) return null;
  const live = liveOf(hold, reach, ctx, bundle);
  return live === null ? null : { reach, view: live.view };
}

// canon:8zs8ab — A reader can start from the state surface alone
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function readBundle(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
): Outcome<BundleView, BundleUnknown> {
  const found = seen(Hold.of(given), ctx, bundle);
  return found === null ? refuse("bundle_unknown") : accept(found.view);
}

// canon:3sxgpd — The document's own bytes are the record's word on what it is
export function readFile(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  path: string,
): Outcome<{ readonly file: InlineFile; readonly text: string }, BundleUnknown | FileUnknown | FileLarge> {
  const found = seen(Hold.of(given), ctx, bundle);
  if (found === null) return refuse("bundle_unknown");
  const file = found.view.files.find((one) => one.path === path);
  if (file === undefined) return refuse("file_unknown");
  if (file.held === "large") return refuse("file_large");
  const text = textOf(found.reach, bundle, file.sha256);
  if (text === null) throw new Error("record: a held inline file's text is held");
  return accept({ file, text });
}

const isMap = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// The state history a document holds, as written: each entry that names the states, its instant, author and reason.
// canon:wa7b0w — Lifecycle state lives in front matter only
function statesIn(fields: Readonly<Record<string, unknown>> | null): StateEntry[] {
  const history = fields?.state_history;
  if (!Array.isArray(history)) return [];
  const entries: StateEntry[] = [];
  for (const entry of history as readonly unknown[]) {
    if (!isMap(entry) || typeof entry.to !== "string") continue;
    entries.push(
      Object.freeze({
        at: String(entry.at ?? "") as Instant,
        from: typeof entry.from === "string" ? (entry.from as StateName) : null,
        to: entry.to as StateName,
        by: String(entry.by ?? "") as Actor,
        reason: String(entry.reason ?? ""),
      }),
    );
  }
  return entries;
}

// canon:w31zh2 — Why the team has something is always answerable from the record's own state
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
export function bundleHistory(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  after: number,
  limit: number,
): Outcome<
  {
    readonly revisions: readonly Revision[];
    readonly states: readonly StateEntry[];
    readonly branches: readonly Branch[];
    readonly deletion: DeletionEntry | null;
    readonly next: number;
  },
  BundleUnknown
> {
  const hold = Hold.of(given);
  const reach = readReach(hold);
  if (reach === null || !visible(ctx.sight, reach.project)) return refuse("bundle_unknown");
  const versions = versionRows(reach, bundle, writerReader(hold.kernel));
  if (versions.length === 0) return refuse("bundle_unknown");
  // A restricted bundle's history, a deleted one's included, is seen as the bundle was.
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  if (!visible(ctx.sight, reach.project, restrictionOf(reach, bundle))) return refuse("bundle_unknown");
  const [removed] = query(
    reach,
    sql`SELECT * FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}`,
  );
  const deletion: DeletionEntry | null =
    removed === undefined
      ? null
      : Object.freeze({
          bundle,
          version: String(removed.version) as VersionKey,
          at: String(removed.at) as Instant,
          by: String(removed.by_actor) as Actor,
          reason: String(removed.reason),
        });
  const newest = [...versions].reverse();
  const from = positionOf(after);
  const page = newest.slice(from, from + pageOf(limit));
  const revisions: Revision[] = page.map((version) =>
    Object.freeze({
      version: version.version,
      base: version.base,
      writer: version.writer,
      by: version.by,
      class: version.class,
      at: version.at,
      files: version.files,
    }),
  );
  const branches: Branch[] = newest
    .filter((version) => !version.live && version.base !== null)
    .map((version) =>
      Object.freeze({ version: version.version, base: version.base as VersionKey, by: version.by, at: version.at }),
    );
  const lastLive = newest.find((version) => version.live);
  const documentFile = lastLive?.files.find((file) => file.path === "bundle.md");
  const documentText = documentFile === undefined ? null : textOf(reach, bundle, documentFile.sha256);
  const fields = documentText === null ? null : readDocument(documentText).fields;
  return accept({
    revisions,
    states: statesIn(fields).reverse(),
    branches,
    deletion,
    next: from + page.length,
  });
}

// canon:qa6me6 — An edge is written on the object that depends on its target
export function dependentsOf(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
): Outcome<readonly DerivedEdge[], BundleUnknown> {
  const hold = Hold.of(given);
  const found = seen(hold, ctx, bundle);
  if (found === null) return refuse("bundle_unknown");
  return accept(
    edgesTo(hold.kernel, found.reach, bundle)
      .filter((held) => visible(ctx.sight, held.project, held.restrictedTo))
      .map((held) => held.derived),
  );
}

// canon:td726h — An annotation's states
export function annotationsOf(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
): Outcome<readonly Annotation[], BundleUnknown> {
  const found = seen(Hold.of(given), ctx, bundle);
  if (found === null) return refuse("bundle_unknown");
  return accept(annotationRows(found.reach, { bundle }));
}

/** The annotations a bundle holds, or the one of an id, where the reach is, oldest first, each with its addressing. */
export function annotationRows(
  reach: Reach,
  which: { readonly bundle: string } | { readonly id: string },
): readonly Annotation[] {
  const bundle = "bundle" in which ? which.bundle : null;
  const id = "id" in which ? which.id : null;
  const rows = query(
    reach,
    sql`SELECT a.id AS id, a.bundle AS bundle, a.by_actor AS by_actor, a.at AS at, a.text AS text, d.response AS response, d.substantive AS substantive, d.at AS addressed_at, d.by_actor AS addressed_by FROM ${ANNOTATIONS} AS a LEFT JOIN ${ADDRESSINGS} AS d ON d.annotation = a.id WHERE a.project IS ${reach.project} AND (a.bundle = ${bundle} OR a.id = ${id}) ORDER BY a.write_order`,
  );
  return rows.map((row) => annotationOf(row));
}

function annotationOf(row: Row): Annotation {
  const addressed = row.response !== null && row.response !== undefined;
  return Object.freeze({
    id: String(row.id) as AnnotationId,
    target: String(row.bundle) as Id<string>,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    text: String(row.text),
    state: addressed ? "addressed" : "pending",
    response: addressed
      ? Object.freeze({
          response: String(row.response),
          substantive: Number(row.substantive) === 1,
          at: String(row.addressed_at) as Instant,
          by: String(row.addressed_by) as Actor,
        })
      : null,
  });
}

// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function changesAfter(
  given: RecordHold,
  after: FeedPosition | null,
  limit: number,
  ctx?: CallContext,
): { readonly changes: readonly Change[]; readonly next: FeedPosition | null } {
  const hold = Hold.of(given);
  const reach = readReach(hold);
  const from = after === null ? 0 : positionOf(after);
  const size = pageOf(limit);
  if (reach === null || size === 0) return { changes: [], next: after };
  const rows = query(
    reach,
    sql`SELECT f.*, r.projects AS restricted FROM ${FEED} AS f LEFT JOIN ${RESTRICTIONS} AS r ON r.bundle = f.bundle WHERE f.write_order > ${from} AND f.project IS ${reach.project} ORDER BY f.write_order LIMIT ${size}`,
  );
  const last = rows.at(-1);
  const next = last === undefined ? after : (Number(last.write_order) as FeedPosition);
  // Given a context, the rows of bundles it may not see are passed over, and the position still moves past them.
  const seen =
    ctx === undefined ? rows : rows.filter((row) => visible(ctx.sight, reach.project, restrictionIn(row.restricted)));
  const changes: Change[] = seen.map((row) =>
    Object.freeze({
      position: Number(row.write_order) as FeedPosition,
      bundle: String(row.bundle) as Id<string>,
      type: String(row.type) as Change["type"],
      change: String(row.change) as ChangeKind,
      version: String(row.version) as VersionKey,
      by: String(row.by_actor) as Actor,
      class: String(row.class) as CallerClass,
      at: String(row.at) as Instant,
      restrictedTo: restrictionIn(row.restricted),
    }),
  );
  return { changes, next };
}
