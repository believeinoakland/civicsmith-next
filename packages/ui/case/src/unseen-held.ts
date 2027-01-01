// What a copy that goes out holds and no page of it shows, as whoever sends it out is shown it first.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  fold,
  layout,
  list,
  paragraph,
  type Reading,
  row,
  said,
  state,
  strong,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { line, small } from "./parts.ts";

type Read = NonNullable<Answer<"copyHolds">["read"]>;
type Held = Read["holds"][number];

/** Where in the copy a thing stands, as a reader finds it: a page by its number from 1, and any other place by its name. */
function placeSaid(at: Held["at"]): View | null {
  if (at === null) return null;
  return at.kind === "pdf-page"
    ? said({ key: "screen.case.holds-page", values: { count: at.page + 1 } })
    : called(at.ref);
}
const heldRow = ({ what, at, called: name, many, first, says, found, more }: Held, n: number): View =>
  row({
    key: `holds-${n}`,
    mark: withIcon(found.length > 0 ? "refused" : "hint"),
    words: strong(said(codeWord("redaction.unseen", what))),
    beneath: line(
      name === null
        ? null
        : what === "names"
          ? said(codeWord("redaction.unseen", name as Parameters<typeof codeWord<"redaction.unseen">>[1]))
          : called(name),
      placeSaid(at),
      many === null ? null : said({ key: "screen.case.holds-many", values: { count: many } }),
      first === null ? null : said({ key: "screen.case.holds-from", values: { count: first } }),
    ),
    says: layout(
      "stack",
      says === null ? null : written(says),
      found.length === 0 ? null : line(said("screen.case.holds-home"), ...found.map(({ words }) => written(words))),
      more ? said("screen.case.holds-home-more") : null,
    ),
  });

/** How many things of one kind stand open beside each other, and how many places one sentence names. */
const OPEN_MOST = 5;
const PLACES_MOST = 12;

/** The things by their kind, each of a kind in which a home was found first, and all of those open; of the others the
 *  first few, and the rest on a press: a long file may have hundreds of comments. */
function heldRows(holds: readonly Held[]): readonly View[] {
  const kinds = new Map<Held["what"], (readonly [Held, number])[]>();
  for (const [n, one] of holds.entries()) {
    const its = kinds.get(one.what) ?? [];
    kinds.set(one.what, its);
    its.push([one, n]);
  }
  const hasFound = ([one]: readonly [Held, number]): boolean => one.found.length > 0;
  return [...kinds]
    .sort(([, a], [, b]) => Number(b.some(hasFound)) - Number(a.some(hasFound)))
    .flatMap(([what, its]) => {
      const others = its.filter((one) => !hasFound(one));
      const rest = others.slice(others.length > OPEN_MOST + 1 ? OPEN_MOST : others.length);
      const open = [...its.filter(hasFound), ...others.slice(0, others.length - rest.length)];
      return [
        ...open.map(([one, n]) => heldRow(one, n)),
        ...(rest.length === 0
          ? []
          : [
              fold(
                `holds-rest-${what}`,
                { key: "screen.case.holds-rest", values: { count: rest.length } },
                layout("sheet", ...rest.map(([one, n]) => heldRow(one, n))),
              ),
            ]),
      ];
    });
}

/** What can't be told, a line for each cause, with the places where. */
function untoldLines(untold: Read["untold"]): readonly View[] {
  const causes = new Map<Read["untold"][number]["why"], View[]>();
  for (const { why, at } of untold) {
    const places = causes.get(why) ?? [];
    causes.set(why, places);
    const place = placeSaid(at);
    if (place !== null) places.push(place);
  }
  return [...causes].map(([why, places]) => {
    const rest = places.slice(PLACES_MOST);
    return layout(
      "stack",
      line(said(codeWord("redaction.unseen", why)), ...places.slice(0, PLACES_MOST)),
      rest.length === 0
        ? null
        : fold(
            `holds-places-${why}`,
            { key: "screen.case.holds-places", values: { count: rest.length } },
            line(...rest),
          ),
    );
  });
}

/** What isn't looked for in a file of each format, which the list can't tell; `null` for one that is shown whole. */
const MISSED = {
  pdf: "screen.case.holds-missed-pdf",
  docx: "screen.case.holds-missed-text",
  odt: "screen.case.holds-missed-text",
  xlsx: "screen.case.holds-missed-spreadsheet",
  ods: "screen.case.holds-missed-spreadsheet",
  pptx: "screen.case.holds-missed-presentation",
  odp: "screen.case.holds-missed-presentation",
  html: "screen.case.holds-missed-web",
  ...{ delimited: null, text: null, json: null, xml: null, jpeg: null, png: null },
} as const satisfies Readonly<Record<NonNullable<Read["format"]>, `screen.case.${string}` | null>>;

/** The list, with what isn't looked for in such a file and what can't be told: a copy is never called clean for having
 *  nothing listed while something is untold, and its list is never called complete. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8ghvb1 — Undetermined is a first-class answer
export const holdsSaid = (reading: Reading<Answer<"copyHolds">>): View =>
  layout(
    "box",
    strong(said("screen.case.holds-open")),
    state(reading, ({ read }) => {
      if (read === null) return paragraph(said("screen.case.holds-unread"));
      const { format, holds, untold } = read;
      const missed = format === null ? null : MISSED[format];
      return layout(
        "stack",
        holds.length === 0
          ? untold.length === 0
            ? paragraph(said("screen.case.holds-none"))
            : null
          : layout("stack", small(said("screen.case.holds-look")), layout("sheet", ...heldRows(holds))),
        missed === null ? null : paragraph(said(missed)),
        untold.length === 0
          ? null
          : layout("stack", paragraph(said("screen.case.holds-untold")), list(untoldLines(untold))),
      );
    }),
  );
