// The profiles this package ships. They are frozen once, when the module loads, and every reader is given its own
// copy, so nothing a caller does to an answer reaches the next request.
import type { Profile, ProfileId, ProfileSummary } from "../contract.ts";
import type { Raw } from "./checks.ts";
import { oaklandAlameda } from "./profiles/oakland-alameda.ts";
import { portEllery } from "./profiles/test-port-ellery.ts";

/** A deep copy of JSON data; an `undefined` in a list reads as `null`, and an `undefined` field is dropped. */
export function copy(o: Raw): Raw {
  if (Array.isArray(o)) return o.map((x) => (x === undefined ? null : copy(x)));
  if (o && typeof o === "object") {
    const r: Record<string, Raw> = {};
    for (const k of Object.keys(o)) if (o[k] !== undefined) r[k] = copy(o[k]);
    return r;
  }
  return o;
}

/** The value itself, with it and everything it holds frozen. */
export const deepFreeze = <T>(o: T): T => {
  if (o && typeof o === "object") {
    for (const v of Object.values(o)) deepFreeze(v);
    Object.freeze(o);
  }
  return o;
};

const held: ReadonlyMap<string, Profile> = new Map(
  [oaklandAlameda, portEllery].map((p) => [p.id, deepFreeze(copy(p) as Profile)]),
);

/** Every profile held, sorted by id. */
export function list(): ProfileSummary[] {
  return [...held.values()]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((p) => ({ id: p.id as ProfileId, name: p.name, covers: [...p.covers], test: p.test === true }));
}

/** The held profile with that id, as the caller's own copy, or null. */
export function get(id: ProfileId): Profile | null {
  const p = typeof id === "string" ? held.get(id) : undefined;
  return p ? (copy(p) as Profile) : null;
}
