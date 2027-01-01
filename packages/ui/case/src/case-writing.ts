// Writing a part of a draft: over the words the member read, with everything they may not see given back as it was; and
// what each part says of who wrote it and how it began.

import type { DraftPart, PartShown } from "@civicsmith/slice-case-drafts";
import {
  act,
  expunged,
  type Given,
  layout,
  type Missing,
  origin,
  type Phrase,
  press,
  said,
  tag,
  type View,
} from "@civicsmith/ui-shell";
import type { CaseView, Draft, Memory, Writing } from "./case-seen.ts";
import { checkToo, draftOf, projectOf } from "./case-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { byAndWhen, formDone, line, small, space, told } from "./parts.ts";

type Write = Taken<"writeDraft">["parts"][number];
/** The sentences of a part as they are given back, each hidden cite named by where it stood. */
// canon:343836 — A write over a stale base is never silently applied
export const sentencesBack = (words: NonNullable<Draft["parts"]["account"]["words"]>): unknown[] =>
  words.map(({ text, cites, as, framedBy }, at) => ({
    ...{ text, as, framedBy },
    cites: cites.map((cite, place) => ("unseen" in cite ? { keep: { in: at, cite: place } } : cite)),
  }));

/** What saves one part: its words whole, over the stamp the member read. `form` is the form it is of, which begins
 *  empty again once it is saved; without one nothing was typed, and what is being written elsewhere stays open. */
export function saving(
  view: CaseView,
  given: {
    readonly part: DraftPart;
    readonly over: string;
    readonly words: (given: Given) => unknown | Missing;
    readonly key: string;
    readonly form?: string;
    readonly label?: Phrase;
    readonly tone?: "primary" | "quiet";
  },
): View {
  const { part, over, words, key, form, label, tone } = given;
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
    ...checkToo(view),
    ...(form !== undefined && { then: () => view.remember(left(view, form)) }),
  });
}

// ---- changing one entry of a part ----

/** What is remembered as a form is saved: it is empty, and closed where it was one that is opened. */
const left = (view: CaseView, form: string): Partial<Memory> => {
  const { writing } = view.memory;
  return { ...formDone(view, form), ...(writing?.form === form && { writing: null }) };
};

/** An entry of a part as it is being changed: what stood there as the member opened it; its form; where it stands now,
 *  `null` where it isn't there any more, or nowhere as they read it; and over which stamp it is saved. */
export type Changed<Entry> = {
  readonly was: Entry;
  readonly form: string;
  readonly at: number | null;
  readonly over: string;
};
/** What the member is changing among the entries of a part, `null` where it is nothing of these. An entry is found again
 *  by its key; a sentence, which has none, by being the very one they opened, wherever it was moved to since. */
export function changedIn<Entry>(
  { memory: { writing } }: CaseView,
  part: DraftPart,
  { stamp }: { readonly stamp: string },
  all: readonly Entry[],
  keyOf?: (one: Entry) => string,
): Changed<Entry> | null {
  if (writing === null || writing.part !== part || (writing.key === null) !== (keyOf === undefined)) return null;
  const { key, over, was } = writing;
  const at = writing.at ?? 0;
  const same = JSON.stringify(was);
  const now =
    keyOf !== undefined
      ? all.findIndex((one) => keyOf(one) === key)
      : over === stamp
        ? at
        : (all
            .flatMap((one, place) => (JSON.stringify(one) === same ? [place] : []))
            .toSorted((a, b) => Math.abs(a - at) - Math.abs(b - at))[0] ?? -1);
  const isThere = now >= 0 && now < all.length;
  // What isn't there any more is written as one more, at the end, over what stands now.
  return { was: was as Entry, form: writing.form, at: isThere ? now : null, over: isThere ? over : stamp };
}

/** Whether the member is writing a new entry of a part, which has a form of its own. */
export const isAdding = ({ memory: { writing } }: CaseView, part: DraftPart): boolean =>
  writing !== null && writing.part === part && writing.key === null && writing.at === null;

/** An entry as it is opened for changing over a stamp. The form is of that stamp, so one opened again over what somebody
 *  else wrote since is another form, and begins with their words. A new entry stands over nobody's. */
export const begunOver = (what: Pick<Writing, "part" | "key" | "at" | "was">, stamp: string): Writing => ({
  ...what,
  form: what.key === null && what.at === null ? `${what.part}-new` : `${what.part}-${what.key ?? what.at}-${stamp}`,
  over: stamp,
});

/** The button that opens what is written for changing it; and, once it is open, the one that leaves it as it was. */
export function opening(
  view: CaseView,
  what: Pick<Writing, "part"> & Partial<Pick<Writing, "key" | "at" | "was">> & { readonly stamp: string },
  label: Phrase,
  means: Phrase,
): View {
  const { part, key = null, at = null, was = null, stamp } = what;
  const { writing } = view.memory;
  const isOpen =
    writing !== null &&
    writing.part === part &&
    writing.key === key &&
    (key !== null ||
      (writing.over === stamp ? writing.at === at : JSON.stringify(writing.was) === JSON.stringify(was)));
  return press({
    key: `write-${part}-${key ?? at}`,
    label: isOpen ? "screen.case.leave-it" : label,
    means: isOpen ? "screen.case.leave-it-means" : means,
    tone: "quiet",
    does: () => view.remember({ writing: isOpen ? null : begunOver({ part, key, at, was }, stamp) }),
  });
}

/** That a part was changed since the member began to write in it, with going on from there. */
export const movedSince = (goOn: () => void, says: Phrase = "screen.case.moved"): View =>
  layout(
    "stack",
    layout("note", said(says)),
    layout("acts", press({ label: "screen.case.go-on", means: "screen.case.go-on-means", does: goOn })),
  );

/** Said where a part was changed since the member began to write in it: what stands now is above, and what they typed
 *  stays in the fields. `at` is where the entry they change stands now, and `null` where it is there no more: then what
 *  they typed is one more, and takes nobody's place. */
export const overtaken = (view: CaseView, { stamp }: { readonly stamp: string }, at?: number | null): View | null => {
  const { writing } = view.memory;
  if (writing === null) return null;
  if (at === null)
    return layout(
      "stack",
      layout("note", said("screen.case.moved-gone")),
      layout(
        "acts",
        press({
          label: "screen.case.leave-it",
          means: "screen.case.leave-it-means",
          tone: "quiet",
          does: () => view.remember({ writing: null }),
        }),
      ),
    );
  return writing.over === stamp
    ? null
    : movedSince(() => view.remember({ writing: { ...writing, over: stamp, at: at ?? writing.at } }));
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
