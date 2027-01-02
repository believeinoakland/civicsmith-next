// The one write path: a write is prepared (its files checked, its document read, the producing team and the id
// settled, the record's computed fields written in), judged by the gate, and landed in the caller's transaction as a
// new live version or, over a base that no longer matches, as a kept branch.
import {
  canonicalJson,
  composeId,
  type FrontMatterFields,
  type FrontMatterFinding,
  type FrontMatterValue,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  normalizeObjectType,
  type ObjectTypeName,
  type Outcome,
  parseSchemaStamp,
  parseSha256,
  parseTeamSlug,
  readDocument,
  type SchemaStamp,
  sha256,
  type TeamSlugMalformed,
  writeDocument,
  writeSchemaStamp,
} from "@civicsmith/kernel-grammar";
import { type CallContext, type CallerClass, joinedOf, type Sight } from "@civicsmith/kernel-ops";
import {
  type Actor,
  allocateId,
  append,
  joinTransaction,
  type PackageName,
  recordId,
  run,
  type Scope,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  BaseUnknown,
  BranchUnknown,
  BundleType,
  BundleUnknown,
  BundleView,
  CaptureMoved,
  CaptureUnknown,
  CheckReader,
  CheckSubject,
  ChecksFailed,
  CorrectionUnauthored,
  CreationNotLowest,
  DigestMismatch,
  Diverged,
  Divergence,
  DocumentMissing,
  DocumentUnreadable,
  Edge,
  FieldsUndeclared,
  FileOversize,
  Finding,
  GivenFile,
  HeldFile,
  IdHeld,
  IdUnallocated,
  LargeFile,
  NotAccretive,
  PathMalformed,
  ProjectsUnreadable,
  Promoted,
  Promotion,
  RecordHold,
  ReplayUnsighted,
  RestrictionMalformed,
  RestrictionMisplaced,
  RestrictionNotProject,
  RestrictionUnseen,
  StampChanged,
  TeamUnreadable,
  TeamUnstated,
  TypeNotOwned,
  VersionKey,
  Writer,
} from "../contract.ts";
import { flagUnseenCiters } from "./cascade.ts";
import { anyError, findingOf, runGate, type ScopedReader } from "./checks.ts";
import { citersSeen, TEAM_WIDE } from "./edges.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { COMPUTED_FIELDS, OWN_WRITE, type OwnContext, undeclaredChanges } from "./own-checks.ts";
import { keepFeedKey, nextPosition } from "./positions.ts";
import { onlyRemoves } from "./removal.ts";
import { rowSeen } from "./row-kinds.ts";
import {
  type BundleRow,
  bundleRow,
  DOCUMENT,
  deleted,
  edgesIn,
  namesBundle,
  query,
  type Reach,
  restrictionOf,
  seesAt,
  seesScope,
  textOf,
  type VersionRow,
  versionRow,
  viewOf,
  visible,
  type WriterReader,
} from "./rows.ts";
import { ADDRESSINGS, ANNOTATIONS, BUNDLES, EDGES, FEED, RESTRICTIONS, TEXTS, VERSIONS } from "./tables.ts";
import { followedIn } from "./tombstones.ts";
import { utf8Length } from "./words.ts";

/** The most bytes of UTF-8 one file may carry inline. The platform refuses one stored value past 2,098,176 bytes; half
 *  of that leaves room for the rest of the row. */
export const INLINE_MAX = 1_048_576;

/** The digits a sequential id allocated may have past the four of the placeholder a creation is judged under. */
const ID_GROWTH = String(Number.MAX_SAFE_INTEGER).length - 4;

/** Core fields the record writes at every write that is not a replay, so a writer may leave them out. */
const RECORD_WRITTEN: readonly string[] = [
  "id",
  "created",
  "last_updated",
  "group",
  "annotations_open",
  "reeval_pending",
];

// ---- reaching the record ----

/** The reach of a write: the hold's place, through the caller's transaction joined with the record's handle there. A
 *  write under the context of a member who is away is the calling package's defect, and throws. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
// canon:qhey1v — The record's kernel promises a commit and an outbox, not a product-wide transaction
export function writeReach(hold: Hold, tx: Transaction, ctx: CallContext): Reach {
  if (ctx.away) throw new TypeError("record: nothing is written in a call made for a member who is away");
  const place = hold.writePlace;
  return { ...place, tx: joinTransaction(tx, place.store) };
}

/** The reach of a read: the hold's place, outside any transaction, or `null` for a hold that reaches no bundle. */
export function readReach(hold: Hold): Reach | null {
  const place = hold.place;
  return place === null ? null : { ...place, tx: null };
}

/** The writer of an act that has none of its own but its caller's: an annotation, its answer, a release, a deletion. */
export const AUTHORED: Writer = Object.freeze({ writer: "authored" });

/** Rebuilds the writer a version or a change names, from the operations the kernel holds. */
export function writerReader(kernel: Kernel): WriterReader {
  return (stored) => {
    if (stored.writer !== "mechanical" || stored.operation === null) return { writer: "authored" };
    const at = stored.operation.lastIndexOf("#");
    const owner = stored.operation.slice(0, at);
    const name = stored.operation.slice(at + 1);
    return { writer: "mechanical", operation: kernel.declared.operation(owner as PackageName, name) };
  };
}

const storedWriter = (writer: Writer): { readonly writer: string; readonly operation: string | null } => {
  if (writer.writer === "authored") return { writer: "authored", operation: null };
  const { operation } = writer;
  return { writer: "mechanical", operation: `${operation.owner}#${operation.name}` };
};

/** The live state of a bundle the hold reaches and the caller may see: its row, its live version and its view. */
export type Live = { readonly row: BundleRow; readonly version: VersionRow; readonly view: BundleView };

/** Reads a bundle's live state, or `null` when the hold does not reach it or the caller may not see it: its project's
 *  bundle out of its sight, or a team-wide bundle restricted to projects none of which it sees. The view shows the
 *  caller only the projects of a restriction it sees. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function liveOf(hold: Hold, reach: Reach, ctx: CallContext | null, id: string): Live | null {
  const sight = ctx === null ? null : ctx.sight;
  if (sight !== null && !seesScope(sight, reach.project)) return null;
  const row = bundleRow(reach, id);
  if (row === null) return null;
  if (sight !== null && !seesAt(hold.kernel, reach, sight, id)) return null;
  const version = versionRow(reach, id, row.version, writerReader(hold.kernel));
  if (version === null) throw new Error("record: a live bundle's version is held");
  return { row, version, view: viewOf(reach, row, version, sight) };
}

/** The reach of the record's handle on a team-wide scope, outside any transaction, or `null` when none is bound
 *  there. */
export function teamWideReach(kernel: Kernel, scope: Scope): Reach | null {
  const store = kernel.handleOn(scope, null);
  return store === null ? null : { store, scope, project: null, tx: null };
}

/** Where a read looks for a bundle, in order: where the hold is (unless it is a project-scoped hold not opened on a
 *  project), then each team-wide scope the kernel reaches. Another project's scope is never among them. */
