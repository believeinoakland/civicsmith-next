// What the page Wizards asks for, and what it remembers.

import type { ScriptsShown, TextHeld } from "@civicsmith/slice-wizard-scripts";
import type { Reading, ScreenView } from "@civicsmith/ui-shell";
import type { Answer, Taken } from "./ops.ts";

export type Reads = {
  readonly times: Answer<"timesFinished">;
  readonly team: Answer<"listScripts">;
  readonly script: Answer<"readScript">;
  /** The versions, and with them the text of each that was copied from one of Civicsmith's own. */
  readonly versions: {
    readonly given: Answer<"scriptVersions">;
    readonly each: readonly Reading<Answer<"readScript">>[];
  };
  readonly history: Answer<"scriptHistory">;
};
export type Ground = Taken<"expungeScriptWords">["ground"]["ground"];
/** `shown`, which of the team's are listed, and `turned`, those that the member has turned to in that list, the last being
 *  the one before the page shown; `versions` and `acts` are the same of one wizard's. `revising`, while its words are
 *  changed: the steps that stay, by their place in the version read, in the order they are to have, and the side trips
 *  chosen for them. `file`, the file to give away. `what` and `ground`, which words have to go for good, and why;
 *  `stillHeld`, what else may say the same once they are gone. */
export type Memory = {
  readonly shown: ScriptsShown;
  readonly turned: readonly string[];
  readonly versions: readonly number[];
  readonly acts: readonly number[];
  readonly revising: { readonly steps: readonly number[]; readonly trips: ReadonlyMap<number, string | null> } | null;
  readonly file: string | null;
  readonly what: string | null;
  readonly ground: Ground | null;
  readonly stillHeld: readonly TextHeld[] | null;
};
export const BLANK: Memory = {
  shown: "in_use",
  turned: [],
  versions: [],
  acts: [],
  revising: null,
  file: null,
  what: null,
  ground: null,
  stillHeld: null,
};
type Whole = ScreenView<Reads, Memory>;
/** What the page draws from: it asks for the list, or for the one wizard its address names. */
export type WizardsView = Omit<Whole, "readings"> & { readonly readings: Partial<Whole["readings"]> };
/** One script of the team's, at the version read. */
export type Script = Answer<"readScript">;
