// What the places a team chose tell of the world, as these screens show it: when each thing was last read at its source,
// and that no place was chosen, which is not that the places tell nothing.

import type { HeldPlace, PlaceBasis } from "@civicsmith/kernel-instance";
import { called, layout, link, type Phrase, type Reading, said, tag, together, type View } from "@civicsmith/ui-shell";
import { joined } from "./parts.ts";

/** A place by its name, or that this is still being read or could not be. */
export function placeNamed(held: Reading<readonly HeldPlace[]>, id: string): View {
  const name = held.is === "read" ? held.value.find(({ profile }) => profile === id)?.name : undefined;
  if (name !== undefined) return called(name);
  return said(held.is === "waiting" ? "screen.subject.name-waiting" : "screen.subject.name-unread");
}

/** A basis that is a reading: its day, then where it was read. */
const READING = /^(\d{4}-\d{2}-\d{2})(?:\s+(.*))?$/s;
const NOT_REREAD = "NOT_YET_REREAD";

/** How current a thing is, by what one place says of it: in a few words, and in full. */
function currency(basis: string, language: string): readonly [short: Phrase, full: Phrase] {
  if (basis === NOT_REREAD) return ["screen.elsewhere.not-reread", "screen.subject.current-not-reread"];
  const [, day, source] = READING.exec(basis) ?? [];
  if (day === undefined || Number.isNaN(Date.parse(day)))
    return ["screen.subject.current", { key: "screen.subject.current-told", values: { basis } }];
  const read = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(Date.parse(day));
  return [
    { key: "screen.elsewhere.read", values: { day: read } },
    source === undefined
      ? { key: "screen.subject.current-read", values: { day: read } }
      : { key: "screen.subject.current-read-at", values: { day: read, source } },
  ];
}

/** How current a thing is, by each different thing that the places giving it say. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
export const howCurrent = (bases: readonly Pick<PlaceBasis, "basis">[], language: string): View | null =>
  joined(
    [...new Set(bases.map(({ basis }) => basis))].map((basis) => {
      const [short, means] = currency(basis, language);
      return tag(short, { means });
    }),
    " ",
  );

/** That the team chose no place, or that those it chose tell nothing of what is asked; and where places are chosen. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const nothingFrom = (places: readonly string[], none: Phrase, untold: Phrase): View =>
  together(
    layout("note", said(places.length === 0 ? none : untold)),
    layout("links", link("/app/places", said("screen.places.title"))),
  );
