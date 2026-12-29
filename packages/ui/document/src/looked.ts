// What an AI's own look through a limited document came to, and the switch by which its holder keeps AI from looking.
// It is drawn for whoever holds the document and could share it now, and asked for by nobody else.
import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  type Ask,
  act,
  called,
  each,
  fold,
  hint,
  layout,
  link,
  list,
  look,
  moment,
  paragraph,
  row,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { joined, line, placeOf, space } from "./parts.ts";
import type { DocumentView, Reads } from "./seen.ts";

type Look = NonNullable<Answer<"limitedLook">>;

/** Asks for it only where the document is limited and the caller could share it now, which nobody but its holder can. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export const lookedThrough = (document: string): Ask<Reads["looked"]> =>
  each(look(OPS.heldDocument, { document }), ({ limitedTo }: HeldDocument) =>
    limitedTo === null
      ? []
      : [
          each(look(OPS.limitedDocuments, { document, mine: false, after: null, limit: 1 }), ({ items }) =>
            items.some(({ mayOpen }) => mayOpen) ? [look(OPS.limitedLook, { document })] : [],
          ),
        ],
  );

const asking = (question: string, words: string): View =>
  link(screenAddress(["app", "question", ":subject"], { subject: question }), called(words));

/** Which AI read it, how much of it and when. */
const readBy = ({ at, by, whole }: NonNullable<Look["read"]>): View =>
  layout(
    "small",
    said(whole ? "screen.document.looks-read-whole" : "screen.document.looks-read-part"),
    space,
    line(joined(by.map(({ model, version }) => called(`${model} (${version})`))), moment(at)),
  );

/** The questions that it bears on, each with the passages and why. Words that a machine read or that the file hides are
 *  marked so, and whoever goes by a machine's reading is sent to the page. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const bearing = (bears: Look["bears"]): View =>
  bears.length === 0
    ? paragraph(said("screen.document.looks-none"))
    : together(
        paragraph(said("screen.document.looks-bears"), space, hint(said("screen.document.looks-hint"))),
        layout(
          "sheet",
          ...bears.map(({ question, words, passages }) =>
            row({
              key: `looks-bears-${question}`,
              words: asking(question, words),
              says:
                passages.length === 0
                  ? said("screen.document.looks-no-passage")
                  : list(
                      passages.map(({ place, words: own, machineRead, hidden, why }) =>
                        together(
                          line(
                            written(own),
                            placeOf(place as Parameters<typeof placeOf>[0]),
                            machineRead ? tag("screen.document.machine-read") : null,
                            hidden ? said("screen.document.hidden") : null,
                          ),
                          why === null ? null : layout("small", said("screen.document.looks-why"), space, written(why)),
                        ),
                      ),
                    ),
            }),
          ),
        ),
        bears.some(({ passages }) => passages.some(({ machineRead }) => machineRead))
          ? layout("note", said("screen.document.looks-check"))
          : null,
      );

/** Those that it was judged not to bear on, of which no notice comes: a wrong "no" is seen here or nowhere. They can be
 *  hundreds, so they are folded. */
const notBearing = (not: Look["not"]): View | null =>
  not.length === 0
    ? null
    : fold(
        "looks-not",
        "screen.document.looks-not-title",
        together(
          paragraph(said("screen.document.looks-not")),
          layout(
            "sheet",
            ...not.map(({ question, words, named }) =>
              row({
                key: `looks-not-${question}`,
                words: asking(question, words),
                ...(named !== null && { says: said({ key: "screen.document.looks-named", values: { named } }) }),
              }),
            ),
          ),
        ),
      );

/** Whether an AI may look through all that the member holds, and changing it. While no AI has been tested for it, that
 *  nothing is looked through either way is said beside it. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
const mayLook = (looks: Look["looks"], isUntested: boolean): View =>
  together(
    paragraph(strong(said(codeWord("watches", looks)))),
    // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
    isUntested ? layout("note", said("screen.document.looks-untested")) : null,
    layout(
      "acts",
      act(OPS.setLimitedLooks, {
        label: looks === "on" ? "screen.document.looks-stop" : "screen.document.looks-allow",
        tone: "quiet",
        args: () => ({ on: looks !== "on" }),
      }),
    ),
  );

/** Where nothing was read, or what was judged counts no more, one sentence says so whatever the cause: a cause could
 *  tell of a hidden project, or of somebody's limit. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const shown = ({ looks, read, bears, not }: Look): View =>
  subsection(
    "screen.document.looks",
    layout("small", said("screen.document.looks-only-you")),
    ...(read === null
      ? [paragraph(said("screen.document.looks-unread"))]
      : [readBy(read), bearing(bears), notBearing(not), layout("note", said("screen.document.looks-left-out"))]),
    mayLook(looks, read === null),
  );

export const looksFor = ({ readings }: DocumentView): View =>
  state(readings.looked, ({ each: [limited] }) =>
    limited === undefined
      ? together()
      : state(limited, ({ each: [found] }) =>
          found === undefined ? together() : state(found, (one) => (one === null ? together() : shown(one))),
        ),
  );