// canon:s12nnt — The record keeps one set of bundle tables in each scope
export function readReaches(hold: Hold): readonly Reach[] {
  const own = readReach(hold);
  const reaches: Reach[] = own === null ? [] : [own];
  for (const scope of TEAM_WIDE) {
    if (own !== null && scope === own.scope) continue;
    const elsewhere = teamWideReach(hold.kernel, scope);
    if (elsewhere !== null) reaches.push(elsewhere);
  }
  return reaches;
}

/** Reads the live view of a bundle where the reach is, as the sight given may see it (`null` for the record's own
 *  read), or `null`. */
export function viewIn(kernel: Kernel, reach: Reach, id: string, sight: Sight | null): BundleView | null {
  const row = bundleRow(reach, id);
  if (row === null) return null;
  if (sight !== null && !seesAt(kernel, reach, sight, id)) return null;
  const version = versionRow(reach, id, row.version, writerReader(kernel));
  return version === null ? null : viewOf(reach, row, version, sight);
}

/** The reader a check is given: a bundle's live view by id in the scopes it declared, looked for first where the
 *  write is and then in each team-wide scope. A project scope is read only on the write's own project. Given a sight,
 *  a bundle out of it reads exactly as one not held, so neither the gate's answer nor a check's findings tell that it
 *  is there; the audit, the record's own read, passes none. */
// canon:ta5ckm — A check is fed identical input wherever it runs
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function readerFor(kernel: Kernel, reach: Reach, sight: Sight | null): ScopedReader {
  return (scopes) =>
    (id): BundleView | null => {
      const allowed = (scope: Scope): boolean => scopes === "all" || scopes.includes(scope);
      if (allowed(reach.scope)) {
        const view = viewIn(kernel, reach, id, sight);
        if (view !== null) return view;
      }
      for (const scope of TEAM_WIDE) {
        if (scope === reach.scope || !allowed(scope)) continue;
        const elsewhere = teamWideReach(kernel, scope);
        const view = elsewhere === null ? null : viewIn(kernel, elsewhere, id, sight);
        if (view !== null) return view;
      }
      return null;
    };
}

// Whether a gated deletion removed the bundle where the reach is, and the sight given may see it.
const deletedInSight = (kernel: Kernel, reach: Reach, id: string, sight: Sight | null): boolean =>
  deleted(reach, id) && (sight === null || seesAt(kernel, reach, sight, id));

/** What the record's own checks are given for a subject written or held where the reach is, as the context given (the
 *  writer's, or the auditor's) sees the record: an edge to a bundle or a row out of its sight does not resolve, as one
 *  to an id not held, and a citer out of it is not counted. A row's owner is given the context itself. */
export function ownContext(
  kernel: Kernel,
  reach: Reach,
  subject: string,
  at: Instant | null,
  legacyReadable: boolean,
  creating: boolean,
  captureMoved: boolean,
  ctx: CallContext,
  lessened: ReadonlySet<string> = NONE,
): OwnContext {
  const sight = ctx.sight;
  const read: CheckReader = readerFor(kernel, reach, sight)("all");
  return {
    kernel,
    at,
    legacyReadable,
    creating,
    captureMoved,
    lessened,
    // A bundle removed by a gated deletion is preserved in its history, so an edge to it still resolves.
    // canon:aj9ta0 — Every edge's target resolves
    // canon:vts0jw — A deletion needs a reason, preservation and a cascade
    // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
    resolves: (target) =>
      read(target as Id<string>) !== null ||
      deletedInSight(kernel, reach, target, sight) ||
      TEAM_WIDE.some((scope) => {
        const elsewhere = scope === reach.scope ? null : teamWideReach(kernel, scope);
        return elsewhere !== null && deletedInSight(kernel, elsewhere, target, sight);
      }),
    // A row of a registered row kind resolves when its owner answers it held and seen under the context.
    // canon:thagh6 — An answer's figure is accepted only when it is a money fact or a calculation
    row: (target) => rowSeen(kernel, target, ctx) !== null,
    // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
    citers: () => citersSeen(kernel, reach, subject, sight),
    citationsElsewhere: () => {
      if (reach.project === null) return null;
      const [row] = query(
        reach,
        sql`SELECT count(*) AS held FROM ${EDGES} WHERE project IS ${reach.project} AND source <> ${subject}`,
      );
      return Number(row?.held ?? 0);
    },
  };
}

/** The annotations on the bundle not yet addressed. */
export function pendingAnnotations(reach: Reach, bundle: string): number {
  const [row] = query(
    reach,
    sql`SELECT count(*) AS pending FROM ${ANNOTATIONS} AS a WHERE a.bundle = ${bundle} AND NOT EXISTS (SELECT 1 FROM ${ADDRESSINGS} AS d WHERE d.annotation = a.id)`,
  );
  return Number(row?.pending ?? 0);
}

/** Runs a statement that writes the record's own mutable rows; a refusal is a defect of the record's own statements. */
export function write(reach: Reach, statement: Statement): void {
  if (reach.tx === null) throw new Error("record: a write goes through a transaction");
  const outcome = run(reach.tx, statement);
  if (!outcome.ok) throw new Error(`record: its own statement is refused (${outcome.code})`);
}

/** Adds a row to one of the record's append-only tables; a row already held whole is a no-op. */
export function add(reach: Reach, table: Parameters<typeof append>[1], row: Parameters<typeof append>[2]): boolean {
  if (reach.tx === null) throw new Error("record: a write goes through a transaction");
  const outcome = append(reach.tx, table, row);
  if (!outcome.ok) {
    if (outcome.code === "key_held") return false;
    throw new Error(`record: its own row is refused (${outcome.code})`);
  }
  return true;
}

/** Adds a change-feed row, in the commit of the change it reports. */
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
// canon:g38qjw — The change feed is emitted from the first version
export function feed(
  reach: Reach,
  ctx: CallContext,
  change: {
    readonly bundle: string;
    readonly type: string;
    readonly change: string;
    readonly entry: string;
    readonly writer: Writer | null;
  },
  version: string,
  at: Instant,
): void {
  const writer = change.writer === null ? { writer: null, operation: null } : storedWriter(change.writer);
  const told = add(reach, FEED, {
    position: nextPosition(reach),
    bundle: change.bundle,
    project: reach.project,
    type: change.type,
    change: change.change,
    entry: change.entry,
    version,
    writer: writer.writer,
    operation: writer.operation,
    by_actor: ctx.caller,
    class: ctx.class,
    at,
  });
  if (!told) throw new Error("record: each change has a row of its own in the feed");
}

// ---- files ----

type CheckedFiles = { readonly held: readonly HeldFile[]; readonly texts: ReadonlyMap<string, string> };

// A path within a bundle: not empty or absolute, with no empty, `.` or `..` segment and no backslash.
const pathMalformed = (path: string): boolean =>
  typeof path !== "string" ||
  path === "" ||
  path.includes("\\") ||
  path.split("/").some((segment) => segment === "" || segment === "." || segment === "..");

