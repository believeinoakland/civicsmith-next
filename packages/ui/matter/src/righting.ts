// Whether one part of the harm was put right, as a member states it, with what shows that. No share of it is given.

import { codeWord } from "@civicsmith/edge-words";
import { act, field, form, layout, said, subsection, type View } from "@civicsmith/ui-shell";
import { evidenceGiven, evidenceToChoose } from "./evidence.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, remakeOf } from "./laying-seen.ts";
import { type MatterView, wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { choosingAtOnce, courtBefore } from "./parts.ts";
import type { PutRight, RightedMade } from "./telling-seen.ts";

const HOW = [
  "remedied",
  "mitigated",
  "compensated",
  "acknowledged",
  "cannot_be_undone",
] as const satisfies readonly PutRight[];

/** The form for it. What was said before stands above it, and none of it is in the form. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function rightedForm(view: MatterView, made: RightedMade): View {
  const remake = remakeOf(view, made);
  const court = courtBefore(view.readings.court, "state_addressed");
  const [why, ticks] = [fieldOf(made, "righted-why"), fieldOf(made, "righted-questions")];
  return subsection(
    "screen.matter.say-righted",
    form(
      choosingAtOnce({
        name: fieldOf(made, "righted-is"),
        label: "screen.matter.righted",
        all: [
          { value: "yes", words: said("screen.matter.put-right") },
          { value: "no", words: said("screen.matter.not-put-right") },
        ],
        stands: made.isPutRight === null ? null : made.isPutRight ? "yes" : "no",
        choose: (value) => remake({ isPutRight: value === "yes" }),
      }),
      choosingAtOnce({
        name: fieldOf(made, "righted-how"),
        label: "screen.matter.righted-how",
        help: "screen.matter.righted-how-help",
        all: HOW.map((value) => ({ value, words: said(codeWord("breach-effects", value)) })),
        stands: made.how,
        choose: (value) => remake({ how: HOW.find((one) => one === value) ?? null }),
      }),
      field({
        name: why,
        label: "screen.matter.righted-why",
        help: "screen.matter.say-what-happened",
        takes: "lines",
        ownWords: true,
        most: 2000,
      }),
      evidenceToChoose(view, made, remake, {
        slot: "righted-by",
        label: "screen.matter.what-shows-it",
        look: "screen.matter.look-left-by",
        ticks,
      }),
      court.note,
      layout(
        "acts",
        act(OPS.stateAddressed, {
          key: fieldOf(made, "righted"),
          reason: "own",
          tone: "primary",
          ...court.after,
          args: (given) => {
            const says = wording(given, why);
            const shownBy = evidenceGiven(made, ticks, given);
            if (made.isPutRight === null) return { missing: "screen.matter.righted-needed" };
            if (says === null) return { missing: "screen.matter.righted-why-needed" };
            if (made.isPutRight && shownBy.length === 0) return { missing: "screen.matter.righted-shown-needed" };
            return {
              consequence: made.of.consequence,
              addressed: made.isPutRight,
              how: made.how,
              why: { words: says.words, drafted: null },
              shownBy,
            };
          },
          then: () => view.remember({ open: null }),
        }),
        leavingForm(view),
      ),
    ),
  );
}
