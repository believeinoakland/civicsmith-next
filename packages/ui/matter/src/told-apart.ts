// What tells somebody from another of their name, where a member chooses one here and where one was chosen: asked anew for
// each reader, and never kept with what they were chosen for.

import { codeWord } from "@civicsmith/edge-words";
import type { Entity } from "@civicsmith/substrate-entities";
import { apartIn, apartSaid, type Chosen, chosenApart, type Found, labelSaid } from "@civicsmith/ui-apart";
import { type Reading, said, type View } from "@civicsmith/ui-shell";
import { line } from "./parts.ts";

/** Takes what was found, and answers what is said beside each: its kind, and what tells it from another found of its
 *  name. */
// canon:b2hfhj — There is one entity per person across every role and every source
export function besideFound(found: Found): (one: Pick<Entity, "id" | "kind">) => View {
  const alike = apartIn(found);
  return ({ id, kind }) => {
    const apart = alike.get(id);
    return line(said(codeWord("entities", kind)), apart === undefined ? null : apartSaid(apart));
  };
}
/** Says it of one that was chosen, in plain words, since a link would leave the form with what was written in it. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const besideChosen = (reading: Reading<Chosen | undefined> | undefined): View | null =>
  chosenApart(reading as Reading<Chosen> | undefined, labelSaid);
/** Says it of one that the record names and that is still to be chosen: also that it is still being read, so that nobody is
 *  taken for the only one of a name before that is known. */
export const besideOffered = (reading: Reading<Chosen | undefined> | undefined): View | null =>
  reading?.is === "waiting" || (reading?.is === "read" && reading.value?.others.is === "waiting")
    ? said("screen.subject.who-waiting")
    : besideChosen(reading);
