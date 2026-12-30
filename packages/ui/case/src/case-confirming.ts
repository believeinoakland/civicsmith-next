// What is given anew for each edition, though it may say the same as the last: what the case leaves out, and what its
// publisher says of the declared bias. Words from before the last edition are confirmed; and where nothing is written yet,
// the last edition's stand beside the field, for whoever would say the same again. They never stand in it.

import type { DraftSentence } from "@civicsmith/slice-case-drafts";
import { layout, list, said, strong, type View, written } from "@civicsmith/ui-shell";
import { type CaseView, type Draft, isChecked, mayWrite } from "./case-seen.ts";
import { statedAs } from "./case-statements.ts";
import { saving } from "./case-writing.ts";
import { asked, isOwner, line, sentences, small, valueIn } from "./parts.ts";

type Confirmed = "left_out" | "acknowledgment";
const mayGive = (view: CaseView, draft: Draft, part: Confirmed): boolean =>
  mayWrite(view, draft) && (part === "left_out" || isOwner(view));

/** Whether a part still waits to be confirmed for this edition: by the check, for an owner; for anybody else by the
 *  draft's copy, which knows nothing of a part written since it was drawn. */
function isUnconfirmed(view: CaseView, draft: Draft, part: Confirmed): boolean {
  if (isChecked(view, draft))
    return (valueIn(view.readings.check)?.given.faults ?? []).some(
      (one) => one.check === "statement_unconfirmed" && one.part === part,
    );
  const copy = valueIn(asked(view.readings.copy))?.copy ?? null;
  const { at } = draft.parts[part];
  if (copy === null || !copy.drawn.drawn || at === null || at > copy.drawn.at) return false;
  return copy.missing.missing.some((one) => one.check === "statement_unconfirmed" && one.part === part);
}

/** That a part is from before the last edition, and confirming it: `words` are its own, given back as they are. */
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
export const confirming = (view: CaseView, draft: Draft, part: Confirmed, words: () => unknown): View | null =>
  !isUnconfirmed(view, draft, part)
    ? null
    : layout(
        "stack",
        layout("note", said("screen.case.unconfirmed")),
        !mayGive(view, draft, part)
          ? null
          : layout(
              "acts",
              saving(view, {
                ...{ part, over: draft.parts[part].stamp, key: `confirm-${part}` },
                label: "screen.case.confirm",
                words,
              }),
            ),
      );

/** The draft that the last edition was published from, `null` where there is none that the reader can read. */
const lastDraft = ({ readings: { last } }: CaseView): Draft | null => {
  const drafts = valueIn(last)?.each[0];
  return drafts?.is === "read" ? valueIn(drafts.value.each[0]) : null;
};
/** Sentences as they are written once more: without a cite that the reader may not see, or that names what that draft
 *  leaves out, whose keys are its own. */
const onceMore = (all: readonly DraftSentence[]) =>
  all.map(({ text, as, framedBy, cites }) => ({
    ...{ text, as, framedBy },
    cites: cites.filter((cite) => "to" in cite && cite.to !== "exclusion"),
  }));

/** A part of that draft as it is written into this one: `null` where it says nothing. */
export function partAgain({ left_out: left, acknowledgment }: Pick<Draft["parts"], Confirmed>, part: Confirmed) {
  if (part === "acknowledgment") {
    const all = acknowledgment.words ?? [];
    return all.length === 0 ? null : onceMore(all);
  }
  const { sentences: all, exclusions } = left.words ?? { sentences: [], exclusions: [] };
  return all.length + exclusions.length === 0
    ? null
    : { sentences: onceMore(all), exclusions: exclusions.map(({ what, why }) => ({ key: null, what, why })) };
}

/** What the last edition said in a part that nothing is written in yet, and saying the same again. */
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
// canon:t8gkv3 — The completeness statement is an explicit authored act at publication, never prefilled
export function sayingAgain(view: CaseView, draft: Draft, part: Confirmed): View | null {
  const parts = lastDraft(view)?.parts ?? null;
  if (parts === null || !mayGive(view, draft, part)) return null;
  const words = partAgain(parts, part);
  if (words === null) return null;
  const { sentences: all, exclusions } =
    part === "left_out"
      ? (parts.left_out.words ?? { sentences: [], exclusions: [] })
      : { sentences: parts.acknowledgment.words ?? [], exclusions: [] };
  return layout(
    "box",
    strong(said("screen.case.again-last")),
    all.length === 0 ? null : list(all.map((one) => line(written(one.text), ...statedAs(one)))),
    exclusions.length === 0
      ? null
      : list(
          exclusions.map(({ what, why }) =>
            line(
              sentences(said("screen.case.left-out"), strong(written(what))),
              sentences(said("screen.case.why"), written(why)),
            ),
          ),
        ),
    small(said("screen.case.again-say")),
    layout(
      "acts",
      saving(view, {
        ...{ part, over: draft.parts[part].stamp, key: `again-${part}` },
        label: "screen.case.again",
        words: () => words,
      }),
    ),
  );
}
