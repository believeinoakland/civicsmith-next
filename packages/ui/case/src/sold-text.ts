// A member's word on a file that Civicsmith can't read all of, given once they opened it: whether a standard that is sold
// stands in it, or in it and others together.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import { act, field, form, layout, type Reading, said, type View } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { type Done, formOf, missing, small, told, valueIn } from "./parts.ts";

type Telling = {
  readonly readings: { readonly court: Reading<Answer<"courtNotice">> };
  readonly memory: { readonly done: Done };
};

/** The form for one file, or for a file with those named after it, all opened. `held` are the documents as they were
 *  read, by which it is known which files these are; `lacking` is the mark of what the member was told that nobody can
 *  open, which their word is without. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export function soldText(
  view: Telling,
  held: readonly Reading<HeldDocument>[],
  [document, ...beside]: readonly [string, ...string[]],
  lacking: string | null = null,
): View {
  const all = held.map(valueIn);
  const opened = (id: string) => {
    const capture = all.find((one) => one?.document === id)?.capture;
    return capture == null ? null : { document: id, capture };
  };
  const name = formOf(view, `sold-${document}`);
  return form(
    small(said(beside.length === 0 ? "screen.case.sold-open" : "screen.case.sold-open-all")),
    field({
      name,
      label: "screen.case.sold-what",
      takes: {
        one: (["none", "quoted", "whole"] as const).map((value) => ({
          value,
          words: said(codeWord("renditions.sold-text", value)),
        })),
      },
      choices: "plain",
    }),
    layout(
      "acts",
      act(OPS.saySoldText, {
        key: document,
        reason: "none",
        args: ({ chosen }) => {
          const says = chosen(name);
          if (says === null) return missing("screen.case.sold-needed");
          const [first, ...rest] = [document, ...beside].map(opened);
          return first == null || rest.includes(null)
            ? missing("screen.case.sold-unread")
            : {
                ...first,
                beside: rest.filter((one) => one !== null),
                lacking,
                says: says as "none" | "quoted" | "whole",
              };
        },
        ...told(view, OPS.saySoldText),
      }),
    ),
  );
}