/** Checks the files a write gives and computes each inline file's digest and size; while judging, what a write would
 *  be refused for is passed over, so the gate's findings are still given. */
// canon:nh7zae — A stored digest is of the stored bytes
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
function checkFiles(
  files: readonly GivenFile[],
  judging: boolean,
): Outcome<CheckedFiles, PathMalformed | FileOversize | DigestMismatch, { readonly paths?: readonly string[] }> {
  const paths = files.map((file) => file.path);
  const malformed = paths.filter((path, i) => pathMalformed(path) || paths.indexOf(path) !== i);
  if (malformed.length > 0 && !judging) return refuse("path_malformed", { paths: malformed });
  const oversize = files
    .filter((file) => file.held === "inline" && utf8Length(file.text) > INLINE_MAX)
    .map((file) => file.path);
  if (oversize.length > 0 && !judging) return refuse("file_oversize", { paths: oversize });
  const held: HeldFile[] = [];
  const texts = new Map<string, string>();
  const mismatched: string[] = [];
  for (const file of files) {
    if (file.held === "inline") {
      const digest = sha256(file.text);
      if (file.sha256 !== null && file.sha256 !== digest) mismatched.push(file.path);
      held.push(Object.freeze({ held: "inline", path: file.path, sha256: digest, bytes: utf8Length(file.text) }));
      texts.set(file.path, file.text);
    } else {
      if (!parseSha256(file.sha256).ok) mismatched.push(file.path);
      if (!Number.isSafeInteger(file.bytes) || file.bytes < 0)
        throw new RangeError("record: a large file's size is a whole number");
      held.push(Object.freeze({ held: "large", path: file.path, sha256: file.sha256, bytes: file.bytes }));
    }
  }
  if (mismatched.length > 0 && !judging) return refuse("digest_mismatch", { paths: mismatched });
  return accept({ held, texts });
}

/** The files of a new version: those of the version it starts from, each given file written over its path. */
// canon:qntnsa — Written files are complete documents, never diffs
const NONE: ReadonlySet<string> = new Set();

/** The paths of the files, but the document, whose text is the one they had with something taken out. */
function lessenedIn(
  files: readonly HeldFile[],
  now: (path: string) => string | null,
  before: (path: string) => string | null,
): ReadonlySet<string> {
  const isLess = (path: string): boolean => {
    const [text, held] = [now(path), before(path)];
    return text !== null && held !== null && onlyRemoves(text, held);
  };
  return new Set(files.map(({ path }) => path).filter((path) => path !== DOCUMENT && isLess(path)));
}

function mergeFiles(base: readonly HeldFile[], given: readonly HeldFile[]): readonly HeldFile[] {
  const byPath = new Map<string, HeldFile>();
  for (const file of base) byPath.set(file.path, file);
  for (const file of given) byPath.set(file.path, file);
  return Object.freeze([...byPath.values()]);
}

// ---- the document ----

const second = (at: Instant): Instant => instantAt(Date.parse(at), "second");

/** What the record writes into a document: its id, its creation instant, the write's instant, the producing team,
 *  the pending annotations and whether a re-evaluation is pending. */
export type Computed = {
  readonly id: string;
  readonly created: Instant | string;
  readonly at: Instant;
  readonly team: string | null;
  readonly openAnnotations: number;
  readonly reevalPending: boolean;
};

/** The fields with each state-history entry the write adds past those its base holds given the write's instant and
 *  the caller as its author, over whatever the writer stated: the record computes both, as it does for every write. */
// canon:mht3h3 — State history is append-only, each entry with its reason
// canon:q7cwva — A promotion's instant is the real time of the write
// canon:ca16ch — The credential that delivers an act decides when the record changes
export function attributeEntries(
  fields: FrontMatterFields,
  baseFields: FrontMatterFields | null,
  at: Instant,
  by: Actor,
): FrontMatterFields {
  const history = fields.state_history;
  const held = baseFields?.state_history;
  if (!Array.isArray(history)) return fields;
  const kept = Array.isArray(held) ? held.length : 0;
  const entries = (history as readonly FrontMatterValue[]).map((entry, i) =>
    i < kept || typeof entry !== "object" || entry === null || Array.isArray(entry)
      ? entry
      : { ...entry, at: second(at), by },
  );
  return { ...fields, state_history: entries as FrontMatterFields[string] };
}

/** Writes the document in the canonical layout with the record's computed fields over whatever it stated. */
// canon:q7cwva — A promotion's instant is the real time of the write
// canon:xvg0vd — The store's recorded producing team governs
export function writeComputed(fields: FrontMatterFields, body: string, computed: Computed): string {
  const out: Record<string, FrontMatterFields[string]> = { ...fields };
  out.id = computed.id;
  out.created = computed.created;
  out.last_updated = second(computed.at);
  out.group = computed.team;
  out.annotations_open = computed.openAnnotations;
  out.reeval_pending = computed.reevalPending;
  return writeDocument(out as Parameters<typeof writeDocument>[0], body);
}

/** The subject the gate judges: a bundle as the write would leave it. */
export function subjectOf(
  id: string,
  type: ObjectTypeName,
  stamp: SchemaStamp,
  writer: Writer,
  author: { readonly by: Actor; readonly class: CallerClass },
  documentText: string,
  findings: readonly FrontMatterFinding[],
  files: readonly HeldFile[],
  text: (path: string) => string | null,
  replaces: BundleView | null,
  limited: boolean,
): CheckSubject {
  const read = readDocument(documentText);
  const fields = read.fields ?? {};
  return Object.freeze({
    id: id as Id<string>,
    writer,
    by: author.by,
    class: author.class,
    type,
    stamp,
    fields,
    frontMatterFindings: findings,
    body: read.body,
    edges: edgesIn(fields).edges,
    files,
    text,
    replaces,
    limited,
  });
}

/** The text of an inline file by path: as given, or carried from the version the write starts from. */
export function textReader(
  reach: Reach,
  bundle: string,
  files: readonly HeldFile[],
  given: ReadonlyMap<string, string>,
): (path: string) => string | null {
  return (path) => {
    const own = given.get(path);
    if (own !== undefined) return own;
    const file = files.find((one) => one.path === path);
    if (file === undefined || file.held !== "inline") return null;
    return textOf(reach, bundle, file.sha256);
  };
}

// ---- landing a version ----

/** A version ready to land: everything the gate judged it by, and how it is kept. */
export type Landing = {
  readonly id: string;
  readonly type: BundleType;
  readonly row: BundleRow | null;
  readonly stamp: number;
  readonly team: string | null;
  readonly files: readonly HeldFile[];
  readonly capture: string | null;
  readonly texts: ReadonlyMap<string, string>;
  readonly subject: CheckSubject;
  readonly kind:
    | "created"
    | "replayed"
    | "revised"
    | "accreted"
    | "migrated"
    | "diverged"
    | "state_changed"
    | "reevaluated";
  readonly base: VersionKey | null;
  readonly resolves: readonly VersionKey[];
  readonly note: string | null;
  readonly at: Instant;
  readonly flagCleared: boolean;
  readonly restrictedTo: readonly string[] | null;
};

