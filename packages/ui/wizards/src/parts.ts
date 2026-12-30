// What the page and the guide share: a wizard as either draws it, whichever library it comes from, and how often it was
// finished.

import type { ScriptInUse, ScriptVersion } from "@civicsmith/slice-wizard-scripts";
import { layout, type Phrase, said, screenAddress, type View, type ViewPart, written } from "@civicsmith/ui-shell";
import { LIBRARY, type LibraryWizard } from "./library.ts";

export const AT = ["app", "wizards", ":subject"] as const;
export const pageOf = (wizard: string | null): string => screenAddress(AT, { subject: wizard });

export const small = (...given: readonly ViewPart[]): View => layout("small", ...given);

/** A step as it is shown: `what` and `why` are `null` where nobody has said them yet, and `draft` is what the wizard's
 *  maker offers as words of the member's. */
export type Step = {
  readonly screen: string;
  readonly act: string | null;
  readonly what: View | null;
  readonly why: View | null;
  readonly draft: string | null;
  readonly trip: string | null;
};
/** A wizard as it is shown: `starts` is the screen where it is offered, and `begins` the step, from 1, at which the guide
 *  takes it up, each `null` where it has none. */
export type Wizard = {
  readonly wizard: string;
  readonly name: View;
  readonly starts: string | null;
  readonly begins: number | null;
  readonly steps: readonly Step[];
};

const ofLibrary = ({ wizard, name, starts, begins, steps }: LibraryWizard): Wizard => ({
  wizard,
  name: said(name),
  starts,
  begins,
  steps: steps.map(({ screen, act, what, why, trip }) => ({
    screen,
    act,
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
  name: written(body.name),
  starts: body.steps[0]?.screen ?? null,
  begins: 1,
  steps: body.steps.map(({ screen, act, what, why, draft, trip }, at) => ({
    screen,
    act,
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
