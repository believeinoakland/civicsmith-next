// The team's jurisdiction, as every package is given it: the profiles chosen, read as one, with the zone the team
// stated in the place of theirs.

import { systemOf } from "@civicsmith/found-id-spaces";
import {
  type Combination,
  type CombineMemo,
  type Conflict,
  combine,
  get,
  governingZone,
  list,
  type ProfileId,
  type View,
} from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { ProfilesReader, TeamZoneReader } from "@civicsmith/kernel-instance";

export type Jurisdiction = { readonly view: View; readonly conflicts: readonly Conflict[] };

/** Takes the readers of the profiles chosen and of the zone the team stated, and returns the readers made of both, and
 *  what forgets the combinations kept for a request, called as each begins. */
export function jurisdictionOf(choice: ProfilesReader, stated: TeamZoneReader) {
  /** The profiles chosen, but for one this release no longer holds: the choice stands, and nothing can be read of it. */
  // canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
  const chosen = (): readonly ProfileId[] => {
    const held = new Set(list().map(({ id }) => id));
    return choice().filter((id) => held.has(id));
  };
  const combinations = new Map<string, Combination>();
  const memo: CombineMemo = {
    get: (ids) => combinations.get(ids.join(" ")),
    set: (ids, combination) => void combinations.set(ids.join(" "), combination),
  };
  const read = (ids: readonly ProfileId[]): Jurisdiction => {
    const made = combine(ids, memo);
    if (!made.ok) throw new Error(`app/plane: the held profiles do not combine: ${made.errors[0]?.code}`);
    // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
    const own = stated();
    const zone = own === null ? null : governingZone(ids, own, memo);
    const theirs = made.view.time_zone as { readonly value?: unknown } | undefined;
    if (zone === null || theirs?.value === zone) return made;
    return { view: { ...made.view, time_zone: { value: zone, status: "stated" } }, conflicts: made.conflicts };
  };
  const jurisdiction = (): Jurisdiction => read(chosen());
  /** Every held profile, the test ones excepted, stands in where none is chosen, for what reads documents. */
  const view = (): View => {
    const ids = chosen();
    return ids.length > 0 ? jurisdiction().view : read(list().flatMap(({ id, test }) => (test ? [] : [id]))).view;
  };
  const listed = (section: string): readonly string[] => {
    const entries = jurisdiction().view[section];
    return (Array.isArray(entries) ? entries : []).flatMap((entry: { readonly kind?: unknown }) =>
      typeof entry?.kind === "string" ? [entry.kind] : [],
    );
  };
  /** The kinds of lawful demand the profiles list, one they differ on among them. */
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  const demandKinds = (): readonly string[] => {
    const differ = jurisdiction().conflicts.flatMap(({ at }) => /^lawful_demands\[(.+?)\]/u.exec(at)?.[1] ?? []);
    return [...new Set([...listed("lawful_demands"), ...differ])];
  };
  /** The records systems the profiles name, each once by its origin, with what a person calls it: its name, or else the
   *  origin itself. */
  // canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
  const systemsNamed = () => {
    const { systems } = jurisdiction().view;
    const all = (Array.isArray(systems) ? systems : []) as readonly { origin?: unknown; name?: unknown }[];
    const named = new Map<string, string>();
    for (const { origin, name } of all.filter((one) => typeof one === "object" && one !== null))
      if (typeof origin === "string" && !named.has(origin))
        named.set(origin, typeof name === "string" && name !== "" ? name : origin);
    return [...named].map(([system, name]) => ({ system, name }));
  };
  /** A place's own profile alone, as it was shipped, with the digest of its canonical JSON as a case carries it: what a
   *  norm's list is read and counted by, whatever else the team has active or stated. */
  // canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
  const shipped = (place: string) => {
    const profile = get(place as ProfileId);
    const made = profile === null ? null : combine([profile.id], memo);
    return profile === null || made?.ok !== true
      ? null
      : {
          place: { view: made.view, conflicts: made.conflicts } as Jurisdiction as never,
          sha256: sha256(canonicalJson(profile as unknown as JsonValue)),
        };
  };
  return {
    jurisdiction,
    shipped,
    view,
    zone: () => governingZone(chosen(), stated(), memo),
    locale: (): string | null => {
      const { value } = (jurisdiction().view.locale ?? {}) as { readonly value?: unknown };
      return typeof value === "string" ? value : null;
    },
    demandKinds,
    demandKnown: (kind: string) => demandKinds().includes(kind),
    // canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
    systemOf: (address: string) => systemOf(jurisdiction(), [address]).origin,
    systemKnown: (system: string) => systemsNamed().some((one) => one.system === system),
    systemsNamed,
    forget: () => combinations.clear(),
  };
}