const FEED_CHANGE: Readonly<Record<Landing["kind"], string>> = {
  created: "created",
  replayed: "created",
  revised: "revised",
  accreted: "accreted",
  migrated: "revised",
  diverged: "diverged",
  state_changed: "state_changed",
  reevaluated: "reevaluated",
};

/** Lands a version in the write's transaction: its texts, its history row and its change-feed row, and, when it is
 *  live, the bundle's live row and its edges. Returns the version's key. */
// canon:5dx1qg — A promotion lands whole or not at all
// canon:q8xc05 — Promotion
export function land(hold: Hold, reach: Reach, ctx: CallContext, landing: Landing): VersionKey {
  const seq = (landing.row?.versions ?? 0) + 1;
  const version = `${landing.id}#${seq}` as VersionKey;
  for (const file of landing.files) {
    const text = landing.texts.get(file.path);
    if (file.held === "inline" && text !== undefined) {
      add(reach, TEXTS, { bundle: landing.id, sha256: file.sha256, text });
    }
  }
  const writer = storedWriter(landing.subject.writer);
  const live = landing.kind !== "diverged";
  add(reach, VERSIONS, {
    bundle: landing.id,
    project: reach.project,
    version,
    seq,
    base: landing.base,
    kind: landing.kind,
    live: live ? 1 : 0,
    writer: writer.writer,
    operation: writer.operation,
    by_actor: ctx.caller,
    class: ctx.class,
    at: landing.at,
    stamp: landing.stamp,
    files: JSON.stringify(landing.files),
    capture: landing.capture,
    resolves: JSON.stringify(landing.resolves),
    note: landing.note,
  });
  const state = typeof landing.subject.fields.current_state === "string" ? landing.subject.fields.current_state : "";
  // A bundle a member has authored stays a member's whatever writes follow, so no later write lifts the guard.
  // canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
  const memberAuthored = landing.subject.writer.writer === "authored" && ctx.class === "interface" ? 1 : 0;
  if (!live) {
    write(reach, sql`UPDATE ${BUNDLES} SET versions = ${seq} WHERE id = ${landing.id}`);
  } else if (landing.row === null) {
    write(
      reach,
      sql`INSERT INTO ${BUNDLES} (id, project, owner, type, stamp, state, version, versions, team, member_authored, open_annotations) VALUES (${landing.id}, ${reach.project}, ${hold.owner}, ${landing.type.name}, ${landing.stamp}, ${state}, ${version}, ${seq}, ${landing.team}, ${memberAuthored}, 0)`,
    );
  } else {
    const open = pendingAnnotations(reach, landing.id);
    write(
      reach,
      sql`UPDATE ${BUNDLES} SET stamp = ${landing.stamp}, state = ${state}, version = ${version}, versions = ${seq}, member_authored = max(member_authored, ${memberAuthored}), open_annotations = ${open} WHERE id = ${landing.id}`,
    );
    if (landing.flagCleared) {
      write(
        reach,
        sql`UPDATE ${BUNDLES} SET flag_at = NULL, flag_cause = NULL, flag_source = NULL WHERE id = ${landing.id}`,
      );
    }
  }
  if (live && landing.row === null && landing.restrictedTo !== null) {
    add(reach, RESTRICTIONS, {
      bundle: landing.id,
      turn: 1,
      project: reach.project,
      projects: JSON.stringify(landing.restrictedTo),
    });
  }
  if (live) writeEdges(reach, landing.id, landing.subject.edges);
  // Any change but a creation follows one, which lands here, so a scope's feed has its key before it gives a position.
  keepFeedKey(reach, hold.kernel.randomness);
  feed(
    reach,
    ctx,
    {
      bundle: landing.id,
      type: landing.type.name,
      change: FEED_CHANGE[landing.kind],
      entry: version,
      writer: landing.subject.writer,
    },
    version,
    landing.at,
  );
  return version;
}

/** Rewrites the edges kept beside a bundle from what its document now holds. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export function writeEdges(reach: Reach, source: string, edges: readonly Edge[]): void {
  write(reach, sql`DELETE FROM ${EDGES} WHERE source = ${source}`);
  edges.forEach((edge, position) => {
    write(
      reach,
      sql`INSERT INTO ${EDGES} (source, position, project, target, kind, status, note) VALUES (${source}, ${position}, ${reach.project}, ${edge.target}, ${edge.kind}, ${edge.status}, ${edge.note})`,
    );
  });
}

// ---- divergence ----

// The part of a file a divergence is judged by: a document's fields and body, without the fields the record computes
// at every write; any other file's digest.
function partOf(reach: Reach, bundle: string, file: HeldFile | undefined): string | null {
  if (file === undefined) return null;
  if (file.path !== DOCUMENT || file.held !== "inline") return file.sha256;
  const text = textOf(reach, bundle, file.sha256);
  if (text === null) return file.sha256;
  const read = readDocument(text);
  const fields = Object.fromEntries(
    Object.entries(read.fields ?? {}).filter(([name]) => !COMPUTED_FIELDS.includes(name)),
  ) as JsonValue;
  return sha256(canonicalJson({ fields, body: read.body }));
}

function changedSince(reach: Reach, bundle: string, from: VersionRow, to: VersionRow): ReadonlySet<string> {
  const paths = new Set([...from.files, ...to.files].map((file) => file.path));
  const changed = new Set<string>();
  for (const path of paths) {
    const before = partOf(
      reach,
      bundle,
      from.files.find((file) => file.path === path),
    );
    const after = partOf(
      reach,
      bundle,
      to.files.find((file) => file.path === path),
    );
    if (before !== after) changed.add(path);
  }
  return changed;
}

/** Classifies a branch against the live version: the paths both changed since the branch's base. */
// canon:ytjr6q — The divergence classifier has one implementation
// canon:91jtw1 — Repairs for history, writes and divergence
export function divergenceOf(
  reach: Reach,
  bundle: string,
  base: VersionRow,
  branch: VersionRow,
  live: VersionRow,
): Divergence {
  const ours = changedSince(reach, bundle, base, branch);
  const theirs = changedSince(reach, bundle, base, live);
  const paths = [...ours].filter((path) => theirs.has(path)).sort();
  return paths.length === 0
    ? Object.freeze({ divergence: "disjoint" })
    : Object.freeze({ divergence: "overlapping", paths: Object.freeze(paths) });
}

// ---- promote and judge ----

type RestrictionCode =
  | RestrictionMalformed
  | RestrictionMisplaced
  | RestrictionUnseen
  | RestrictionNotProject
  | ProjectsUnreadable
  | ReplayUnsighted;

