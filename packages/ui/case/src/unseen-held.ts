// What a copy that goes out holds and no page of it shows, as whoever sends it out is shown it first.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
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
const heldRow = ({ what, at, called: name, many, first, says, found }: Held, n: number): View =>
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
    ),
  });

/** The list, with what can't be told: a copy is never called clean for having nothing listed while something is untold. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8ghvb1 — Undetermined is a first-class answer
export const holdsSaid = (reading: Reading<Answer<"copyHolds">>): View =>
  layout(
    "box",
    strong(said("screen.case.holds-open")),
    state(reading, ({ read }) => {
      if (read === null) return paragraph(said("screen.case.holds-unread"));
      const { holds, untold } = read;
      return layout(
        "stack",
        holds.length === 0
          ? untold.length === 0
            ? paragraph(said("screen.case.holds-none"))
            : null
          : layout("stack", small(said("screen.case.holds-look")), layout("sheet", ...holds.map(heldRow))),
        untold.length === 0
          ? null
          : layout(
              "stack",
              paragraph(said("screen.case.holds-untold")),
              list(untold.map(({ why, at }) => line(said(codeWord("redaction.unseen", why)), placeSaid(at)))),
            ),
      );
    }),
  );
