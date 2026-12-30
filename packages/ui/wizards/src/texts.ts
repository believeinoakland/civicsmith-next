// The text of each of Civicsmith's own wizards, as a team's script would say it.

import { findWord, type ScreenWordKey } from "@civicsmith/edge-words";
import type { ScriptBody } from "@civicsmith/slice-wizard-scripts";
import { LIBRARY } from "./library.ts";

function english(key: ScreenWordKey): string {
  const word = findWord(key);
  if (word === null) throw new Error(`${key} has no words`);
  return word.en;
}

export const libraryTexts = (): readonly { readonly wizard: string; readonly body: ScriptBody }[] =>
  LIBRARY.map(({ wizard, name, steps }) => ({
    wizard,
    body: {
      name: english(name),
      steps: steps.map(({ screen, act, what, why, trip }) => ({
        screen,
        act,
        what: english(what),
        why: english(why),
        draft: null,
        trip,
      })),
    },
  }));
