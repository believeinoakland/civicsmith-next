// One row through the files that speak of it: its versions in the order of those files, and the rows that amend it or that
// it amends, which are states of one entry.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  fold,
  layout,
  moment,
  paragraph,
  press,
  row,
  said,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { asked, asText, line, sentences, space, turning } from "./parts.ts";
import { cellsListed, rowNamed } from "./registers-cells.ts";
import { citedSo, citeIt } from "./registers-citing.ts";
import { cameSaid, datedSaid } from "./registers-files.ts";
import { AMENDING_SHOWN, amendingOf, type RegistersView, type Row } from "./registers-seen.ts";

type Version = Row["latest"];

/** What a row amends or what amends it: all are one entry, and are never added together. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function amendmentSaid(one: Row): View | null {
  const { of, by } = one.amendment;
  if (of === null && by.length === 0) return null;
  return paragraph(
    sentences(
      of === null ? null : strong(said(codeWord("registers", of === "not_held" ? "not_held" : "held"))),
      by.length === 0 ? null : strong(said({ key: "screen.registers.amended-by", values: { count: by.length } })),
      amendingOf(one).length === 0 ? null : said("screen.registers.one-entry"),
    ),
  );
}

/** Whether there is more of a row than its latest version. */
const hasMore = (one: Row): boolean => one.versions > 1 || amendingOf(one).length > 0;
/** The way to a row's versions and to the rows of the same entry. */
export const versionsAt = ({ memory, remember }: RegistersView, one: Row): View | null => {
  const id = asText(one.row);
  return hasMore(one)
    ? press({
        key: `${id}-versions`,
        label: one.versions > 1 ? "screen.registers.versions-show" : "screen.registers.entry-show",
        means: "screen.registers.versions-show-means",
        tone: "quiet",
        on: memory.opened === id,
        does: () => remember({ opened: memory.opened === id ? null : id, openedOn: [] }),
      })
    : null;
};

const cellsOf = (key: string, { cells, heldFrom }: Version): View =>
  heldFrom === null
    ? fold(key, "screen.registers.whole-row", cellsListed(cells))
    : paragraph(strong(said("screen.registers.row-held")));
const fileSaid = ({ from, at }: Version): View =>
  line(datedSaid(from.dated), cameSaid(from), together(said("screen.registers.brought-in"), space, moment(asText(at))));
/** A version, by the first file in order that has the row so, and citing it. */
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
const versionRow = (view: RegistersView, id: string, version: Version): View => {
  const file = asText(version.from.file);
  const citable = { key: `${id}-${file}`, row: id, version, document: asText(version.document) };
  return row({
    key: `${id}-${file}`,
    mark: withIcon("document"),
    words: [
      rowNamed(version.cells),
      ...(version.order === "out_of_order"
        ? []
        : [space, tag(codeWord("registers", version.order), { as: "plain" as const })]),
    ],
    beneath: fileSaid(version),
    says: layout(
      "stack",
      cellsOf(`version-${id}-${file}`, version),
      layout("acts", citeIt(view, citable, "screen.registers.cite-version")),
      citedSo(view, citable),
    ),
  });
};

/** The versions of the row that is opened, those out of order apart; and the rows of the same entry. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
export function versionsOf(view: RegistersView, one: Row): View | null {
  const { memory, readings, remember } = view;
  const id = asText(one.row);
  if (memory.opened !== id) return null;
  return layout(
    "box",
    state(asked(readings.opened), ({ given: { row: whole, items, next }, each }) => {
      const inPlace = items.filter(({ order }) => order !== "out_of_order");
      const apart = items.filter(({ order }) => order === "out_of_order");
      const amending = amendingOf(whole);
      return layout(
        "stack",
        paragraph(strong(said("screen.registers.versions-title"))),
        layout("small", said("screen.registers.served-order")),
        inPlace.length === 0 ? null : layout("sheet", ...inPlace.map((version) => versionRow(view, id, version))),
        apart.length === 0
          ? null
          : together(
              layout("small", said("screen.registers.versions-apart")),
              layout("sheet", ...apart.map((version) => versionRow(view, id, version))),
            ),
        turning(`versions-${id}`, memory.openedOn, next, (openedOn) => remember({ openedOn })),
        each.length === 0
          ? null
          : together(
              paragraph(strong(said("screen.registers.entry-title")), called(" "), said("screen.registers.one-entry")),
              layout(
                "sheet",
                ...each.map((reading) =>
                  state(reading, ({ row: other }) =>
                    row({
                      key: `${id}-${asText(other.row)}`,
                      mark: withIcon("capture"),
                      words: [
                        rowNamed(other.latest.cells),
                        space,
                        tag(
                          other.row === whole.amendment.of
                            ? "screen.registers.is-amended"
                            : "screen.registers.amends-it",
                          { as: "plain" },
                        ),
                      ],
                      beneath: fileSaid(other.latest),
                      says: cellsOf(`entry-${id}-${asText(other.row)}`, other.latest),
                    }),
                  ),
                ),
              ),
              amending.length > AMENDING_SHOWN ? layout("small", said("screen.registers.entry-more")) : null,
            ),
      );
    }),
  );
}