type PromoteCode =
  | BundleUnknown
  | TypeNotOwned
  | DocumentMissing
  | DocumentUnreadable
  | DigestMismatch
  | PathMalformed
  | FileOversize
  | BaseUnknown
  | BranchUnknown
  | CaptureUnknown
  | CaptureMoved
  | NotAccretive
  | FieldsUndeclared
  | CreationNotLowest
  | CorrectionUnauthored
  | StampChanged
  | IdUnallocated
  | IdHeld
  | TeamUnreadable
  | TeamUnstated
  | TeamSlugMalformed
  | RestrictionCode
  | ChecksFailed;

type PromoteDetail = {
  readonly findings?: readonly Finding[];
  readonly frontMatter?: readonly FrontMatterFinding[];
  readonly paths?: readonly string[];
  readonly fields?: readonly string[];
  readonly storeCode?: string;
};

type Prepared = {
  readonly landing: Landing;
  readonly findings: readonly Finding[];
  readonly live: VersionRow | null;
  readonly retiring: boolean;
};

const isList = (value: unknown): value is readonly unknown[] => Array.isArray(value);

const sameValue = (a: unknown, b: unknown): boolean =>
  canonicalJson((a ?? null) as JsonValue) === canonicalJson((b ?? null) as JsonValue);

// What an accretive write changed or removed of what is already held: a field not kept or a list not extended, a body
// or an inline file not kept as the start of its new text, a large file named anew.
// canon:m3y9mz — Accretive adds need no base check
// canon:7k1wtx — Accretive add
function notAccreted(held: BundleView, subject: CheckSubject, heldText: (path: string) => string | null): string[] {
  const changed: string[] = [];
  for (const [name, before] of Object.entries(held.fields)) {
    if (COMPUTED_FIELDS.includes(name)) continue;
    const after = subject.fields[name];
    const extended =
      isList(before) &&
      isList(after) &&
      before.length <= after.length &&
      before.every((entry, i) => sameValue(entry, after[i]));
    if (!sameValue(before, after) && !extended) changed.push(name);
  }
  if (!subject.body.startsWith(held.body)) changed.push("body");
  for (const file of held.files) {
    if (file.path === DOCUMENT) continue;
    const now = subject.files.find((one) => one.path === file.path);
    if (now === undefined || now.sha256 === file.sha256) continue;
    const before = heldText(file.path);
    const after = subject.text(file.path);
    if (
      file.held !== "inline" ||
      now.held !== "inline" ||
      before === null ||
      after === null ||
      !after.startsWith(before)
    ) {
      changed.push(file.path);
    }
  }
  return changed;
}

