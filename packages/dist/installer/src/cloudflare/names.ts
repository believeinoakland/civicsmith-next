// What the things of a copy are called in an account, and the marks by which the account tells whose a Worker is.
import type { MemberName, ProgramName } from "@civicsmith/dist-bundler";
import { parseTeamSlug } from "@civicsmith/kernel-grammar";
import type { ShortNameFault } from "../../contract.ts";

/** Every program of a release, the main program first. They are named here again since the installer's page needs them, and
 *  `PROGRAM_NAMES` of `dist/bundler` would bring its whole program to the browser; the type holds the two together. */
export const PROGRAMS = Object.freeze(
  Object.keys({
    ...{ main: true, agent: true, "ai-tester": true, "archive-worker": true, browser: true, "file-scanner": true },
    ...{ keyholder: true, "ocr-worker": true, "pdf-worker": true, "sheet-worker": true },
  } satisfies Readonly<Record<ProgramName, true>>),
) as readonly ProgramName[];

/** What stands after a copy's short name in the name of each thing of its, but for the main program, which has the short
 *  name alone. */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:ye16js — No instance shares another's file stores
export type Ending = MemberName | "captured" | "published" | "ai" | "search" | "installing";

const MEMBERS: readonly MemberName[] = PROGRAMS.filter((name) => name !== "main");
const ENDINGS: readonly Ending[] = [...MEMBERS, "captured", "published", "ai", "search", "installing"];

/** The name of the main program, or of the thing with the ending given. */
export const nameOf = (copy: string, of: "main" | Ending): string => (of === "main" ? copy : `${copy}-${of}`);

/** What the containers of one class of a program are called: the program's own name and the class's. */
export const containersOf = (copy: string, program: ProgramName, className: string): string =>
  `${nameOf(copy, program)}-${className.toLowerCase()}`;

/** What an image that is made in the account for a program is called in the account's own registry. */
export const imageOf = (copy: string, program: ProgramName, image: string): string =>
  `${nameOf(copy, program)}-${image}`;

/** Whether a name is one that something of this copy's has. */
export const isNamedFor = (copy: string, name: string): boolean =>
  name === copy ||
  ENDINGS.some((ending) => name === nameOf(copy, ending)) ||
  MEMBERS.some((member) => name.startsWith(`${nameOf(copy, member)}-`));

/** The lock's Worker, and the one by which the account's plan is tried. No short name has an underscore, so no copy can
 *  be called either. */
export const LOCK = "civicsmith_install_lock";
export const LOCK_SECONDS = 600;
export const TRIAL = "civicsmith_plan_trial";
/** The tag by which a trial left behind is known to be the installer's. */
export const TRIAL_TAG = "civicsmith:trial=plan";

/** The Worker by which images are made in an account, one at a time, and the tag by which it is known to be the
 *  installer's, with which image it is there for. It has an address while it is there, in which no underscore may stand. */
export const MAKER = "civicsmith-image-maker";
export const MAKER_TAG = "civicsmith:image-maker=";

export const SHORT_NAME_MOST = 48;

export function shortNameFault(typed: string): ShortNameFault | null {
  if (!parseTeamSlug(typed).ok) return "malformed";
  if (typed.length > SHORT_NAME_MOST) return "over";
  return typed === MAKER || ENDINGS.some((ending) => typed.endsWith(`-${ending}`)) ? "ending" : null;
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

/** Takes the tags of a Worker, and returns them with the mark "finished" as it is given and all else as it is. */
export const finishedAs = (tags: readonly string[], finished: string | null): readonly string[] => [
  ...tags.filter((tag) => !tag.startsWith(`${HEAD}finished=`)),
  ...(finished === null ? [] : [`${HEAD}finished=${finished}`]),
];
/** Those of a Worker's tags that somebody else gave it, which it keeps. */
export const othersTags = (tags: readonly unknown[]): readonly string[] =>
  tags.filter((tag) => typeof tag === "string" && !tag.startsWith(HEAD)) as readonly string[];

const PARTS: readonly Marks["part"][] = [...PROGRAMS, "installing"];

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
