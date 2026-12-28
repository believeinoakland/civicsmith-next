// The tombstones that expungings left in a bundle's history, read back.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql, type TableDeclaration, type Tombstone, tombstonesFor } from "@civicsmith/kernel-store";
import type { ExpungedEntry, OriginalsOf, VersionCut, VersionKey, VersionReplaced } from "../contract.ts";
import { query, type Reach } from "./rows.ts";
import { DELETIONS, FEED, REPLACED, TEXTS, VERSIONS } from "./tables.ts";

const TOMBSTONES_PAGE = 1000;

/** What expunging removed of the bundle's history where the reach is, oldest first. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungedOf = (reach: Reach, bundle: Id<string>): readonly ExpungedEntry[] =>
  Object.freeze(tombstonesOf(reach, VERSIONS, { bundle }).map(entryOf));

/** The versions that went as another file took the original's place, in the order they were written. */
export const replacedOf = (reach: Reach, bundle: Id<string>): readonly VersionReplaced[] =>
  Object.freeze(
    query(
      reach,
      sql`SELECT version, at FROM ${REPLACED} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY write_order`,
    ).map((row) => Object.freeze({ version: String(row.version) as VersionKey, on: String(row.at).slice(0, 10) })),
  );

/** The bundles of which an original ever gave way, and those deleted of which no version is left, in each place given. */
export const bundlesGaveWayIn = (reaches: readonly Reach[]): ReadonlySet<Id<string>> =>
  new Set(
    reaches.flatMap((reach) =>
      query(
        reach,
        sql`SELECT bundle FROM ${REPLACED} WHERE project IS ${reach.project} UNION SELECT d.bundle FROM ${DELETIONS} AS d WHERE d.project IS ${reach.project} AND NOT EXISTS (SELECT 1 FROM ${VERSIONS} AS v WHERE v.bundle = d.bundle)`,
      ).map(({ bundle }) => String(bundle) as Id<string>),
    ),
  );

/** When a bundle was deleted of which no version is left, by its deletion record, which a purge clears, and where that
 *  is held; `null` for any other. */
export function expungedIn(
  reaches: readonly Reach[],
  bundle: Id<string>,
): { readonly reach: Reach; readonly at: Instant } | null {
  if (typeof bundle !== "string") return null;
  for (const reach of reaches) {
    const [row] = query(
      reach,
      sql`SELECT d.at FROM ${DELETIONS} AS d WHERE d.bundle = ${bundle} AND d.project IS ${reach.project} AND NOT EXISTS (SELECT 1 FROM ${VERSIONS} AS v WHERE v.bundle = d.bundle)`,
    );
    if (row !== undefined) return { reach, at: String(row.at) as Instant };
  }
  return null;
}

/** Each time the original of a bundle gave way, looked for in each place given in turn, oldest first, with the act that
 *  the tombstones of the versions that went then state. */
export function originalsGoneIn(reaches: readonly Reach[], bundle: Id<string>): OriginalsOf["gone"] {
  for (const reach of reaches) {
    const rows = query(
      reach,
      sql`SELECT at, min(version) AS version FROM ${REPLACED} WHERE bundle = ${bundle} AND project IS ${reach.project} GROUP BY at ORDER BY min(write_order)`,
    );
    if (rows.length === 0) continue;
    const acts = new Map(expungedOf(reach, bundle).map((one) => [one.version as string | null, one]));
    return Object.freeze(
      rows.map(({ at, version }) => {
        const act = acts.get(String(version));
        if (act === undefined)
          throw new Error("record: a version that went as its original gave way left no tombstone");
        return Object.freeze({ at: String(at) as Instant, ground: act.ground, by: act.by });
      }),
    );
  }
  return Object.freeze([]);
}

/** The act that something follows of a bundle: the one that expunged the whole of its history; or, given an instant, the
 *  one that a file of it gave way by then, instants being compared as times. `null` where there is none. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function followedIn(reaches: readonly Reach[], bundle: Id<string>, until: Instant | undefined) {
  if (until === undefined) return wholeExpungingIn(reaches, bundle);
  if (typeof bundle !== "string") return null;
  return originalsGoneIn(reaches, bundle).find(({ at }) => Date.parse(at) === Date.parse(until)) ?? null;
}

/** What expunged the whole of a bundle's history, looked for in each place given in turn; `null` where nothing did. No
 *  purge takes the tombstone that tells it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function wholeExpungingIn(reaches: readonly Reach[], bundle: Id<string>): ExpungedEntry | null {
  if (typeof bundle !== "string") return null;
  for (const reach of reaches) {
    const whole = expungedOf(reach, bundle).findLast(({ version }) => version === null);
    if (whole !== undefined) return whole;
  }
  return null;
}

/** Each version of the bundle of which a note was cut, oldest cut first. A cut names the version alone, a removal its
 *  bundle too, so neither is taken for the other, in an export either (`RECORD_READINGS`). The versions are looked up
 *  one by one, from the feed, which names those removed since as well, and only where the bundle's texts were once all
 *  taken away, as each cut does. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function cutsOf(reach: Reach, bundle: Id<string>): readonly VersionCut[] {
  if (!tombstonesOf(reach, TEXTS, { bundle }).some(({ key }) => key.sha256 === undefined)) return Object.freeze([]);
  const versions = query(
    reach,
    sql`SELECT DISTINCT version FROM ${FEED} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY position`,
  ).map((row) => String(row.version) as VersionKey);
  return Object.freeze(
    versions
      .flatMap((version) =>
        tombstonesOf(reach, VERSIONS, { version })
          .filter(({ key }) => key.bundle === undefined)
          .map(({ by, at }): VersionCut => Object.freeze({ version, by, at })),
      )
      .sort((one, other) => (one.at < other.at ? -1 : one.at > other.at ? 1 : 0)),
  );
}

function tombstonesOf(reach: Reach, table: TableDeclaration, key: Row): readonly Tombstone[] {
  const found: Tombstone[] = [];
  let after = 0;
  for (;;) {
    const page = tombstonesFor(reach.store, table, key, after, TOMBSTONES_PAGE);
    if (!page.ok) throw new Error(`record: its own tombstones are refused (${page.code})`);
    if (page.value.tombstones.length === 0) return found;
    found.push(...page.value.tombstones);
    after = page.value.next;
  }
}

const entryOf = ({ key, ground, by, at }: Tombstone): ExpungedEntry =>
  Object.freeze({ version: key.version === undefined ? null : (String(key.version) as VersionKey), ground, by, at });
