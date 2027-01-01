// What the page and the guide share: a wizard as either draws it, whichever library it comes from, how often it was
// finished, and how a page and an act are named.

import { actWords, findWord } from "@civicsmith/edge-words";
import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { ScriptInUse, ScriptVersion } from "@civicsmith/slice-wizard-scripts";
import { layout, type Phrase, said, screenAddress, type View, type ViewPart, written } from "@civicsmith/ui-shell";
import { byAct, type Led, LIBRARY, type LibraryWizard } from "./library.ts";

export const AT = ["app", "wizards", ":subject", ":within"] as const;
/** The address of a wizard, or of one version of a team's; of all of them, for `null`. */
export const pageOf = (wizard: string | null, version: number | null = null): string =>
  screenAddress(AT, { subject: wizard, within: version === null ? null : String(version) });

/** Whether the member may write here: whoever may not reads every wizard, and may be walked through any. */
export const contributes = ({ me }: { readonly me: MemberFacts | null }): boolean =>
  me?.active === true && me.capabilities.includes("contribute");

/** Whether a wizard is offered to the member: one that leads to what administrators alone can do is offered to them alone. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export const offeredTo = (
  me: MemberFacts | null,
  { administrators }: { readonly administrators?: boolean | undefined },
): boolean => administrators !== true || me?.administrator === true;

/** The screens that borrow their title from other words. */
const BORROWED: Readonly<Record<string, Phrase>> = {
  docket: "screen.docket-public.title",
  elsewhere: "screen.places.elsewhere",
  "help-spot-checks": "screen.calculation.how",
  more: "screen.shell.place-more",
  "published-edition": "screen.published.title",
};
/** A page by its own name, never by what it was about; `null` for one there no longer is. */
export const screenNamed = (screen: string): Phrase | null =>
  BORROWED[screen] ?? findWord(`screen.${screen}.title`)?.key ?? null;
/** An act by the words of its button; `null` for one there no longer is. */
export const actNamed = (act: string): Phrase | null =>
  actWords({ name: act as Parameters<typeof actWords>[0]["name"] })?.label ?? null;

/** The most characters each of these holds: `SCRIPT_LIMITS` of `slice/wizard-scripts`, to which the test holds them. */
export const LIMITS = { name: 200, what: 300, why: 300 } as const;

export const small = (...given: readonly ViewPart[]): View => layout("small", ...given);

/** A step as it is shown: `what` and `why` are `null` where nobody has said them yet, and `draft` is what the wizard's
 *  maker offers as words of the member's. `rings` are the buttons to ring, the first that is on the page; a team's step
 *  names none but its act's, whichever of them, since a script has no place for more. */
export type Step = {
  readonly screen: string;
  readonly act: string | null;
  readonly rings: readonly Led[];
  readonly what: View | null;
  readonly why: View | null;
  readonly draft: string | null;
  readonly trip: string | null;
};
/** A wizard as it is shown: `starts` is the screen where it is offered, and `begins` the step, from 1, at which the guide
 *  takes it up, each `null` where it has none; `administrators`, that it is offered to them alone; `isTeams`, that its
 *  words are a member's or another team's, and not Civicsmith's. */
export type Wizard = {
  readonly wizard: string;
  readonly isTeams: boolean;
  readonly name: View;
  readonly starts: string | null;
  readonly begins: number | null;
  readonly administrators: boolean;
  readonly steps: readonly Step[];
};

const ofLibrary = ({ wizard, name, starts, begins, administrators, steps }: LibraryWizard): Wizard => ({
  wizard,
  isTeams: false,
  name: said(name),
  starts,
  begins,
  administrators: administrators === true,
  steps: steps.map(({ screen, act, rings, what, why, trip }) => ({
    screen,
    act,
    rings,
    what: said(what),
    why: said(why),
    draft: null,
    trip,
  })),
});
/** Civicsmith's own. */
export const OWN: readonly Wizard[] = LIBRARY.map(ofLibrary);

/** One of the team's, as it says itself. A side trip to a wizard that is no longer offered is left out. */
// canon:2t76ny — A wizard step may start another wizard and return to the step it left
export const ofTeam = (
  script: string,
  body: NonNullable<ScriptVersion["body"]>,
  tripsGone: ScriptInUse["tripsGone"] = [],
): Wizard => ({
  wizard: script,
  isTeams: true,
  name: written(body.name),
  starts: body.steps[0]?.screen ?? null,
  begins: 1,
  administrators: false,
  steps: body.steps.map(({ screen, act, what, why, draft, trip }, at) => ({
    screen,
    act,
    rings: byAct(act),
    what: what === null ? null : written(what),
    why: why === null ? null : written(why),
    draft,
    trip: tripsGone.includes(at + 1) ? null : trip,
  })),
});

/** How often a wizard was finished: a count of times, which says nothing of who. */
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
export const timesSaid = (count: number): Phrase =>
  count === 0
    ? "screen.wizards.finished-none"
    : count === 1
      ? "screen.wizards.finished-once"
      : { key: "screen.wizards.finished-times", values: { count } };
