// The amounts of money that members read in the document's words, each leading to its own page.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  each,
  empty,
  layout,
  link,
  look,
  row,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { line, WHOLE_DOCUMENT } from "./parts.ts";
import type { DocumentView, Reads } from "./seen.ts";

/** The most amounts shown. */
const FIGURES = 100;
/** The page of an amount (`ui/subjects`' contract states its address), where it can be withdrawn. */
const figureAt = (id: string): string => screenAddress(["app", "money", ":subject"], { subject: id });

export const askFigures = (document: string): Ask<Reads["figures"]> =>
  each(
    look(OPS.factsFromPassage, { passage: { document, extent: WHOLE_DOCUMENT }, limit: FIGURES }),
    ({ facts: ids }) => (ids.length === 0 ? [] : [look(OPS.factLabelsOf, { ids })]),
  );

/** The amounts read from the document's words, each by what its source printed, what it is and how far along. One read
 *  from a table's row isn't among them. */
// canon:a91wgz — Document
// canon:8ghvb1 — Undetermined is a first-class answer
export const figuresRead = ({ readings: { figures } }: DocumentView): View =>
  section(
    "screen.document.figures-read",
    state(figures, ({ given: { more }, each: [read] }) =>
      together(
        read === undefined
          ? empty("screen.document.figures-read-none")
          : state(read, (labels) => {
              const shown = labels.flatMap(({ id, label }) => (label === null ? [] : [{ id, label }]));
              return shown.length === 0
                ? empty("screen.document.figures-read-none")
                : layout(
                    "sheet",
                    ...shown.map(({ id, label }) =>
                      row({
                        key: `figure-${id}`,
                        mark: withIcon("money"),
                        words: link(figureAt(id), called(`${label.figure} ${label.currency}`)),
                        beneath: line(
                          said(codeWord("money", label.kind)),
                          said(codeWord("money", label.stage ?? label.phase)),
                          label.inText?.amount === false ? said("screen.money.amount-not-found") : null,
                          label.beneath?.amount === false ? said("screen.money.amount-not-found-beneath") : null,
                        ),
                      }),
                    ),
                  );
            }),
        more ? layout("small", said("screen.document.figures-read-more")) : null,
      ),
    ),
    { means: "screen.document.figures-read-means" },
  );
