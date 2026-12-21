// The checks on what a caller or the install gives: a list of profile ids, and a zone name. Pure: they read only the
// profiles `found/jurisdictions` holds and the runtime's zone database.
import { governingZone, type ProfileId, profileId } from "@civicsmith/found-jurisdictions";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ProfileChoice, ProfileRepeated, ProfileUnknown, ZoneUnknown } from "../contract.ts";

/** Takes a value from outside and returns it as a list of strings, or `null` when it is not one. */
export function listOfStrings(value: unknown): readonly string[] | null {
  if (!Array.isArray(value)) return null;
  const list: unknown[] = Array.from(value);
  return list.every((item): item is string => typeof item === "string") ? list : null;
}

/** Takes a list of ids and returns it as a choice of profiles held, in the order given, or refuses an id not held or
 *  one named twice. None is a choice. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export function checkChoice(ids: readonly string[]): Outcome<ProfileChoice, ProfileUnknown | ProfileRepeated> {
  const choice: ProfileId[] = [];
  for (const id of ids) {
    const held = profileId(id);
    if (held === null) return { ok: false, code: "profile_unknown" };
    if (choice.includes(held)) return { ok: false, code: "profile_repeated" };
    choice.push(held);
  }
  return { ok: true, value: Object.freeze(choice) };
}

/** Takes a zone name and returns it, or refuses one the runtime does not know. A zone is known exactly when
 *  `governingZone` would take it as the team's, so no zone is recorded that the places reading it would pass over. */
export function checkZone(zone: string): Outcome<string, ZoneUnknown> {
  return governingZone([], zone) === zone ? { ok: true, value: zone } : { ok: false, code: "zone_unknown" };
}
