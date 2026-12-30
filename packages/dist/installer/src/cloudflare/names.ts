// What the things of a copy are called in an account, and the marks by which the account tells whose a Worker is.
import { type MemberName, PROGRAM_NAMES, type ProgramName } from "@civicsmith/dist-bundler";
import { parseTeamSlug } from "@civicsmith/kernel-grammar";
import type { ShortNameFault } from "../../contract.ts";

/** What stands after a copy's short name in the name of each thing of its, but for the main program, which has the short
 *  name alone. */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:ye16js — No instance shares another's file stores
export type Ending = MemberName | "captured" | "published" | "ai" | "search" | "installing";

const MEMBERS: readonly MemberName[] = PROGRAM_NAMES.filter((name) => name !== "main");
const ENDINGS: readonly Ending[] = [...MEMBERS, "captured", "published", "ai", "search", "installing"];

/** The name of the main program, or of the thing with the ending given. */
export const nameOf = (copy: string, of: "main" | Ending): string => (of === "main" ? copy : `${copy}-${of}`);

/** The lock's Worker. No short name has an underscore, so no copy can be called this. */
export const LOCK = "civicsmith_install_lock";

/** The setting of a copy's `installing` Worker that holds the plan, as JSON. */
export const PLAN = "PLAN";

export const SHORT_NAME_MOST = 48;

export function shortNameFault(typed: string): ShortNameFault | null {
  if (!parseTeamSlug(typed).ok) return "malformed";
  if (typed.length > SHORT_NAME_MOST) return "over";
  return ENDINGS.some((ending) => typed.endsWith(`-${ending}`)) ? "ending" : null;
}

/** What a Worker of a copy's says of itself: the copy; which part it is, `installing` for the one that holds the plan;
 *  the release it was put up from, `null` where it says none; and on the main program alone, the digest of the plan by
 *  which its last work was finished, `null` while that is not whole. */
export type Marks = {
  readonly copy: string;
  readonly part: ProgramName | "installing";
  readonly release: string | null;
  readonly finished: string | null;
};

const HEAD = "civicsmith:";

/** Takes what a Worker is to say of itself, and returns the tags it is put up with. */
export const tagsOf = ({ copy, part, release, finished }: Marks): readonly string[] =>
  Object.entries({ copy, part, release, finished }).flatMap(([name, value]) =>
    value === null ? [] : [`${HEAD}${name}=${value}`],
  );

const PARTS: readonly Marks["part"][] = [...PROGRAM_NAMES, "installing"];

/** Takes a Worker's name and its tags, and returns what it says of itself, or `null` where it is no copy's: it has no
 *  such marks, or they are not those of a Worker of this name. */
// canon:hcz2z9 — No install overwrites another instance's fleet
export function marksOf(name: string, tags: readonly string[]): Marks | null {
  const said = (mark: keyof Marks): string | null => {
    const head = `${HEAD}${mark}=`;
    return tags.find((tag) => tag.startsWith(head))?.slice(head.length) ?? null;
  };
  const copy = said("copy");
  const part = PARTS.find((one) => one === said("part"));
  if (copy === null || part === undefined || name !== nameOf(copy, part)) return null;
  return { copy, part, release: said("release"), finished: said("finished") };
}