// Prepares a write at the instant given: everything `promote` refuses before landing, the subject, and the gate's
// findings. Nothing is allocated or recorded here: a creation is judged under the id given, or under a placeholder of
// its kind until the gate has passed it. While judging, what only a landing write is refused for is passed over.
function prepare(
  hold: Hold,
  reach: Reach,
  judging: boolean,
  ctx: CallContext,
  given: Promotion,
  at: Instant,
  assigned: string | null,
): Outcome<Prepared, PromoteCode, PromoteDetail> {
  const kernel = hold.kernel;
  const files = checkFiles(given.files, judging);
  if (!files.ok) return files;
  const documentFile = files.value.held.find((file) => file.path === DOCUMENT);
  if (documentFile === undefined) return refuse("document_missing");
  const documentText = files.value.texts.get(DOCUMENT);
  if (documentFile.held !== "inline" || documentText === undefined)
    return refuse("document_unreadable", { frontMatter: [] });

  const target = given.target;
  let type: BundleType | null;
  let live: Live | null = null;
  let kind: "create" | "replay" | "revise" | "accrete" | "migrate";
  if ("create" in target) {
    kind = "create";
    type = hold.typeOf(target.create);
  } else if ("replay" in target) {
    kind = "replay";
    type = hold.typeOf(target.replay);
  } else {
    live = liveOf(hold, reach, ctx, target.bundle);
    if (live === null) return refuse("bundle_unknown");
    type = hold.typeOf(live.row.type);
    kind = "accretive" in target ? "accrete" : "migrateTo" in target ? "migrate" : "revise";
  }
  if (type === null) return refuse("type_not_owned");
  const declared = kernel.declared;
  const creating = kind === "create" || kind === "replay";
  // Refused alike while judging: neither is something only a landing write is refused for.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  if (kind === "replay" && ctx.sight.projects !== "all") return refuse("replay_unsighted");
  const restriction = restrictionOfCreation(kernel, target, reach, ctx);
  if (!restriction.ok) return restriction;
  const restrictedTo = restriction.value;

  const writerOf = writerReader(kernel);
  const resolves: VersionKey[] = [];
  for (const branch of given.resolves) {
    const kept = live === null ? null : versionRow(reach, live.row.id, branch, writerOf);
    if (kept === null || kept.live) {
      if (!judging) return refuse("branch_unknown");
      continue;
    }
    resolves.push(branch);
  }

  const read = readDocument(documentText);
  const blocking = read.findings.filter(
    (finding) =>
      !finding.repairable &&
      !(kind !== "replay" && finding.code === "core_field_missing" && RECORD_WRITTEN.includes(finding.key ?? "")),
  );
  if (read.fields === null || blocking.length > 0) return refuse("document_unreadable", { frontMatter: read.findings });
  const fields = read.fields;

  // The version the write starts from: the live one, or for a revision or a migration the base it names.
  let base: VersionRow | null = null;
  if (live !== null) {
    if ("base" in target) {
      base = versionRow(reach, live.row.id, target.base, writerOf);
      if (base === null && !judging) return refuse("base_unknown");
    }
    base ??= live.version;
  }
  const diverged = live !== null && base !== null && base.version !== live.version.version;

  // Held to the stamp of the version it starts from, so that work begun before a migration is kept as a branch.
  // canon:ws7h4n — Migrating a bundle to a new schema is an explicit, history-preserving rewrite
  // canon:343836 — A write over a stale base is never silently applied
  let stamp: SchemaStamp;
  if (base !== null && "migrateTo" in target) {
    const to = target.migrateTo;
    stamp = { type: type.name, version: to };
    const newer = Number.isSafeInteger(to) && to > base.stamp && declared.schema(stamp) !== null;
    if (!newer || fields.schema !== writeSchemaStamp(stamp)) return refuse("stamp_changed");
  } else if (base !== null) {
    stamp = { type: type.name, version: base.stamp };
    if (fields.schema !== writeSchemaStamp(stamp)) return refuse("stamp_changed");
  } else {
    const stated = parseSchemaStamp(fields.schema);
    const named =
      stated.ok && (stated.value.type === type.name || normalizeObjectType(stated.value.type) === type.name)
        ? { type: type.name, version: stated.value.version }
        : null;
    // A type's schema versions run 1, 2, 3, so the newest is as many as there are.
    stamp =
      named !== null && declared.schema(named) !== null ? named : { type: type.name, version: type.schemas.length };
  }

  // canon:xvg0vd — The store's recorded producing team governs
  // canon:vp9bes — A write that must name its producing team is never given a default
  // canon:n69qqm — Documents already written under a wrong team are not rewritten
  let team: string | null = live?.row.team ?? null;
  if (kind === "create" || kind === "revise" || kind === "migrate") {
    if (declared.team === null && !judging) return refuse("team_unreadable");
  }
  if (kind === "create") {
    const recorded = declared.team?.() ?? null;
    if (recorded !== null) team = recorded;
    else if (fields.group === undefined || fields.group === null || fields.group === "") {
      if (!judging) return refuse("team_unstated");
      team = null;
    } else {
      const stated = parseTeamSlug(fields.group);
      if (!stated.ok && !judging) return refuse("team_slug_malformed");
      team = stated.ok ? stated.value : String(fields.group);
    }
  }
  if (kind === "replay") team = typeof fields.group === "string" ? fields.group : null;

  const writer = given.writer;
  if (writer.writer === "mechanical" && declared.operation(hold.owner, writer.operation.name) !== writer.operation) {
    throw new TypeError("record: a mechanical write names an operation its own package declared");
  }
  const machine = declared.schema(stamp)?.machine;
  if (kind === "create" && writer.writer === "mechanical" && fields.current_state !== machine?.lowest && !judging) {
    return refuse("creation_not_lowest");
  }
  // canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
  // canon:7k1wtx — Accretive add
  if (
    live !== null &&
    kind !== "accrete" &&
    writer.writer === "authored" &&
    live.row.memberAuthored &&
    ctx.class !== "interface" &&
    !judging
  ) {
    return refuse("correction_unauthored");
  }

  let id: string;
  if (live !== null) id = live.row.id;
  else if ("create" in target) {
    const core = type.kind.form === "opaque" ? "0".repeat(16) : "0000";
    const placeholder = composeId(type.kind, target.year, core, target.slug);
    id = assigned ?? (placeholder.ok ? placeholder.value : `${type.kind.prefix}-${target.year}-${core}`);
  } else if ("replay" in target) {
    id = target.id;
  } else {
    throw new TypeError("record: a write names a target");
  }

  // canon:5mzwff — A replayed creation carries the past's bytes verbatim
  const baseFiles = base?.files ?? [];
  let finalText = documentText;
  if (kind !== "replay") {
    const baseText = base === null ? null : textReader(reach, id, base.files, new Map())(DOCUMENT);
    const baseFields = baseText === null ? null : readDocument(baseText).fields;
    finalText = writeComputed(attributeEntries(fields, baseFields, at, ctx.caller), read.body, {
      id,
      created: baseFields?.created === undefined ? second(at) : String(baseFields.created),
      at,
      team,
      openAnnotations: live === null ? 0 : pendingAnnotations(reach, id),
      reevalPending: live !== null && live.row.flagAt !== null,
    });
  }
  const texts = new Map(files.value.texts);
  texts.set(DOCUMENT, finalText);
  const finalDocument: HeldFile = Object.freeze({
    held: "inline",
    path: DOCUMENT,
    sha256: sha256(finalText),
    bytes: utf8Length(finalText),
  });
  // A creation is refused before it spends an id, so under its placeholder it leaves room for the longest.
  const growth = "create" in target && assigned === null && type.kind.form !== "opaque" ? ID_GROWTH : 0;
  if (finalDocument.bytes + growth > INLINE_MAX && !judging) return refuse("file_oversize", { paths: [DOCUMENT] });
  const givenHeld = files.value.held.map((file) => (file.path === DOCUMENT ? finalDocument : file));
  const newFiles = mergeFiles(baseFiles, givenHeld);
  const capture = given.capture ?? base?.capture ?? null;
  if (capture !== null && !judging && !newFiles.some((file) => file.path === capture && file.held === "large")) {
    return refuse("capture_unknown");
  }
  const captureMoved = base !== null && capture !== base.capture;
  // A migration captures nothing, so no reader is told of a newer capture by one.
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  const original = (held: readonly HeldFile[]) => held.find((file) => file.path === capture)?.sha256;
  if (kind === "migrate" && !judging && (captureMoved || original(newFiles) !== original(baseFiles))) {
    return refuse("capture_moved");
  }
  const replaces = live === null || base === null ? null : viewOf(reach, live.row, base, ctx.sight);
  const findings = kind === "replay" ? read.findings : readDocument(finalText).findings;
  const subject = subjectOf(
    id,
    type.name,
    stamp,
    writer,
    { by: ctx.caller, class: ctx.class },
    finalText,
    findings,
    newFiles,
    textReader(reach, id, newFiles, texts),
    replaces,
    (restrictedTo ?? restrictionOf(reach, id)) !== null,
  );

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  const revising = "follows" in target ? target : null;
  const follows = revising?.follows;
  const following =
    follows !== undefined &&
    followedIn(readReaches(hold), follows, revising?.until) !== null &&
    namesBundle(reach, id, baseFiles, follows);
  const lessened = following
    ? lessenedIn(newFiles, textReader(reach, id, newFiles, texts), textReader(reach, id, baseFiles, new Map()))
    : NONE;
  if (kind === "accrete" && replaces !== null && !judging) {
    const changed = notAccreted(replaces, subject, textReader(reach, id, replaces.files, new Map()));
    if (captureMoved && replaces.capture !== null) changed.push(replaces.capture);
    if (changed.length > 0) return refuse("not_accretive", { paths: changed });
  }
  if (!creating && !judging) {
    const undeclared = undeclaredChanges(subject, { captureMoved, lessened });
    if (undeclared.length > 0) return refuse("fields_undeclared", { fields: undeclared });
  }

  // A replayed creation's instants are the past's, carried verbatim, so the write's own instant judges nothing.
  // A live revision that enters a retired state, whose citers out of the caller's sight are flagged once it lands.
  const entered = subject.fields.current_state;
  const retiring =
    live !== null &&
    !diverged &&
    typeof entered === "string" &&
    entered !== live.view.state &&
    (declared.schema(stamp)?.machine.retired.some((state) => state === entered) ?? false);
  const own = ownContext(
    kernel,
    reach,
    id,
    kind === "replay" ? null : at,
    kind === "replay",
    creating,
    captureMoved,
    ctx,
    lessened,
  );
  const gate = runGate(kernel, reach.scope, subject, readerFor(kernel, reach, ctx.sight), own);
  const landingKind = diverged
    ? "diverged"
    : kind === "create"
      ? "created"
      : kind === "replay"
        ? "replayed"
        : kind === "accrete"
          ? "accreted"
          : kind === "migrate"
            ? "migrated"
            : "revised";
  return accept({
    landing: {
      id,
      type,
      row: live?.row ?? null,
      stamp: stamp.version,
      team,
      files: newFiles,
      capture,
      texts,
      subject,
      kind: landingKind,
      base: kind === "accrete" ? null : (base?.version ?? null),
      resolves,
      note: null,
      at,
      flagCleared: false,
      restrictedTo,
    },
    findings: gate,
    live: live?.version ?? null,
    retiring,
  });
}

