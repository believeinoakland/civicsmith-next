// Reading the record's own rows: a bundle's live row, its versions and their texts, and the views made from them.
// Every statement reads through the record's handle in one scope, keyed by the project that handle is on.
import {
  type Id,
  type Instant,
  type ObjectTypeName,
  type ReadDocument,
  readDocument,
  type SchemaStamp,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import { type CallerClass, joinedOf, type Sight } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type PackageName,
  type Row,
  read,
  run,
  type SqlValue,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { BundleView, Edge, EdgeKind, EdgeStatus, HeldFile, StateName, VersionKey, Writer } from "../contract.ts";
import type { Kernel, Place } from "./kernel.ts";
import { BUNDLES, DELETIONS, RELEASES, RESTRICTIONS, TEXTS, VERSIONS } from "./tables.ts";

/** The path of a bundle's document. */
export const DOCUMENT = "bundle.md";

/** A place, and the transaction a write reads through there (`null` outside a write). */
export type Reach = Place & { readonly tx: Transaction | null };

/** Runs a statement that only reads, through the write's transaction where there is one; a refusal is a defect of the
 *  record's own statements and throws. */
export function query(reach: Reach, statement: Statement): readonly Row[] {
  const outcome = reach.tx === null ? read(reach.store, statement) : run(reach.tx, statement);
  if (!outcome.ok) throw new Error(`record: its own statement is refused (${outcome.code})`);
  return outcome.value;
}

/** Which edges mechanical writes alone had made when notes of the bundle were last cut: the number of the version live
 *  then, and their places among its edges. */
export type MachineEdges = { readonly version: number; readonly places: readonly number[] };

/** A bundle's live row. */
export type BundleRow = {
  readonly id: Id<string>;
  readonly project: string | null;
  readonly owner: PackageName;
  readonly type: ObjectTypeName;
  readonly stamp: number;
  readonly state: string;
  readonly version: VersionKey;
  readonly versions: number;
  readonly team: string | null;
  readonly memberAuthored: boolean;
  readonly openAnnotations: number;
  readonly machineEdges: MachineEdges | null;
  readonly flagAt: Instant | null;
  readonly flagCause: string | null;
  readonly flagSource: string | null;
};

const text = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));

function bundleOf(row: Row): BundleRow {
  return {
    id: String(row.id) as Id<string>,
    project: text(row.project),
    owner: String(row.owner) as PackageName,
    type: String(row.type) as ObjectTypeName,
    stamp: Number(row.stamp),
    state: String(row.state),
    version: String(row.version) as VersionKey,
    versions: Number(row.versions),
    team: text(row.team),
    memberAuthored: Number(row.member_authored) === 1,
    openAnnotations: Number(row.open_annotations),
    machineEdges: JSON.parse(text(row.machine_edges) ?? "null") as MachineEdges | null,
    flagAt: text(row.flag_at) as Instant | null,
    flagCause: text(row.flag_cause),
    flagSource: text(row.flag_source),
  };
}

/** The live row of the bundle where the reach is, or `null`. */
export function bundleRow(reach: Reach, id: string): BundleRow | null {
  const [row] = query(reach, sql`SELECT * FROM ${BUNDLES} WHERE id = ${id} AND project IS ${reach.project}`);
  return row === undefined ? null : bundleOf(row);
}

/** Every live row where the reach is, the condition given added. */
export function bundleRows(reach: Reach, statement: Statement): readonly BundleRow[] {
  return query(reach, statement).map(bundleOf);
}

/** One version of a bundle, as its history holds it. */
export type VersionRow = {
  readonly bundle: Id<string>;
  readonly project: string | null;
  readonly version: VersionKey;
  readonly seq: number;
  readonly base: VersionKey | null;
  readonly kind: string;
  readonly live: boolean;
  readonly writer: Writer;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly at: Instant;
  readonly stamp: number;
  readonly files: readonly HeldFile[];
  readonly capture: string | null;
  readonly resolves: readonly VersionKey[];
};

