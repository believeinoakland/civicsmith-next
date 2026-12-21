// The pinned package's own files, read here apart from the generator, so the held data is checked against them.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const vendor: string = join(dirname(fileURLToPath(import.meta.url)), "..", "vendor");
export const releaseDir: string = join(vendor, "reporters-db-3.2.66");
export const reportersFile = "reporters_db/data/reporters.json";
export const licenceFile = "reporters_db-3.2.66.dist-info/licenses/LICENSE";

type Raw = Record<string, { editions: Record<string, unknown>; variations: Record<string, string> }[]>;
export const raw: Raw = JSON.parse(readFileSync(join(releaseDir, reportersFile), "utf8")) as Raw;

/** Every spelling the package gives (each edition and variant) to each reporter and edition it stands for, in the
 *  package's order, with no pair twice. */
export function spellings(key: (s: string) => string = (s) => s): Map<string, { reporter: string; edition: string }[]> {
  const want = new Map<string, { reporter: string; edition: string }[]>();
  const add = (s: string, reporter: string, edition: string): void => {
    const k = key(s);
    const l = want.get(k) ?? [];
    if (!l.some((x) => x.reporter === reporter && x.edition === edition)) l.push({ reporter, edition });
    want.set(k, l);
  };
  for (const [reporter, list] of Object.entries(raw)) {
    for (const d of list) {
      for (const e of Object.keys(d.editions)) add(e, reporter, e);
      for (const [v, e] of Object.entries(d.variations)) add(v, reporter, e);
    }
  }
  return want;
}

export const isDeepFrozen = (o: unknown): boolean =>
  o === null || typeof o !== "object" || (Object.isFrozen(o) && Object.values(o).every(isDeepFrozen));
