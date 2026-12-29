// The other sums of money in a document whose amount counts: each as it stands there, with what a member said that it is;
// and saying of several at once what they are.

import {
  act,
  field,
  form,
  layout,
  press,
  row,
  said,
  strong,
  subsection,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { naming, type Of } from "./answer-shown.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, mayLay, openForm, questionPlace, type SumsMade, settled } from "./laying-seen.ts";
import { wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { byWhom, courtBefore, firstOf, line, small, theRest, wordsOf } from "./parts.ts";
import { listKey } from "./rule-seen.ts";
import { documentNamed } from "./things.ts";

/** Every other sum of money in a document whose amount counts, by its document, with the way to say what those of one
 *  are. One whose amount can't be read has no act: nobody can answer for it. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
export function sumsShown(of: Of): View | null {
  const {
    view,
    known: { things },
    rule,
    question,
  } = of;
  const { sums } = question;
  if (sums.length === 0) return null;
  const key = listKey(rule, question, "sums");
  const pair = mayLay(of);
  const shown = firstOf(sums, key, view.memory.whole);
  return together(
    strong(said("screen.matter.other-sums")),
    ...[...new Set(shown.map(({ document }) => String(document)))].map((document) => {
      const its = shown.filter((one) => String(one.document) === document);
      return layout(
        "stack",
        small(documentNamed(things, document)),
        layout(
          "sheet",
          ...its.map(({ sum, read, said: is, by, at }, nth) =>
            row({
              key: `sum-${document}-${sum ?? `unread-${nth}`}`,
              words: written(read),
              beneath:
                sum === null
                  ? said("screen.matter.sum-unread")
                  : is === null
                    ? said("screen.matter.sum-unsaid")
                    : line(
                        naming("screen.matter.sum-said", wordsOf(is)),
                        by === null || at === null ? null : byWhom(String(by), at),
                      ),
            }),
          ),
        ),
        pair === null || its.every(({ sum }) => sum === null)
          ? null
          : layout(
              "acts",
              press({
                key: `sums ${document}`,
                label: "screen.matter.say-sums",
                means: "screen.matter.opens-form-means",
                does: () =>
                  openForm(view, {
                    of: pair,
                    place: questionPlace(rule, question),
                    does: "sums",
                    question: question.question,
                    document,
                  }),
              }),
            ),
      );
    }),
    theRest(sums, key, view),
  );
}

/** The form for it: which sums, and one text for them all. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function sumsForm({ view, known: { things }, question }: Of, made: SumsMade): View {
  const court = courtBefore(view.readings.court, "say_of_sums");
  const [which, words] = [fieldOf(made, "which-sums"), fieldOf(made, "what-sums")];
  return subsection(
    "screen.matter.say-sums",
    form(
      layout("note", said("screen.matter.say-sums-says")),
      small(documentNamed(things, made.document)),
      field({
        name: which,
        label: "screen.matter.which-sums",
        takes: {
          any: question.sums.flatMap(({ document, sum, read }) =>
            sum === null || String(document) !== made.document ? [] : [{ value: sum, words: written(read) }],
          ),
        },
        choices: "plain",
      }),
      field({
        name: words,
        label: "screen.matter.what-sums",
        help: "screen.matter.sums-words-help",
        takes: "lines",
        ownWords: true,
        most: 2000,
      }),
      court.note,
      layout(
        "acts",
        act(OPS.sayOfSums, {
          key: fieldOf(made, "say-sums"),
          tone: "primary",
          ...court.after,
          args: (given) => {
            const sums = given.ticked(which);
            if (sums.length === 0) return { missing: "screen.matter.sums-needed" };
            const is = wording(given, words);
            if (is === null) return { missing: "screen.matter.what-sums-needed" };
            return { ...made.of, question: made.question, document: made.document, sums, is };
          },
          then: settled(view),
        }),
        leavingForm(view),
      ),
    ),
  );
}
