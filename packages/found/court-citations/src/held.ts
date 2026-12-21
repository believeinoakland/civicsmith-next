// The held data read for lookups: every spelling the package gives (each standard abbreviation, edition and variant)
// to the reporters and editions it stands for, as written and folded two ways. Built once from the generated data
// when the module is evaluated and frozen: nothing here changes after.
import type { DataSource, ReporterEdition } from "../contract.ts";
import { heldReporters, heldSources } from "./reporters-data.ts";

/** One reporter entry of the package: its standard abbreviation, its editions, and each variant spelling with the
 *  edition it stands for. */
export type ReporterEntry = readonly [
  reporter: string,
  editions: readonly string[],
  variations: readonly (readonly [spelling: string, edition: string])[],
];

/** A lookup from a spelling's key to what it stands for, in the data's order; no key is inherited. */
export type Lookup = { readonly [key: string]: readonly ReporterEdition[] };

const deepFreeze = <T>(o: T): T => {
  if (o !== null && typeof o === "object" && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) deepFreeze(v);
    Object.freeze(o);
  }
  return o;
};

/** White space and periods folded away: the only differences between many of the package's variants. */
export const foldSpacesAndPeriods = (s: string): string => s.replace(/[\s.]+/gu, "");
/** White space folded away only, so two reporters whose spellings differ by a period alone stay apart. */
export const foldSpaces = (s: string): string => s.replace(/\s+/gu, "");

function index(key: (s: string) => string): Lookup {
  const lookup: Record<string, ReporterEdition[]> = Object.create(null);
  const add = (spelling: string, reporter: string, edition: string): void => {
    const k = key(spelling);
    if (k === "") return;
    const list = (lookup[k] ??= []);
    if (!list.some((x) => x.reporter === reporter && x.edition === edition)) list.push({ reporter, edition });
  };
  for (const [reporter, editions, variations] of heldReporters) {
    for (const edition of editions) add(edition, reporter, edition);
    for (const [spelling, edition] of variations) add(spelling, reporter, edition);
  }
  return deepFreeze(lookup);
}

/** Every spelling as written. */
export const asWritten: Lookup = index((s) => s);
/** Every spelling with white space and periods folded away. */
export const byFoldedSpacesAndPeriods: Lookup = index(foldSpacesAndPeriods);
/** Every spelling with white space folded away. */
export const byFoldedSpaces: Lookup = index(foldSpaces);

/** The most words a spelling runs to when written with a space after every period. */
export const mostWords: number = Object.keys(asWritten).reduce(
  (n, s) =>
    Math.max(
      n,
      s
        .trim()
        .replace(/\.(?=\S)/gu, ". ")
        .split(/\s+/u).length,
    ),
  1,
);

export const sources: readonly DataSource[] = deepFreeze(heldSources);

/** The entries a lookup holds for a key, or none. */
export const entriesFor = (lookup: Lookup, key: string): readonly ReporterEdition[] | undefined =>
  Object.hasOwn(lookup, key) ? lookup[key] : undefined;
