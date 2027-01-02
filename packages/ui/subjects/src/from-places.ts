// What the rules of the team's places give a screen to choose from: the place a thing comes from, by its name; how
// current it is there; and what is said where there is nothing to choose.

import type { HeldPlace, PlaceBasis } from "@civicsmith/kernel-instance";
import {
  type Ask,
  called,
  layout,
  link,
  look,
  type Phrase,
  press,
  type Reading,
  type RowParts,
  row,
  type ScreenView,
  said,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { atTimes, dot, ELSEWHERE, gapless, note, UNTOLD, writtenOut } from "./parts.ts";

type Held = readonly HeldPlace[];
/** Every place this release holds, for their names. */
export type PlacesRead = { readonly places?: Held };
export const askPlaces = (): Ask<Held> => look(OPS.heldPlaces, {});

/** What of a screen this rests on: the places it read, and the member's language. */
export type FromPlaces = Pick<ScreenView<PlacesRead, never>, "readings" | "liking">;

export const placeNamed = (reading: Reading<Held> | undefined, id: string): View => {
  if (reading?.is !== "read")
    return said(UNTOLD[reading === undefined || reading.is === "waiting" ? "waiting" : "unread"]);
  const name = reading.value.find(({ profile }) => profile === id)?.name;
  return name === undefined ? said(UNTOLD.unread) : called(name);
};

/** A basis that is a reading: its day, then where it was read. */
const READING = /^(\d{4}-\d{2}-\d{2})(?:\s+(.*))?$/s;
const NOT_REREAD = "NOT_YET_REREAD";
function currency(basis: string, language: string): Phrase {
  if (basis === NOT_REREAD) return "screen.subject.current-not-reread";
  const [, day, source] = READING.exec(basis) ?? [];
  if (day === undefined) return { key: "screen.subject.current-told", values: { basis } };
  const read = writtenOut(day, language);
  return source === undefined
    ? { key: "screen.subject.current-read", values: { day: read } }
    : { key: "screen.subject.current-read-at", values: { day: read, source } };
}

/** The mark that says how current a thing is, one for each place that gives it, by the place's name where there are
 *  several (`isNamed`): here, or in what stands beside it. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export const howCurrent = (
  { readings, liking }: FromPlaces,
  bases: readonly PlaceBasis[],
  isNamed = bases.length > 1,
): View =>
  together(
    ...bases.flatMap(({ profile, basis }, nth) => [
      nth === 0 ? null : dot,
      isNamed ? together(placeNamed(atTimes(readings.places), profile), gapless) : null,
      tag("screen.subject.current", { means: currency(basis, liking.language) }),
    ]),
  );
/** What one place says of something, by the place's name, with how current that is. */
export const saidBy = (view: FromPlaces, basis: PlaceBasis, says: View): View =>
  together(
    placeNamed(atTimes(view.readings.places), basis.profile),
    called(": "),
    says,
    gapless,
    howCurrent(view, [basis]),
  );

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export const placesDiffer = (): View => undetermined(said("screen.subject.places-differ"));
/** What the places call a thing by one key, each name once, and that they differ on it. */
export const calledApart = (labels: readonly string[]): View =>
  together(called([...new Set(labels)].join(" / ")), called(", "), placesDiffer());

/** That no place was chosen, which is not that the places give nothing; and where one is chosen. `says` stands where there
 *  is something to choose all the same. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const noPlaces = (says: Phrase = "screen.subject.places-none"): View =>
  together(note(says), layout("links", link(ELSEWHERE.places, said("screen.places.title"))));

/** One that can be chosen, as its row shows it. */
type Entry = { readonly value: string; readonly shown: Pick<RowParts, "words" | "beneath" | "says"> };
/** Choosing one of what the places give: each as a row with its way to choose it, and then the chosen one alone. A mark can
 *  be opened in a row without choosing it, as it can't where the whole is a field. Beneath them stands what the member may
 *  say in their place (`own`), which no place gives: where that is all there is, nothing is said of how current it is. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export function chooseEntry(given: {
  readonly key: string;
  readonly help: Phrase | null;
  readonly entries: readonly Entry[];
  readonly own?: Entry;
  readonly chosen: string | null;
  readonly change: (value: string | null) => void;
}): View {
  const { key, chosen, change, own } = given;
  const entries = [...given.entries, ...(own === undefined ? [] : [own])];
  const one = entries.find(({ value }) => value === chosen);
  return layout(
    "stack",
    one === undefined && given.help !== null ? note(given.help) : null,
    layout(
      "sheet",
      ...(one === undefined ? entries : [one]).map(({ value, shown }) =>
        row({
          key: value,
          ...shown,
          end: press({
            key: `${key}-${value}`,
            label: one === undefined ? "screen.subject.choose-this" : "screen.subject.choose-other",
            means: one === undefined ? "screen.subject.choose-this-means" : "screen.subject.choose-other-means",
            tone: "quiet",
            does: () => change(one === undefined ? value : null),
          }),
        }),
      ),
    ),
    given.entries.length === 0
      ? null
      : layout("note", tag("screen.subject.current-all", { means: "screen.subject.current-all-means" })),
  );
}
