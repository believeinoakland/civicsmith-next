// A projector: one consumer's reads across the scopes it was opened on, of what changed, what a purge cleared and what
// an expunging removed, of a live bundle's state surface, and of a bundle as one of its versions held it.
import { type Id, type ObjectTypeName, type Outcome, readDocument } from "@civicsmith/kernel-grammar";
import { projectorScopes } from "@civicsmith/kernel-record-declared";
import { type Scope, sql, tombstones } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  BundleView,
  Projected,
  Projector,
  ProjectorPlace,
  ProjectorPosition,
  StateName,
  VersionKey,
  VersionUnknown,
  VersionView,
} from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { changesHeld, pageOf } from "./reads.ts";
import {
  bundleRow,
  DOCUMENT,
  deletedType,
  edgesIn,
  query,
  type Reach,
  restrictionOf,
  textOf,
  versionRow,
} from "./rows.ts";
import { PURGED, RECORD_PACKAGE, VERSIONS } from "./tables.ts";
import { viewIn, writerReader } from "./write.ts";

/** The kernel a projector reads through and the reach of the record's handle on the place, or throws for a place the
 *  projector does not read. */
function reading(given: Projector, place: ProjectorPlace): { readonly kernel: Kernel; readonly reach: Reach } {
  const scopes = projectorScopes(given);
  const project = "project" in place ? place.project : null;
  const scope: Scope = "project" in place ? "project" : place.scope;
  if (project !== null && (typeof project !== "string" || project === ""))
    throw new TypeError("record: a project's id is a non-empty string");
  if (!scopes.includes(scope)) throw new TypeError(`record: the projector was not opened on the ${scope} scope`);
  const kernel = Kernel.of(given);
  const store = kernel.handleOn(scope, project);
  if (store === null) throw new TypeError(`record: the projector names no place bound in the ${scope} scope`);
  return { kernel, reach: { store, scope, project, tx: null } };
}

/** Where a projector stands in each of the three orders a place is read by. */
type Standing = { readonly purged: number; readonly expunged: number; readonly changes: number };

function standingAt(position: ProjectorPosition | null): Standing {
  if (position === null) return { purged: 0, expunged: 0, changes: 0 };
  const read = /^(\d{1,15})\.(\d{1,15})\.(\d{1,15})$/.exec(position);
  if (read === null) throw new TypeError("record: a projector's position is one it was given");
  return { purged: Number(read[1]), expunged: Number(read[2]), changes: Number(read[3]) };
}

const positionAt = (at: Standing): ProjectorPosition =>
  `${at.purged}.${at.expunged}.${at.changes}` as ProjectorPosition;

// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:0c6kn6 — Purge
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function projectedChanges(
  given: Projector,
  place: ProjectorPlace,
  after: ProjectorPosition | null,
  limit: number,
): { readonly happened: readonly Projected[]; readonly next: ProjectorPosition | null } {
  const { kernel, reach } = reading(given, place);
  const from = standingAt(after);
  const size = pageOf(limit);
  const happened: Projected[] = [];
  let { purged, expunged, changes } = from;
  // A bundle whose versions are still held lost its row to an expunging, which its tombstone tells, not to a purge.
  for (const row of query(
    reach,
    sql`SELECT p.position AS position, p.bundle AS bundle FROM ${PURGED} AS p WHERE p.position > ${purged} AND p.project IS ${reach.project} AND NOT EXISTS (SELECT 1 FROM ${VERSIONS} AS v WHERE v.bundle = p.bundle) ORDER BY p.position LIMIT ${size}`,
  )) {
    happened.push(Object.freeze({ happened: "purged", bundle: String(row.bundle) as Id<string> }));
    purged = Number(row.position);
  }
  const removed = tombstones(reach.store, expunged, size - happened.length);
  for (const { owner, table, key } of removed.tombstones) {
    // A version cut is named by its own key alone (`cutIn`), which begins with its bundle's id.
    const cut = owner === RECORD_PACKAGE.name && table === VERSIONS.name && key.bundle === undefined;
    const named = cut ? { bundle: String(key.version).replace(/#\d+$/, ""), ...key } : key;
    happened.push(Object.freeze({ happened: "expunged", owner, table, key: named }));
  }
  expunged = removed.next;
  for (const change of changesHeld(kernel, reach, changes, size - happened.length)) {
    happened.push(Object.freeze({ happened: "changed", change }));
    changes = change.position;
  }
  return { happened, next: happened.length === 0 ? after : positionAt({ purged, expunged, changes }) };
}

// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
export function projectedBundle(
  given: Projector,
  place: ProjectorPlace,
  bundle: Id<string>,
): Outcome<BundleView, BundleUnknown> {
  const { kernel, reach } = reading(given, place);
  const view = viewIn(kernel, reach, bundle, null);
  return view === null ? refuse("bundle_unknown") : accept(view);
}

// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
export function projectedVersion(
  given: Projector,
  place: ProjectorPlace,
  bundle: Id<string>,
  version: VersionKey,
): Outcome<VersionView, BundleUnknown | VersionUnknown> {
  const { kernel, reach } = reading(given, place);
  // A deleted bundle keeps its history, so what it held is read as a live one's is.
  const type = bundleRow(reach, bundle)?.type ?? deletedType(reach, bundle);
  if (type === null) return refuse("bundle_unknown");
  const held = versionRow(reach, bundle, version, writerReader(kernel));
  const file = held?.files.find((one) => one.path === DOCUMENT);
  const text = file === undefined ? null : textOf(reach, bundle, file.sha256);
  if (held === null || text === null) return refuse("version_unknown");
  const { fields, body } = readDocument(text);
  const state = fields?.current_state;
  return accept(
    Object.freeze({
      id: bundle,
      type: type as ObjectTypeName,
      project: held.project as Id<string> | null,
      version: held.version,
      stamp: Object.freeze({ type: type as ObjectTypeName, version: held.stamp }),
      state: typeof state === "string" ? (state as StateName) : null,
      becameLive: held.live,
      writer: held.writer,
      by: held.by,
      class: held.class,
      at: held.at,
      fields: fields ?? {},
      body,
      edges: edgesIn(fields ?? {}).edges,
      files: held.files,
      capture: held.capture,
      restrictedTo: restrictionOf(reach, bundle),
    }),
  );
}
