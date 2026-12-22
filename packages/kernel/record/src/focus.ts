// The projects a bundle belongs to for a litigation hold: the one it is recorded under, or, for a team-wide bundle,
// those its owner says: the one it names as its focus, and those whose confidential material it was captured from.
import type { Id, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  FocusMisplaced,
  FocusReader,
  FocusReaderRegistered,
  FocusUnknown,
  FocusUnregistered,
  RecordHold,
  TypeNotOwned,
} from "../contract.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { query, restrictionHeld } from "./rows.ts";
import { BUNDLES, DELETIONS, VERSIONS } from "./tables.ts";
import { readReach, readReaches } from "./write.ts";

const isId = (value: unknown): value is Id<string> => typeof value === "string" && value.trim() !== "";

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export function registerFocusReader(
  given: RecordHold,
  type: ObjectTypeName,
  reader: FocusReader,
): Outcome<true, TypeNotOwned | FocusReaderRegistered | FocusMisplaced> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (typeof reader !== "function") throw new TypeError("record: a focus reader is a function");
  if (!hold.pkg.types.has(type)) return refuse("type_not_owned");
  if (hold.pkg.scope === "project") return refuse("focus_misplaced");
  if (hold.kernel.focusReaders.has(type)) return refuse("focus_reader_registered");
  hold.kernel.focusReaders.set(type, reader);
  return accept(true);
}

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function focusOf(
  given: RecordHold,
  bundle: Id<string>,
): Outcome<readonly Id<string>[], BundleUnknown | FocusUnknown | FocusUnregistered> {
  const hold = Hold.of(given);
  if (readReach(hold) === null || typeof bundle !== "string") return refuse("bundle_unknown");
  for (const reach of readReaches(hold)) {
    // A deleted bundle's focus is asked too, since a purge reaches its history; and one whose rows an expunging removed
    // in part is still held, of a type nobody can say.
    const [row] = query(
      reach,
      sql`SELECT coalesce((SELECT type FROM ${BUNDLES} WHERE id = ${bundle} AND project IS ${reach.project}), (SELECT type FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project})) AS type, EXISTS (SELECT 1 FROM ${VERSIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}) AS versions`,
    );
    const type = row?.type ?? null;
    if (type === null && Number(row?.versions) !== 1) continue;
    if (reach.project !== null) return accept(Object.freeze([reach.project as Id<string>]));
    if (type === null) return refuse("focus_unknown");
    const reader = hold.kernel.focusReaders.get(String(type));
    if (reader === undefined) return refuse("focus_unregistered");
    let answer: unknown;
    try {
      answer = reader(bundle, restrictionHeld(reach, bundle));
    } catch {
      return refuse("focus_unknown");
    }
    if (typeof answer !== "object" || answer === null) return refuse("focus_unknown");
    const { ok, value } = answer as { readonly ok?: unknown; readonly value?: unknown };
    if (ok !== true || !Array.isArray(value) || !value.every(isId)) return refuse("focus_unknown");
    return accept(Object.freeze([...new Set(value)]));
  }
  return refuse("bundle_unknown");
}
