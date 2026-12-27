// What was said of a draft: comments, by members and by readers outside once a member took them in; what readers sent that
// waits; which of them the case is to carry; and commenting.

import { codeWord } from "@civicsmith/edge-words";
import type { DraftPart } from "@civicsmith/slice-case-drafts";
import {
  act,
  called,
  expunged,
  field,
  form,
  layout,
  row,
  said,
  section,
  state,
  subsection,
  tag,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  courtOver,
  formDone,
  formOf,
  isIn,
  isOwner,
  isUnread,
  line,
  missing,
  note,
  orNull,
  sentences,
  small,
  told,
  turning,
  valueIn,
} from "./parts.ts";
import { removingFrom, stillHeld } from "./review-removing.ts";
import { isOpen, MOST, type ReviewView, waitingIn, which } from "./review-seen.ts";
import { readerNamed } from "./review-shown.ts";

type Draft = Answer<"readDraft">;
type Comment = Answer<"commentsOnDraft">["items"][number];

/** The parts of a draft a comment may be on, by the names they have there. */
const PARTS = [
  ...["left_out", "scope", "findings", "says", "why_this_subject", "acknowledgment", "account", "what_changed"],
  ...["people", "disclosures", "title", "addressed", "area", "related_work"],
] as readonly DraftPart[];

/** Letting the case carry a comment, or carrying it no more, which an owner decides: a reader outside was told that an
 *  owner may. */
// canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
function carrying(view: ReviewView, draft: Draft, { comment, included, text }: Comment): View | null {
  if (!isOwner(view) || !contributes(view) || !isOpen(view, draft) || (text === null && !included)) return null;
  const { stamp, words } = draft.parts.comments;
  const now: readonly string[] = words ?? [];
  const next = included ? now.filter((one) => one !== comment) : [...now, comment];
  return act(OPS.writeDraft, {
    key: comment,
    label: included ? "screen.review-copy.carry-not" : "screen.review-copy.carry",
    tone: "quiet",
    reason: "none",
    args: () =>
      ({
        ...which(view),
        parts: [{ part: "comments", words: next.length === 0 ? null : next, over: stamp, began: null }],
      }) as unknown as Taken<"writeDraft">,
    ...told(view, OPS.writeDraft),
  });
}

const commentRow = (view: ReviewView, draft: Draft | null, one: Comment): View =>
  row({
    key: `comment-${one.comment}`,
    mark: withIcon("testimony"),
    words: one.text === null ? expunged : written(one.text),
    beneath: line(
      readerNamed(one.by),
      byAndWhen(null, one.at),
      one.on === null ? null : sentences(said("screen.review-copy.on"), said(codeWord("case-drafts", one.on))),
      one.included ? tag("screen.review-copy.carried", { as: "good" }) : null,
    ),
    says: one.text === null ? null : removingFrom(view, { at: "comment", comment: one.comment }),
    end: draft === null ? null : carrying(view, draft, one),
  });

/** Commenting oneself, on the whole draft or on one part of it. */
// canon:bf2v5e — Read and comment on a review copy
function commenting(view: ReviewView): View {
  const of = formOf(view, "comment");
  return form(
    courtOver(view, OPS.commentOnDraft),
    field({
      name: of,
      label: "screen.review-copy.comment",
      help: "screen.review-copy.comment-help",
      takes: "lines",
      ownWords: true,
      most: 2_000,
    }),
    field({
      name: `${of}-on`,
      label: "screen.review-copy.comment-on",
      help: "screen.review-copy.comment-on-help",
      takes: { one: PARTS.map((value) => ({ value, words: said(codeWord("case-drafts", value)) })) },
      choices: "menu",
    }),
    layout(
      "acts",
      act(OPS.commentOnDraft, {
        reason: "none",
        args: ({ typed, chosen }) => {
          const text = orNull(typed(of));
          const on = PARTS.find((one) => one === chosen(`${of}-on`)) ?? null;
          return text === null ? missing("screen.review-outside.comment-needed") : { ...which(view), on, text };
        },
        ...told(view, OPS.commentOnDraft),
        then: () => view.remember(formDone(view, "comment")),
      }),
    ),
  );
}

/** What readers sent that no member has taken in yet, in their own words, which join the draft once one does. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
function waiting(view: ReviewView): View {
  const read = asked(view.readings.waiting);
  const may = isIn(view) && contributes(view);
  return subsection(
    "screen.review-copy.waiting",
    layout(
      "stack",
      isOwner(view) ? null : small(said("screen.review-copy.waiting-owners")),
      state(read, ({ given, each }) => {
        const all = waitingIn(given, view.address.within ?? "");
        const isWhole =
          given.items.length < MOST && given.next === null && given.sources.every(({ failure }) => failure === null);
        return [
          all.length === 0
            ? isOwner(view)
              ? note(isWhole ? "screen.review-copy.waiting-none" : "screen.review-copy.waiting-part")
              : null
            : layout(
                "sheet",
                ...all.map(({ item, code, recipient }, place) => {
                  const one = each[place];
                  const held = valueIn(one);
                  return row({
                    key: `waiting-${item}`,
                    mark: withIcon("clock"),
                    words: held?.words == null ? said("screen.review-copy.waiting-unread") : written(held.words),
                    beneath: line(
                      said(
                        codeWord(
                          "review-copies.reading-sent.is",
                          code === "acknowledgment_waits" ? "acknowledgment" : "comment",
                        ),
                      ),
                      typeof recipient === "string" ? called(recipient) : null,
                      held === null || isUnread(one) ? null : byAndWhen(null, held.received),
                    ),
                    end: may
                      ? layout(
                          "acts",
                          act(OPS.recordReading, {
                            key: item,
                            reason: "none",
                            args: () => ({ project: view.address.subject ?? "", item }),
                            ...told(view, OPS.recordReading),
                            then: ({ written: { counts } }) => view.remember({ uncounted: counts === false }),
                          }),
                          act(OPS.discardItems, {
                            key: item,
                            tone: "quiet",
                            args: ({ reason }) => ({ items: [item], reason }),
                            ...told(view, OPS.discardItems),
                          }),
                        )
                      : null,
                  });
                }),
              ),
          all.length > 0 && !isWhole ? small(said("screen.review-copy.waiting-part")) : null,
        ];
      }),
      view.memory.uncounted ? note("screen.review-copy.uncounted") : null,
    ),
  );
}

/** Comments, those that wait, and one's own. */
export function comments(view: ReviewView, draft: Draft | null): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.review-copy.comments",
    layout(
      "stack",
      state(asked(readings.comments), ({ items, next }) => [
        items.length === 0 && memory.commentsOn.length === 0
          ? note("screen.review-copy.comments-none")
          : layout("sheet", ...items.map((one) => commentRow(view, draft, one))),
        turning("comments", memory.commentsOn, next, (commentsOn) => remember({ commentsOn })),
      ]),
      draft !== null && isOwner(view) && isOpen(view, draft) ? small(said("screen.review-copy.carry-say")) : null,
      stillHeld(memory.stillInInbox),
      draft !== null && isOpen(view, draft) ? commenting(view) : null,
      isIn(view) ? waiting(view) : null,
    ),
    { means: "screen.review-copy.comments-means" },
  );
}