/** How a version's writer is kept: `authored`, or the operation's owner and name. */
export type StoredWriter = { readonly writer: string; readonly operation: string | null };

/** Rebuilds the writer a version names. The operation is the one its owner declared under that name, if the kernel
 *  still holds it; the record keeps no operation it was not given. */
export type WriterReader = (stored: StoredWriter) => Writer;

function versionOf(row: Row, writerOf: WriterReader): VersionRow {
  return {
    bundle: String(row.bundle) as Id<string>,
    project: text(row.project),
    version: String(row.version) as VersionKey,
    seq: Number(row.seq),
    base: text(row.base) as VersionKey | null,
    kind: String(row.kind),
    live: Number(row.live) === 1,
    writer: writerOf({ writer: String(row.writer), operation: text(row.operation) }),
    by: String(row.by_actor) as Actor,
    class: String(row.class) as CallerClass,
    at: String(row.at) as Instant,
    stamp: Number(row.stamp),
    files: JSON.parse(String(row.files)) as HeldFile[],
    capture: text(row.capture),
    resolves: JSON.parse(String(row.resolves)) as VersionKey[],
  };
}

/** Every version of the bundle, oldest first: by the number each was given when it was written, since a version cut
 *  (`cutEdgeNotes`) is a row added later. */
export function versionRows(reach: Reach, bundle: string, writerOf: WriterReader): readonly VersionRow[] {
  return query(
    reach,
    sql`SELECT * FROM ${VERSIONS} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY seq`,
  ).map((row) => versionOf(row, writerOf));
}

/** The version of that key, or `null`. */
export function versionRow(reach: Reach, bundle: string, version: string, writerOf: WriterReader): VersionRow | null {
  const [row] = query(
    reach,
    sql`SELECT * FROM ${VERSIONS} WHERE bundle = ${bundle} AND version = ${version} AND project IS ${reach.project}`,
  );
  return row === undefined ? null : versionOf(row, writerOf);
}

/** The text an inline file of the bundle holds under that digest, or `null`. */
export function textOf(reach: Reach, bundle: string, sha256: Sha256Hex): string | null {
  const [row] = query(reach, sql`SELECT text FROM ${TEXTS} WHERE bundle = ${bundle} AND sha256 = ${sha256}`);
  return row === undefined ? null : String(row.text);
}

/** Whether a text among the version's files names the bundle of that id, a longer id that holds it being another. */
export function namesBundle(reach: Reach, bundle: string, files: readonly HeldFile[], id: Id<string>): boolean {
  const named = new RegExp(`(?<![\\w-])${id}(?![\\w-])`, "u");
  return files.some((file) => file.held === "inline" && named.test(textOf(reach, bundle, file.sha256) ?? ""));
}

/** The projects a bundle's sight is restricted to, as a stored list reads (`null` for none, or for a value that is
 *  no list, which the record never writes). */
export function restrictionIn(stored: unknown): readonly Id<string>[] | null {
  if (stored === null || stored === undefined) return null;
  const projects: unknown = JSON.parse(String(stored));
  if (!Array.isArray(projects)) throw new Error("record: a held restriction is a list");
  return Object.freeze(projects.map((project) => String(project) as Id<string>));
}

/** The projects the bundle's sight is restricted to where the reach is, or `null` when it is not restricted or its
 *  restriction was released. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function restrictionOf(reach: Reach, bundle: string): readonly Id<string>[] | null {
  const [row] = query(
    reach,
    statement`SELECT r.projects FROM ${RESTRICTIONS} AS r WHERE r.bundle = ${bundle} AND r.project IS ${reach.project} AND ${STANDS}`,
  );
  return restrictionIn(row?.projects);
}

/** Every project the bundle's sight was ever restricted to, those a widening added included, whether or not it was released since, or `null` when it
 *  never was. */
