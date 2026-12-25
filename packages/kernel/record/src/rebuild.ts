// What the record does over its own tables once a team's copy is put back: the edges are read again from each live
// bundle's document, and the bundles a gated deletion removed are noted again from the deletion record, so that a purge
// of one is still seen; and a feed whose key the copy did not carry is given one. Each call takes one place, a scope or a project's, a batch of bundles at a time.
import { type Id, readDocument } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type EveryScopeStores,
  type OwnerRebuild,
  parseActor,
  projectStore,
  type Randomness,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { VersionKey } from "../contract.ts";
import { TEAM_WIDE } from "./edges.ts";
import type { Place } from "./kernel.ts";
import { accept } from "./outcome.ts";
import { restartFeed } from "./positions.ts";
import { DOCUMENT, edgesIn, query, textOf, versionRow } from "./rows.ts";
import { BUNDLES, DELETIONS, EDGES, RECORD_PACKAGE, REMOVED } from "./tables.ts";
import { AUTHORED, write, writeEdges } from "./write.ts";

/** How many bundles one call reads. */
const BATCH = 100;

const PRODUCED_BY = { component: RECORD_PACKAGE.name, version: "0.1.0" } as const;

/** The record as the actor of what no member does, which no member's handle can spell. */
const SYSTEM: Actor = (() => {
  const named = parseActor(RECORD_PACKAGE.name);
  if (!named.ok) throw new TypeError("record: its own name is no actor");
  return named.value;
})();

function placesOf(stores: EveryScopeStores, projects: readonly Id<string>[]): readonly Place[] {
  const teamWide = TEAM_WIDE.map((scope) => ({ store: stores[scope as "head"], scope, project: null }));
  const own = [...projects].sort().map((project) => ({
    store: projectStore(stores.project, project),
    scope: "project" as const,
    project,
  }));
  return [...teamWide, ...own];
}

const placeName = ({ scope, project }: Place): string => project ?? scope;

/** Rebuilds the edges of the next bundles of a place, and answers the last of them, or `null` once none is left. */
function rebuildPlace(place: Place, after: string, randomness: Randomness): string | null {
  let last: string | null = null;
  const done = transact(place.store, { producedBy: PRODUCED_BY, actor: SYSTEM }, (tx: Transaction) => {
    const reach = { ...place, tx };
    if (after === "") {
      write(
        reach,
        sql`INSERT OR IGNORE INTO ${REMOVED} (bundle, project) SELECT bundle, project FROM ${DELETIONS} WHERE project IS ${place.project}`,
      );
      restartFeed(reach, randomness);
    }
    const bundles = query(
      reach,
      sql`SELECT id, version FROM ${BUNDLES} WHERE id > ${after} AND project IS ${place.project} ORDER BY id LIMIT ${BATCH}`,
    );
    for (const { id, version } of bundles) {
      const live = versionRow(reach, String(id), String(version) as VersionKey, () => AUTHORED);
      const document = live?.files.find((file) => file.path === DOCUMENT);
      const text = document === undefined ? null : textOf(reach, String(id), document.sha256);
      writeEdges(reach, String(id), text === null ? [] : edgesIn(readDocument(text).fields ?? {}).edges);
    }
    if (bundles.length === BATCH) last = String(bundles.at(-1)?.id);
    return accept(true);
  });
  if (!done.ok) throw new Error("record: its own rebuild is refused");
  return last;
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:qa6me6 — An edge is written on the object that depends on its target
export function recordRebuild(
  stores: EveryScopeStores,
  projects: () => readonly Id<string>[],
  randomness: Randomness,
): OwnerRebuild {
  return Object.freeze({
    owner: RECORD_PACKAGE.name,
    tables: Object.freeze([EDGES.name, REMOVED.name]),
    rebuild: (after: string | null): string | null => {
      const places = placesOf(stores, projects());
      const [name, bundle] = after === null ? [null, ""] : (JSON.parse(after) as [string, string]);
      const at = name === null ? 0 : places.findIndex((place) => placeName(place) === name);
      const place = places[at];
      if (place === undefined) return null;
      const last = rebuildPlace(place, bundle, randomness);
      if (last !== null) return JSON.stringify([placeName(place), last]);
      const next = places[at + 1];
      return next === undefined ? null : JSON.stringify([placeName(next), ""]);
    },
  });
}
