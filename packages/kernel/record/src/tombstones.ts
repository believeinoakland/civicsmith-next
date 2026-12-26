// The tombstones that expungings left in a bundle's history, read back.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql, type TableDeclaration, type Tombstone, tombstonesFor } from "@civicsmith/kernel-store";
import type { ExpungedEntry, VersionCut, VersionKey, VersionReplaced } from "../contract.ts";
import { query, type Reach } from "./rows.ts";
import { FEED, REPLACED, TEXTS, VERSIONS } from "./tables.ts";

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
      sql`SELECT version, day FROM ${REPLACED} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY write_order`,
    ).map((row) => Object.freeze({ version: String(row.version) as VersionKey, on: String(row.day) })),
  );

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