export function restrictionHeld(reach: Reach, bundle: string): readonly Id<string>[] | null {
  const rows = query(
    reach,
    sql`SELECT projects FROM ${RESTRICTIONS} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY turn`,
  );
  if (rows.length === 0) return null;
  return Object.freeze([...new Set(rows.flatMap((row) => restrictionIn(row.projects) ?? []))]);
}

/** How many times the bundle was restricted where the reach is, each widening counted: the number its last row carries. */
export function restrictionTurn(reach: Reach, bundle: string): number {
  const [row] = query(reach, sql`SELECT max(turn) AS turn FROM ${RESTRICTIONS} WHERE bundle = ${bundle}`);
  return Number(row?.turn ?? 0);
}

/** What the feed names a restriction, a widening or a release by: the live version, and the turn where it is not the first, since
 *  one version may be released more than once. */
export const turnEntry = (version: string, turn: number): string => (turn === 1 ? version : `${version}@${turn}`);

/** The projects of a restriction a caller of that sight is shown: those it sees (every one, to a caller who sees every
 *  project, or to the record's own reads, which pass no sight), so that a restriction names no project out of its
 *  sight. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function shownTo(sight: Sight | null, restrictedTo: readonly Id<string>[] | null): readonly Id<string>[] | null {
  if (restrictedTo === null || sight === null || sight.projects === "all") return restrictedTo;
  const seen = sight.projects;
  return Object.freeze(restrictedTo.filter((project) => seen.includes(project)));
}

/** What a statement binds or names: a table of the record's own, or a value. */
type Part = TableDeclaration | SqlValue;

/** A piece of a statement, its text around what it binds, set into a statement by `statement`. Its text is the
 *  record's own, never a caller's. */
export class Fragment {
  readonly text: readonly string[];
  readonly parts: readonly Part[];

  constructor(text: readonly string[], parts: readonly Part[]) {
    this.text = text;
    this.parts = parts;
  }
}

// Each fragment interpolated, set in as its text and parts.
function joined(text: TemplateStringsArray, parts: readonly (Part | Fragment)[]): Fragment {
  const pieces: string[] = [text[0] ?? ""];
  const bound: Part[] = [];
  const append = (piece: string): void => {
    pieces[pieces.length - 1] = `${pieces[pieces.length - 1] ?? ""}${piece}`;
  };
  parts.forEach((part, i) => {
    if (part instanceof Fragment) {
      append(part.text[0] ?? "");
      part.parts.forEach((inner, j) => {
        bound.push(inner);
        pieces.push(part.text[j + 1] ?? "");
      });
    } else {
      bound.push(part);
      pieces.push("");
    }
    append(text[i + 1] ?? "");
  });
  return new Fragment(pieces, bound);
}

/** A piece of a statement, each fragment interpolated set in. */
const fragment = (text: TemplateStringsArray, ...parts: readonly (Part | Fragment)[]): Fragment => joined(text, parts);

/** Builds a statement through the store's `sql`, each fragment interpolated set in as its text and parts. */
export function statement(text: TemplateStringsArray, ...parts: readonly (Part | Fragment)[]): Statement {
  const { text: pieces, parts: bound } = joined(text, parts);
  return sql(Object.assign([...pieces], { raw: [...pieces] }) as unknown as TemplateStringsArray, ...bound);
}

/** The condition that a row `r` of the restrictions stands: it is its bundle's last, and was not released. The one
 *  place it is told. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const STANDS = fragment`NOT EXISTS (SELECT 1 FROM ${RELEASES} AS l WHERE l.bundle = r.bundle AND l.turn = r.turn) AND NOT EXISTS (SELECT 1 FROM ${RESTRICTIONS} AS n WHERE n.bundle = r.bundle AND n.turn > r.turn)`;

/** The bundle columns a sight condition is written against. */
export type BundleColumn = "f.bundle" | "b.id" | "e.source";

