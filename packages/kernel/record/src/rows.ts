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
import type { CallerClass, Sight } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type PackageName,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { BundleView, Edge, EdgeKind, EdgeStatus, HeldFile, StateName, VersionKey, Writer } from "../contract.ts";
import type { Place } from "./kernel.ts";
import { BUNDLES, DELETIONS, RESTRICTIONS, TEXTS, VERSIONS } from "./tables.ts";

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
  readonly resolves: readonly VersionKey[];
  readonly order: number;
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
    resolves: JSON.parse(String(row.resolves)) as VersionKey[],
    order: Number(row.write_order),
  };
}

/** Every version of the bundle, oldest first. */
export function versionRows(reach: Reach, bundle: string, writerOf: WriterReader): readonly VersionRow[] {
  return query(
    reach,
    sql`SELECT * FROM ${VERSIONS} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY write_order`,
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

/** The projects a bundle's sight is restricted to, as a stored list reads (`null` for none, or for a value that is
 *  no list, which the record never writes). */
export function restrictionIn(stored: unknown): readonly Id<string>[] | null {
  if (stored === null || stored === undefined) return null;
  const projects: unknown = JSON.parse(String(stored));
  if (!Array.isArray(projects)) throw new Error("record: a held restriction is a list");
  return Object.freeze(projects.map((project) => String(project) as Id<string>));
}

/** The projects the bundle's sight is restricted to where the reach is, or `null` when it is not restricted. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function restrictionOf(reach: Reach, bundle: string): readonly Id<string>[] | null {
  const [row] = query(
    reach,
    sql`SELECT projects FROM ${RESTRICTIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}`,
  );
  return restrictionIn(row?.projects);
}

/** Whether a gated deletion removed the bundle where the reach is. */
export function deleted(reach: Reach, bundle: string): boolean {
  return (
    query(reach, sql`SELECT 1 AS held FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}`)
      .length > 0
  );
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

/** The live row's view, read from the version given (the live one when none is) and its document. */
export function viewOf(reach: Reach, bundle: BundleRow, version: VersionRow): BundleView {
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
    openAnnotations: bundle.openAnnotations,
    restrictedTo: restrictionOf(reach, bundle.id),
  });
}

/** Whether a caller of that sight may see a bundle recorded under the project (`null` for team-wide material, which
 *  every caller sees, unless its sight is restricted to named projects: then only a caller who sees one of them). A
 *  project the caller sees only as a skeleton is out of sight here: the record holds no skeleton material. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function visible(sight: Sight, project: string | null, restrictedTo: readonly string[] | null = null): boolean {
  if (sight.projects === "all") return true;
  const seen = sight.projects;
  if (project !== null) return seen.includes(project as Id<string>);
  return restrictedTo === null || restrictedTo.some((one) => seen.includes(one as Id<string>));
}
