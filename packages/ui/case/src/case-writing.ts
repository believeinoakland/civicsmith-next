// Writing a part of a draft: over the words the member read, with everything they may not see given back as it was; and
// what each part says of who wrote it and how it began.

import type { DraftPart, PartShown } from "@civicsmith/slice-case-drafts";
import {
  act,
  expunged,
  layout,
  type Missing,
  type Given,
  origin,
  type Phrase,
  press,
  said,
  tag,
  type View,
} from "@civicsmith/ui-shell";
import type { CaseView, Draft, Writing } from "./case-seen.ts";
import { draftOf, projectOf } from "./case-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { byAndWhen, line, small, space, told } from "./parts.ts";

type Write = Taken<"writeDraft">["parts"][number];
/** The sentences of a part as they are given back, each hidden cite named by where it stood. */
// canon:343836 — A write over a stale base is never silently applied
export const sentencesBack = (words: NonNullable<Draft["parts"]["account"]["words"]>): unknown[] =>
  words.map(({ text, cites, as, framedBy }, at) => ({
    ...{ text, as, framedBy },
    cites: cites.map((cite, place) => ("unseen" in cite ? { keep: { in: at, cite: place } } : cite)),
  }));

/** What saves one part: its words whole, over the stamp the member read. */
export function saving(
  view: CaseView,
  given: {
    readonly part: DraftPart;
    readonly over: string;
    readonly words: (given: Given) => unknown | Missing;
    readonly key: string;
    readonly label?: Phrase;
    readonly tone?: "primary" | "quiet";
  },
): View {
  const { part, over, words, key, label, tone } = given;
  return act(OPS.writeDraft, {
    key,
    ...(label !== undefined && { label }),
    ...(tone !== undefined && { tone }),
    reason: "none",
    args: (what) => {
      const made = words(what);
      return made !== null && typeof made === "object" && "missing" in made
        ? (made as Missing)
        : {
            project: projectOf(view.address),
            draft: draftOf(view.address) ?? "",
            parts: [{ part, words: made, over, began: null } as unknown as Write],
          };
    },
    ...told(view, OPS.writeDraft),
    then: () => view.remember({ writing: null, done: view.memory.done + 1 }),
  });
}

/** Whether the member is writing one sentence or entry of a part, or a new one (`null`). */
export const isWriting = ({ memory: { writing } }: CaseView, part: DraftPart, at: number | null): boolean =>
  writing !== null && writing.part === part && writing.at === at;

/** The button that opens what is written for changing it; and, once it is open, the one that leaves it as it was. */
export function opening(view: CaseView, writing: Writing, label: Phrase, means: Phrase): View {
  const isOpen = isWriting(view, writing.part, writing.at);
  return press({
    key: `write-${writing.part}-${writing.at}`,
    label: isOpen ? "screen.case.leave-it" : label,
    means: isOpen ? "screen.case.leave-it-means" : means,
    tone: "quiet",
    does: () => view.remember({ writing: isOpen ? null : writing }),
  });
}

/** Said where somebody else changed a part since the member began to write in it: what stands now is above, and what
 *  they typed stays in the fields. */
export const overtaken = (view: CaseView, { parts }: Draft): View | null => {
  const { writing } = view.memory;
  return writing === null || parts[writing.part].stamp === writing.over
    ? null
    : layout(
        "stack",
        layout("note", said("screen.case.moved")),
        layout(
          "acts",
          press({
            label: "screen.case.go-on",
            means: "screen.case.go-on-means",
            does: () => view.remember({ writing: { ...writing, over: parts[writing.part].stamp } }),
          }),
        ),
      );
};

type Shown = Pick<PartShown<DraftPart>, "by" | "at" | "began" | "removed">;
/** Who wrote a part as it stands and when; that it began as a machine's draft, and whether it was changed since; and,
 *  where its words were removed for good, that. */
// canon:xx89t3 — Every authored act is attributed
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export function writtenBy({ by, at, began, removed }: Shown): View | null {
  if (removed !== null) return small(expunged, space, byAndWhen(removed.by, removed.at));
  if (by === null && began === null) return null;
  return small(
    line(
      by === null ? null : byAndWhen(by, at),
      began === null ? null : origin({ by: "machine", facts: said("screen.case.began-machine") }),
      began === null ? null : said(began.edited ? "screen.case.began-edited" : "screen.case.began-as-is"),
      began !== null && "edition" in began ? tag("screen.case.began-edition") : null,
    ),
  );
}