/** The condition, for a statement's `WHERE`, that a team-wide bundle named by the column is in the sight given: no
 *  restriction holds it, or its restriction was released, or the sight holds every project, or one of its projects and
 *  keeps none of them away. A project that the sight only reads opens the bundles alone whose id has one of the prefixes
 *  given, those of own work (`Declared.ownWork`): any other's restriction is a confidence. A `null` sight is the record's
 *  own read, which every bundle is in, whatever the prefixes. Applied in the statement itself, so a page, its limit and
 *  its offset count only what the caller may see. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function inSight(ownWork: readonly string[], sight: Sight | null, column: BundleColumn): Fragment {
  const { every, seen } = seenBy(sight);
  const reads = fragment`j.value IN (SELECT value FROM json_each(${seen}))`;
  const lets =
    sight === null || (sight.readsOnly ?? []).length === 0
      ? reads
      : fragment`(j.value IN (SELECT value FROM json_each(${JSON.stringify(joinedOf(sight))})) OR (substr(r.bundle, 1, instr(r.bundle, '-') - 1) IN (SELECT value FROM json_each(${JSON.stringify(ownWork)})) AND ${reads}))`;
  const kept = JSON.stringify(sight?.keptAway ?? []);
  const bundle = new Fragment([column], []);
  return fragment`(${every} = 1 OR NOT EXISTS (SELECT 1 FROM ${RESTRICTIONS} AS r WHERE r.bundle = ${bundle} AND ${STANDS} AND (NOT EXISTS (SELECT 1 FROM json_each(r.projects) AS j WHERE ${lets}) OR EXISTS (SELECT 1 FROM json_each(r.projects) AS j WHERE j.value IN (SELECT value FROM json_each(${kept}))))))`;
}

/** Whether the sight holds every project, as a statement binds it, and the projects of any other. */
const seenBy = (sight: Sight | null): { readonly every: 0 | 1; readonly seen: string } =>
  sight === null || sight.projects === "all"
    ? { every: 1, seen: "[]" }
    : { every: 0, seen: JSON.stringify(sight.projects) };

/** The condition that a change `f` of the feed, where it widened a restriction, added a project the sight sees. To any
 *  other reader it would tell that there is a project they don't see. */
// canon:m3nb22 — A count is a disclosure
export function widenedInSight(sight: Sight | null): Fragment {
  const { every, seen } = seenBy(sight);
  return fragment`(${every} = 1 OR f.change <> 'widened' OR EXISTS (SELECT 1 FROM ${RESTRICTIONS} AS w, json_each(w.added) AS j WHERE w.bundle = f.bundle AND f.entry = f.version || '@' || w.turn AND j.value IN (SELECT value FROM json_each(${seen}))))`;
}

/** Whether a gated deletion removed the bundle where the reach is. */
export function deleted(reach: Reach, bundle: string): boolean {
  return (
    query(reach, sql`SELECT 1 AS held FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}`)
      .length > 0
  );
}

/** The type of a bundle a gated deletion removed where the reach is, or `null`. */
export function deletedType(reach: Reach, bundle: string): string | null {
  const [row] = query(
    reach,
    sql`SELECT type FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}`,
  );
  return row === undefined ? null : String(row.type);
}

const STATUSES: readonly string[] = ["proposed", "confirmed", "severed"];

const isMap = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The edges a document's `references` field holds, and whether any entry is not an edge. An absent or `null` field
 *  holds none. */
// canon:b09rhd — Every relationship is an edge with a kind, a target, a status and a note
export function edgesIn(fields: Readonly<Record<string, unknown>>): {
  readonly edges: readonly Edge[];
  readonly malformed: boolean;
} {
  const given = fields.references;
  if (given === undefined || given === null) return { edges: [], malformed: false };
  if (!Array.isArray(given)) return { edges: [], malformed: true };
  const edges: Edge[] = [];
  let malformed = false;
  for (const entry of given as readonly unknown[]) {
    const note = isMap(entry) ? (entry.note ?? "") : null;
    if (
      !isMap(entry) ||
      typeof entry.kind !== "string" ||
      typeof entry.target !== "string" ||
      entry.target === "" ||
      typeof entry.status !== "string" ||
      !STATUSES.includes(entry.status) ||
      typeof note !== "string"
    ) {
      malformed = true;
      continue;
    }
    edges.push({
      kind: entry.kind as EdgeKind,
      target: entry.target as Id<string>,
      status: entry.status as EdgeStatus,
      note,
    });
  }
  return { edges, malformed };
}