/** The projects a creation's bundle has its sight restricted to, or `null` when there is none: those it asks for, and
 *  every one the bundles it was captured from are limited to. It asks only for a team-wide bundle, at its creation,
 *  each a project's id, named once, at least one, and each a project that opens it to its creator, or to which what it
 *  was captured from is limited already (`projectsAsked`), so that its creator can read what it made. A sight narrower
 *  than every project holds only projects; for one that is every project, the project reader says which ids are
 *  projects. */
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function restrictionOfCreation(
  kernel: Kernel,
  target: Promotion["target"],
  reach: Reach,
  ctx: CallContext,
): Outcome<
  readonly string[] | null,
  RestrictionMalformed | RestrictionMisplaced | RestrictionUnseen | RestrictionNotProject | ProjectsUnreadable
> {
  const sources = sourcesLimits(kernel, target, reach, ctx);
  const asked = restrictionAsked(kernel, target, reach, ctx, sources.ok ? sources.value : []);
  if (!asked.ok) return asked;
  if (!sources.ok) return sources;
  const all = [...new Set([...(asked.value ?? []), ...sources.value])];
  return accept(all.length === 0 ? null : Object.freeze(all));
}

// Every project the bundles a creation names as captured from are limited to, those the caller does not see among them,
// which nothing it is answered tells it.
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function sourcesLimits(
  kernel: Kernel,
  target: Promotion["target"],
  reach: Reach,
  ctx: CallContext,
): Outcome<readonly string[], RestrictionMalformed | RestrictionMisplaced | RestrictionUnseen> {
  const given: unknown = "create" in target ? target.capturedFrom : undefined;
  if (given === undefined) return accept([]);
  if (reach.project !== null) return refuse("restriction_misplaced");
  if (!Array.isArray(given)) return refuse("restriction_malformed");
  const elsewhere = TEAM_WIDE.filter((scope) => scope !== reach.scope).flatMap(
    (scope) => teamWideReach(kernel, scope) ?? [],
  );
  const limits: string[] = [];
  for (const source of given as readonly unknown[]) {
    if (typeof source !== "string") return refuse("restriction_malformed");
    const held = [reach, ...elsewhere].find((one) => bundleRow(one, source) !== null);
    const limit = held === undefined ? null : restrictionOf(held, source);
    if (held === undefined || !visible(kernel, ctx.sight, null, { bundle: source, to: limit }))
      return refuse("restriction_unseen");
    limits.push(...(limit ?? []));
  }
  return accept(limits);
}

function restrictionAsked(
  kernel: Kernel,
  target: Promotion["target"],
  reach: Reach,
  ctx: CallContext,
  brought: readonly string[],
): Outcome<
  readonly string[] | null,
  RestrictionMalformed | RestrictionMisplaced | RestrictionUnseen | RestrictionNotProject | ProjectsUnreadable
> {
  if (!("create" in target || "replay" in target) || target.restrictedTo === undefined) return accept(null);
  const made = kernel.declared.type("create" in target ? target.create : target.replay);
  const isOwn = made !== null && kernel.declared.ownWork.includes(made.type.kind.prefix);
  return projectsAsked(kernel, reach, ctx, target.restrictedTo, isOwn, brought);
}

/** The projects named, where they are a list of at least one, each a trimmed text and named once; or `null`. */
export function listedProjects(asked: unknown): readonly Id<string>[] | null {
  if (!Array.isArray(asked) || asked.length === 0) return null;
  const projects = asked as readonly unknown[];
  const named = (project: unknown): boolean =>
    typeof project === "string" && project.trim() === project && project !== "";
  return projects.every(named) && new Set(projects).size === projects.length
    ? (projects as readonly Id<string>[])
    : null;
}

