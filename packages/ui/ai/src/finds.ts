// What exploring found for a question: each find with the machine's judgment of it, which is a signal and no grade, and
// setting one aside.

import { codeWord, itemKindWords } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  hint,
  layout,
  moment,
  paragraph,
  type Reading,
  row,
  said,
  state,
  type View,
} from "@civicsmith/ui-shell";
import { type Names, named } from "./beside.ts";
import { spoken } from "./conversation.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Known, line, memberNamed, space } from "./parts.ts";

export type Finds = Answer<"finds">;
type Find = Finds["items"][number];

/** What the item of a find says of how it bears: the same words here as in the reader's queue. */
const OFFERED = itemKindWords({
  name: "find_offered",
  says: ["supports", "cuts_against", "unclear"],
} as unknown as Parameters<typeof itemKindWords>[0]);

/** What was found for the question and set aside, the newest first; nothing where none was. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const asideShown = (
  aside: Reading<{ readonly given: Finds }>,
  { names, known }: { readonly names: Names; readonly known: Known },
): View | null =>
  aside.is === "read" && aside.value.given.items.length === 0
    ? null
    : state(aside, ({ given: { items, next } }) => [
        layout("sheet", ...items.map((one) => findRow(one, names, known))),
        next === null ? null : layout("small", said("screen.assistant.finds-more")),
      ]);

/** What was found for the question, the newest first, whichever way it bears. */
// canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
export const findsShown = (
  finds: Reading<{ readonly given: Finds }>,
  { names, known }: { readonly names: Names; readonly known: Known },
): View =>
  state(
    finds,
    ({ given: { items, next } }) => [
      layout("small", said("screen.assistant.finds-says")),
      layout("sheet", ...items.map((one) => findRow(one, names, known))),
      next === null ? null : layout("small", said("screen.assistant.finds-more")),
    ],
    { none: ({ given: { items } }) => items.length === 0, empty: layout("small", said("screen.assistant.finds-none")) },
  );

// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function findRow({ find, found, heldLater, signal, at, setAside }: Find, names: Names, known: Known): View {
  const why = `aside-${find}`;
  const signals = OFFERED?.says(signal.bears) ?? null;
  return row({
    key: find,
    mark: hint(
      layout(
        "stack",
        signals === null
          ? null
          : paragraph(
              said({
                key: signals,
                values: { false_alarms: signal.falseAlarms.met, false_alarms_of: signal.falseAlarms.of },
              }),
            ),
        paragraph(signal.how === null ? said("screen.assistant.signal-untold") : spoken(signal.how)),
      ),
    ),
    words: named(found, names, known),
    end: said(signal.bears === "unclear" ? "screen.assistant.bears-unclear" : codeWord("basis", signal.bears)),
    beneath: moment(at),
    says: layout(
      "stack",
      heldLater === null
        ? null
        : layout("small", said("screen.assistant.held-later"), space, named(heldLater, names, known)),
      setAside === null
        ? layout(
            "stack",
            signal.bears === "cuts_against" ? layout("small", said("screen.assistant.aside-published")) : null,
            field({ name: why, label: "screen.assistant.aside-why", takes: "line", ownWords: true }),
            layout(
              "acts",
              act(OPS.setFindAside, {
                key: find,
                reason: "own",
                tone: "quiet",
                args: ({ typed }) => ({ find, why: typed(why).trim() || null }),
              }),
            ),
          )
        : layout(
            "small",
            line(said("screen.assistant.aside"), memberNamed(setAside.by), moment(setAside.at)),
            called("."),
          ),
    ),
  });
}