/** The live row's view, read from the version given (the live one when none is) and its document, its restriction
 *  shown as the sight given is shown it. */
export function viewOf(reach: Reach, bundle: BundleRow, version: VersionRow, sight: Sight | null): BundleView {
  const documentFile = version.files.find((file) => file.path === DOCUMENT);
  const documentText = documentFile === undefined ? null : textOf(reach, bundle.id, documentFile.sha256);
  const parsed: ReadDocument =
    documentText === null ? { fields: null, findings: [], body: "" } : readDocument(documentText);
  const fields = parsed.fields ?? {};
  const state = typeof fields.current_state === "string" ? fields.current_state : bundle.state;
  const stamp: SchemaStamp = { type: bundle.type, version: version.stamp };
  return Object.freeze({
    id: bundle.id,
    type: bundle.type,
    stamp,
    state: state as StateName,
    project: bundle.project as Id<string> | null,
    version: version.version,
    promotedAt: version.at,
    fields,
    body: parsed.body,
    edges: edgesIn(fields).edges,
    files: version.files,
    capture: version.capture,
    openAnnotations: bundle.openAnnotations,
    restrictedTo: shownTo(sight, restrictionOf(reach, bundle.id)),
  });
}

/** Whether a caller of that sight sees the scope that a place is: the project it is on, or a team-wide one (`null`),
 *  which every caller sees. It says nothing of any one bundle there, which `visible` judges. A project the caller sees
 *  only as a skeleton is out of sight here: the record holds no skeleton material. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export const seesScope = ({ projects }: Sight, project: string | null): boolean =>
  projects === "all" || project === null || projects.includes(project as Id<string>);

/** Whether a limit of a bundle with that id says whose work it is, and not to whom it was confided: every type declared
 *  of its kind says so. One of a kind that no type is of confides. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function isOwnWork(kernel: Kernel, bundle: string): boolean {
  const end = bundle.indexOf("-");
  return end > 0 && kernel.declared.ownWork.includes(bundle.slice(0, end));
}

/** Whether a sight lets in who holds it where that bundle is limited to those projects: it holds one of them, in which,
 *  where the limit is a confidence, the caller takes part and doesn't only read; and the material of none is kept away
 *  from it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function letsIn(kernel: Kernel, sight: Sight, bundle: string, to: readonly string[]): boolean {
  if (sight.projects === "all") return true;
  const opens = isOwnWork(kernel, bundle) ? sight.projects : joinedOf(sight);
  const kept = sight.keptAway ?? [];
  const named = (projects: readonly string[]): boolean => to.some((one) => projects.includes(one));
  return (opens === "all" || named(opens)) && !named(kept);
}

/** To which projects a bundle is limited, `null` for none. */
export type Limit = { readonly bundle: string; readonly to: readonly string[] | null };

/** Whether a caller of that sight may see a bundle recorded under the project (`null` for team-wide material, which
 *  every caller sees, unless it is limited to named projects and not released: then only a caller whom its limit lets
 *  in). Used for one bundle at a time; a page applies `inSight` in its statement. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const visible = (kernel: Kernel, sight: Sight, project: string | null, { bundle, to }: Limit): boolean =>
  seesScope(sight, project) && (project !== null || to === null || letsIn(kernel, sight, bundle, to));

/** The same of a bundle where the reach is, by the limit it has there now, or had as a gated deletion removed it. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const seesAt = (kernel: Kernel, reach: Reach, sight: Sight, bundle: string): boolean =>
  visible(kernel, sight, reach.project, { bundle, to: restrictionOf(reach, bundle) });