/** The projects a team-wide bundle's sight is asked to be restricted to: a list of at least one, each named once and
 *  each one its caller sees, and has joined unless the restriction says whose own work the bundle is, since it would
 *  else close what is confided to its own caller; or why it can't be. One that the caller only reads may be named where
 *  what the bundle was captured from is limited to it (`brought`): it is limited so whether or not it is named, and
 *  who sees that material has joined another of its projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function projectsAsked(
  kernel: Kernel,
  reach: Reach,
  ctx: CallContext,
  asked: unknown,
  isOwn: boolean,
  brought: readonly string[] = [],
): Outcome<
  readonly Id<string>[],
  RestrictionMalformed | RestrictionMisplaced | RestrictionUnseen | RestrictionNotProject | ProjectsUnreadable
> {
  if (reach.project !== null) return refuse("restriction_misplaced");
  const ids = listedProjects(asked);
  if (ids === null) return refuse("restriction_malformed");
  const seen = ctx.sight.projects;
  const opens = isOwn ? seen : joinedOf(ctx.sight);
  if (seen !== "all" && opens !== "all") {
    const mayName = (project: Id<string>) =>
      opens.includes(project) || (seen.includes(project) && brought.includes(project));
    if (!ids.every(mayName)) return refuse("restriction_unseen");
  } else {
    const reader = kernel.declared.project;
    if (reader === null) return refuse("projects_unreadable");
    if (!ids.every((project) => reader(project) !== null)) return refuse("restriction_not_project");
  }
  return accept(Object.freeze([...ids]));
}

// Allocates a creation's id, or records a replayed creation's, once the gate has passed the write, so a refusal spends
// none; answers `null` for a write to a live bundle, whose id is its own.
// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:5dx1qg — A promotion lands whole or not at all
function assignId(
  hold: Hold,
  tx: Transaction,
  target: Promotion["target"],
): Outcome<string | null, IdUnallocated | IdHeld, PromoteDetail> {
  if ("create" in target) {
    const type = hold.typeOf(target.create);
    if (type === null) throw new TypeError("record: a prepared creation's type is its owner's");
    const allocated = allocateId(tx, type.kind, target.year, target.slug);
    return allocated.ok ? accept(allocated.value) : refuse("id_unallocated", { storeCode: allocated.code });
  }
  if ("replay" in target) {
    const type = hold.typeOf(target.replay);
    if (type === null) throw new TypeError("record: a prepared replay's type is its owner's");
    const recorded = recordId(tx, type.kind, target.id);
    if (recorded.ok) return accept(null);
    if (recorded.code === "id_spent") return refuse("id_held");
    throw new TypeError("record: a bound type's kind is declared");
  }
  return accept(null);
}

// canon:vnmq1y — Every change to a bundle goes through one write path
// canon:vvzh0h — A guarantee the store states is enforced by something the store controls
// canon:rbywqt — Where the gate runs
// canon:343836 — A write over a stale base is never silently applied
export function promote(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  write: Promotion,
): Outcome<Promoted | Diverged, PromoteCode, PromoteDetail> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  const judged = prepare(hold, reach, false, ctx, write, at, null);
  if (!judged.ok) return judged;
  if (anyError(judged.value.findings)) return refuse("checks_failed", { findings: judged.value.findings });
  const assigned = assignId(hold, tx, write.target);
  if (!assigned.ok) return assigned;
  const prepared = assigned.value === null ? judged : prepare(hold, reach, false, ctx, write, at, assigned.value);
  if (!prepared.ok || anyError(prepared.value.findings)) {
    throw new Error("record: a creation is judged alike under its placeholder and its allocated id");
  }
  const { landing, findings, live, retiring } = prepared.value;
  const version = land(hold, reach, ctx, landing);
  if (retiring) flagUnseenCiters(hold.kernel, reach, ctx, landing.id, landing.at);
  if (landing.kind === "diverged" && live !== null && landing.base !== null) {
    const writerOf = writerReader(hold.kernel);
    const base = versionRow(reach, landing.id, landing.base, writerOf);
    const branch = versionRow(reach, landing.id, version, writerOf);
    if (base === null || branch === null) throw new Error("record: a kept branch and its base are held");
    return accept(
      Object.freeze({
        landed: "diverged",
        bundle: landing.id as Id<string>,
        branch: version,
        live: live.version,
        divergence: divergenceOf(reach, landing.id, base, branch, live),
        at: landing.at,
      }),
    );
  }
  return accept(
    Object.freeze({
      landed: "promoted",
      bundle: landing.id as Id<string>,
      version,
      at: landing.at,
      files: landing.files,
      warnings: findings.filter((finding) => finding.severity === "warning"),
    }),
  );
}

// canon:rbywqt — Where the gate runs
// canon:2psv4g — There is one check codebase
export function judge(
  given: RecordHold,
  ctx: CallContext,
  write: Promotion,
): Outcome<
  readonly Finding[],
  BundleUnknown | TypeNotOwned | DocumentMissing | DocumentUnreadable | StampChanged | RestrictionCode
> {
  const hold = Hold.of(given);
  const reach = readReach(hold);
  if (reach === null) return refuse("bundle_unknown");
  const prepared = prepare(hold, reach, true, ctx, write, instantAt(hold.kernel.clock.now(), "millisecond"), null);
  if (!prepared.ok) {
    const code = prepared.code;
    if (
      code === "bundle_unknown" ||
      code === "type_not_owned" ||
      code === "document_missing" ||
      code === "stamp_changed" ||
      code === "restriction_malformed" ||
      code === "restriction_misplaced" ||
      code === "restriction_unseen" ||
      code === "restriction_not_project" ||
      code === "projects_unreadable" ||
      code === "replay_unsighted"
    ) {
      return refuse(code);
    }
    if (code === "document_unreadable") return refuse(code);
    throw new Error(`record: judging passes over ${code}`);
  }
  return accept(prepared.value.findings);
}

// canon:ytjr6q — The divergence classifier has one implementation
export function classifyDivergence(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  branch: VersionKey,
): Outcome<Divergence, BundleUnknown | BranchUnknown> {
  const hold = Hold.of(given);
  const reach = readReach(hold);
  const live = reach === null ? null : liveOf(hold, reach, ctx, bundle);
  if (reach === null || live === null) return refuse("bundle_unknown");
  const writerOf = writerReader(hold.kernel);
  const kept = versionRow(reach, bundle, branch, writerOf);
  if (kept === null || kept.live || kept.base === null) return refuse("branch_unknown");
  const base = versionRow(reach, bundle, kept.base, writerOf);
  // A base an expunging removed says nothing of what either side kept of it, so each is taken to have changed every
  // file.
  return accept(divergenceOf(reach, bundle, base ?? { ...kept, files: [] }, kept, live.version));
}

/** A write made by the record itself on a live bundle (a state change, a re-evaluation or a withdrawal of edges), ready
 *  to land with what the gate found; or refused with an error the gate found, or because the document would be too
 *  large. The fields it writes are made from the held ones and the write's one instant. It is authored and the checks
 *  read the record in the caller's sight, unless told otherwise. `original` puts another file in the place of the
 *  captured one, whose path is `gone`, which no operation declares that it may. */
// canon:q7cwva — A promotion's instant is the real time of the write
export function prepareOwnWrite(
  hold: Hold,
  reach: Reach,
  ctx: CallContext,
  live: Live,
  fieldsOf: (fields: FrontMatterFields, at: Instant) => FrontMatterFields,
  kind: "state_changed" | "reevaluated" | "revised",
  note: string | null,
  writer: Writer = AUTHORED,
  sight: Sight | null = ctx.sight,
  original: { readonly gone: string; readonly file: LargeFile } | null = null,
): Outcome<
  { readonly landing: Landing; readonly findings: readonly Finding[] },
  ChecksFailed,
  { readonly findings: readonly Finding[] }
> {
  const kernel = hold.kernel;
  const type = hold.typeOf(live.row.type);
  if (type === null) throw new Error("record: the bundle's type is its owner's");
  const at = instantAt(kernel.clock.now(), "millisecond");
  const fields = fieldsOf(live.view.fields, at);
  const text = writeComputed(fields, live.view.body, {
    id: live.row.id,
    created: String(live.view.fields.created ?? second(at)),
    at,
    team: live.row.team,
    openAnnotations: pendingAnnotations(reach, live.row.id),
    reevalPending: kind === "reevaluated" ? false : live.row.flagAt !== null,
  });
  const documentFile: HeldFile = Object.freeze({
    held: "inline",
    path: DOCUMENT,
    sha256: sha256(text),
    bytes: utf8Length(text),
  });
  if (documentFile.bytes > INLINE_MAX) {
    const oversize = findingOf(OWN_WRITE, { code: "document_oversize", severity: "error", path: DOCUMENT });
    return refuse("checks_failed", { findings: [oversize] });
  }
  const staying = live.version.files.filter((file) => file.path !== original?.gone);
  const files = mergeFiles(staying, original === null ? [documentFile] : [documentFile, original.file]);
  const texts = new Map([[DOCUMENT, text]]);
  const stamp: SchemaStamp = { type: type.name, version: live.row.stamp };
  const subject = subjectOf(
    live.row.id,
    type.name,
    stamp,
    writer,
    { by: ctx.caller, class: ctx.class },
    text,
    readDocument(text).findings,
    files,
    textReader(reach, live.row.id, files, texts),
    live.view,
    live.view.restrictedTo !== null,
  );
  const replaced = original === null ? NONE : new Set([original.gone, original.file.path]);
  const own = ownContext(kernel, reach, live.row.id, at, false, false, false, ctx, replaced);
  const findings = runGate(kernel, reach.scope, subject, readerFor(kernel, reach, sight), own);
  if (anyError(findings)) return refuse("checks_failed", { findings });
  return accept({
    landing: {
      id: live.row.id,
      type,
      row: live.row,
      stamp: live.row.stamp,
      team: live.row.team,
      files,
      capture: original === null ? live.version.capture : original.file.path,
      texts,
      subject,
      kind,
      base: live.version.version,
      resolves: [],
      note,
      at,
      flagCleared: kind === "reevaluated",
      restrictedTo: null,
    },
    findings,
  });
}
