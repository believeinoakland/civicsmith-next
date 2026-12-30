// The steps of a wizard, as they are read.

import type { WordKey } from "@civicsmith/edge-words";
import {
  called,
  layout,
  link,
  list,
  type Phrase,
  quiet,
  said,
  section,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { actNamed, pageOf, type Step, screenNamed, small } from "./parts.ts";
import { walker } from "./walker.ts";

/** Where a step is done: its page, and its act where it leads to one, by their own names. */
export function placeOf({ screen, act }: Pick<Step, "screen" | "act">): View {
  const [page, does] = [screenNamed(screen), act === null ? null : actNamed(act)];
  if (page === null) return called(screen);
  const on = { key: page as WordKey };
  return does === null
    ? said({ key: "screen.wizards.on-screen", values: { screen: on } })
    : said({ key: "screen.wizards.on-screen-act", values: { screen: on, act: { key: does as WordKey } } });
}

function stepShown(step: Step, faults: readonly Phrase[]): View {
  const { screen, what, why, draft, trip } = step;
  const page = screenNamed(screen);
  const through = trip === null ? null : walker.find(trip);
  return together(
    what === null
      ? strong(placeOf(step))
      : [
          strong(what),
          page === null
            ? null
            : [
                called(" "),
                quiet(said({ key: "screen.wizards.on-screen", values: { screen: { key: page as WordKey } } })),
              ],
        ],
    why === null ? null : small(why),
    draft === null ? null : [small(said("screen.wizards.draft")), layout("passage", written(draft))],
    through === null
      ? null
      : small(said("screen.wizards.through"), called(" "), link(pageOf(through.wizard), through.name)),
    ...faults.map((fault) => small(said(fault))),
  );
}
/** Them all, each with what is wrong with it, by its number from 1. */
export const stepsShown = (steps: readonly Step[], faults: ReadonlyMap<number, readonly Phrase[]> = new Map()): View =>
  section(
    "screen.wizards.steps",
    layout(
      "box",
      list(
        steps.map((step, at) => stepShown(step, faults.get(at + 1) ?? [])),
        { numbered: true },
      ),
    ),
  );
