// The teams a member keeps on this device.
import { parseInstant } from "@civicsmith/kernel-grammar";
import type { TeamFound, TeamKept, TeamOrigin } from "../contract.ts";
import { cleanStated, isClean, likeness, parseTeamOrigin, STATED_LIMITS } from "./stated.ts";

/** What the device's storage held, as teams: whatever does not read as one is passed over, and so is a second entry of
 *  one origin. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export function readKept(stored: unknown): readonly TeamKept[] {
  const teams = new Map<TeamOrigin, TeamKept>();
  for (const one of Array.isArray(stored) ? stored : []) {
    if (typeof one !== "object" || one === null) continue;
    const { origin, name, kept } = one as { readonly [key: string]: unknown };
    const [at, when] = [parseTeamOrigin(origin), parseInstant(kept)];
    if (!at.ok || at.value !== origin || !when.ok || teams.has(at.value)) continue;
    if (typeof name !== "string" || !isClean(name, STATED_LIMITS.teamName)) continue;
    teams.set(at.value, { origin: at.value, name, kept: when.value });
  }
  return [...teams.values()];
}

/** The team a page says it is of, beside those kept; `null` where it names none or is at no origin a team can have. */
export function foundIn(address: string, stated: string | null, teams: readonly TeamKept[]): TeamFound | null {
  const origin = parseTeamOrigin(address);
  const name = cleanStated(stated ?? "", STATED_LIMITS.teamName);
  if (!origin.ok || name === "") return null;
  const others = teams.filter((team) => team.origin !== origin.value);
  const like = likeness(name);
  return {
    origin: origin.value,
    name,
    kept: others.length < teams.length,
    others,
    alike: others.filter((team) => likeness(team.name) === like).map((team) => team.origin),
  };
}
