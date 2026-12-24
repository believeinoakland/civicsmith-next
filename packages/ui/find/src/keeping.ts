// How often something is asked again, and until when: the fields every standing question is kept by.

import { codeWord } from "@civicsmith/edge-words";
import { field, type Given, type Missing, said, type View } from "@civicsmith/ui-shell";

const EVERY = ["daily", "weekly", "monthly"] as const;
export type Every = (typeof EVERY)[number];
/** How often something is looked for, in words. */
export const oftenAs = (every: Every): View => said(codeWord("standing", every));

/** One of the three, as it is chosen. */
export const everyField = (name: string): View =>
  field({
    name,
    label: "screen.find-in.keep-every",
    takes: { one: EVERY.map((every) => ({ value: every, words: oftenAs(every) })) },
    choices: "plain",
  });
/** How often, and the last day. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
export const keepFields = (name: string): readonly View[] => [
  everyField(`${name}-every`),
  field({
    name: `${name}-until`,
    label: "screen.find-in.keep-until",
    help: "screen.find-in.keep-until-help",
    takes: "day",
  }),
];

/** Which was chosen, `null` for none. */
export const everyChosen = ({ chosen }: Given, name: string): Every | null =>
  EVERY.find((one) => one === chosen(name)) ?? null;
/** What the member gave in both fields, or what is missing. */
export function keptAs(given: Given, name: string): { readonly every: Every; readonly until: string } | Missing {
  const every = everyChosen(given, `${name}-every`);
  const until = given.typed(`${name}-until`);
  if (every === null) return { missing: "screen.find-in.keep-every-needed" };
  if (until === "") return { missing: "screen.find-in.keep-until-needed" };
  return { every, until };
}
