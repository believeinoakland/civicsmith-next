// Whom or what a tie or a statement is about: the name that the record has for each, and what tells them from another of
// that name, asked anew for whoever reads, so that nobody is told of anybody more than they may see themselves.

import { codeWord } from "@civicsmith/edge-words";
import { apartIn, apartSaid, askChosen, type Chosen, chosenApart, type Found } from "@civicsmith/ui-apart";
import {
  type Ask,
  type Choice,
  called,
  field,
  layout,
  linkBeside,
  look,
  type Reading,
  said,
  screenAddress,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { line } from "./parts.ts";

/** The most names asked for at once. */
const LABELS = 500;
type Labels = Answer<"labelsOf">;
/** What came of one of the asks: the names of all, which is the first, or what tells one of them apart. */
export type AboutRead = Labels | Chosen;
const isLabels = (read: AboutRead): read is Labels => !("entity" in read);

const oncePer = (ids: readonly string[]): readonly string[] => [...new Set(ids)].slice(0, LABELS);
/** Asks for the names of these, and then, for each in turn, for what tells it apart. */
// canon:b2hfhj — There is one entity per person across every role and every source
export const askAbout = (ids: readonly string[], now: () => number): readonly Ask<AboutRead>[] =>
  ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: oncePer(ids) }), ...oncePer(ids).map((id) => askChosen(id, now))];

/** What the record calls one of them, where that was read. */
export const labelAmong = (each: readonly Reading<AboutRead>[], id: string): Labels[number] | undefined =>
  each.flatMap((one) => (one.is === "read" && isLabels(one.value) ? one.value : [])).find((one) => one.id === id);

/** What tells one of them from another of its name, to stand beside it, by the ids that were asked about; `null` where
 *  nobody else has the name, or that is still on its way. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function apartAmong(ids: readonly string[], each: readonly Reading<AboutRead>[], id: string): View | null {
  const nth = oncePer(ids).indexOf(id);
  const one = nth < 0 ? undefined : each[nth + 1];
  if (one === undefined) return null;
  if (one.is !== "read") return chosenApart(one);
  return isLabels(one.value) ? null : chosenApart({ is: "read", value: one.value });
}

/** Those found, to choose from, each with what tells it from another found of its name. */
// canon:b2hfhj — There is one entity per person across every role and every source
const offeredIn = (found: Found): readonly Choice[] => {
  const alike = apartIn(found);
  return found.items.map(({ id, label, kind }) => {
    const apart = alike.get(id);
    return {
      value: id,
      words: line(called(label), said(codeWord("entities", kind)), apart === undefined ? null : apartSaid(apart)),
    };
  });
};
/** The choice of one of them, and that there may be more, another of the same name among them. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const offering = (
  found: Found,
  name: string,
  choose: (one: { readonly id: string; readonly name: string }) => void,
): View =>
  together(
    field({
      name,
      label: "screen.ties.whom-which",
      takes: { one: offeredIn(found) },
      choices: "plain",
      atOnce: {
        stands: "",
        choose: (id) => {
          const one = found.items.find((item) => item.id === id);
          if (one !== undefined) choose({ id: one.id, name: one.label });
        },
      },
    }),
    found.next === null ? null : layout("small", said("screen.subject.choose-more")),
  );
/** One who is being chosen in a form, by name: it leads to their page beside this one, where what was filled in waits. */
export const chosenNamed = ({ id, name }: { readonly id: string; readonly name: string }): View =>
  linkBeside(screenAddress(["app", "person", ":subject"], { subject: id }), called(name));
