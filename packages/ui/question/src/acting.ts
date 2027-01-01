// What the acts of this screen share: whether the question can be worked on, the notice of what a court can reach, and
// saying that something limited is cited knowingly.

import { personsToTick } from "@civicsmith/ui-apart";
import {
  field,
  type Given,
  layout,
  type OpRef,
  origin,
  type Phrase,
  type Reading,
  type RefusalCame,
  type SendStep,
  type SetAsideShown,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { member, space, type Turned, turning, untold, valueIn } from "./parts.ts";
import { isCutShort, type Onward, onwardIn, type Question, type QuestionView, type Shown } from "./seen.ts";

/** Whether what members do with its evidence is offered at all: a question that was divided takes no more. */
export const isWorked = ({ state }: Question): boolean => state !== "divided";
/** Whether what is shown is the question as it stands now, which an act on one thing cited changes; a reading that was
 *  written is never changed. */
export const isLive = ({ version }: Shown): boolean => version === null;

type Named = { readonly name: string };
const untoldOf = ({ readings: { court } }: QuestionView, op: Named): boolean =>
  court?.is === "read" && court.value.tell === true && !court.value.told.some(({ occasion }) => occasion === op.name);
/** That a court can reach what is not public, before a member's first act of a kind, where the team chose so. It stands
 *  once over the acts it is told before, and `told` marks each as it is done. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const courtOver = (view: QuestionView, ...ops: readonly Named[]): View | null =>
  ops.some((op) => view.offers(op) && untoldOf(view, op)) ? layout("note", said("screen.setup.court-says")) : null;
export const told = (
  view: QuestionView,
  op: Named,
): { readonly next?: (answer: unknown, given: unknown, send: SendStep) => Promise<void> } =>
  untoldOf(view, op)
    ? {
        next: async (_answer, _given, send) => {
          await send(OPS.toldOfCourt, { occasion: op.name });
        },
      }
    : {};

/** Citing something limited knowingly: asked for once an act was refused for want of it, and never before. `box` is the
 *  tick by which the member says so, `said` whether they did, and `refused` what the act does once it is refused. */
export function knowingly(view: QuestionView, key: string) {
  const { memory, remember } = view;
  const name = `limited-${key}`;
  const isAsked = memory.limited.includes(key);
  return {
    box: isAsked
      ? field({
          name,
          label: "screen.question.limited-cite",
          takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
        })
      : null,
    said: ({ ticked }: Given): boolean => isAsked && ticked(name).length > 0,
    refused: ({ code }: RefusalCame): void => {
      if (code === "target_limited" && !isAsked) remember({ limited: [...memory.limited, key] });
    },
  } as const;
}

/** Words that may name somebody who holds no public role: each such person is shown beside the field, for the member to
 *  say that they mean to name them. `paused` is for the field; `box` stands beneath it; `meant` is whom they mean; and
 *  `refused` asks of those whom the words don't name but what goes with them does. */
export function naming(view: QuestionView, at: string) {
  const { memory, readings, remember } = view;
  const mine = memory.persons?.field === at ? memory.persons : null;
  const read = mine === null ? null : valueIn(readings.persons);
  const { choices, more } = read === null ? { choices: [], more: null } : personsToTick(read);
  const name = `persons-${at}`;
  return {
    paused: (typed: string): void => {
      const words = typed.trim();
      remember({ persons: words === "" ? null : { field: at, words, also: mine?.also ?? [] } });
    },
    box:
      choices.length === 0
        ? null
        : together(
            field({
              name,
              label: "screen.notes.names-persons",
              help: "screen.notes.names-persons-help",
              takes: { any: choices },
              choices: "plain",
            }),
            more === null ? null : layout("small", more),
          ),
    meant: ({ ticked }: Given): readonly string[] => ticked(name),
    refused: ({ code, items }: RefusalCame): void => {
      if (code === "person_unacknowledged" && items !== undefined)
        remember({ persons: { field: at, words: mine?.words ?? "", also: items } });
    },
  } as const;
}

/** Whose words are taken up from a suggestion that the member could change: the suggestion's with their changes, or their
 *  own written in its place, which only they can say. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const ownWordsField = (name: string): View =>
  field({
    name,
    label: "screen.question.own-words",
    takes: { any: [{ value: "own", words: said("screen.question.own-words-yes") }] },
  });
export const changedAs = ({ ticked }: Given, name: string): "own_words" | "edited" =>
  ticked(name).length > 0 ? "own_words" : "edited";

/** That what was suggested here couldn't be read, or that there may be more of it: each asking answers so many
 *  suggestions. The ways to the rest stand with it, so that none is out of reach. `null` where all of it is here, or is
 *  still being read. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
export const suggestionsUntold = (
  reading: Reading<unknown> | undefined,
  all: readonly { readonly id: string }[] | undefined,
  pages: { readonly view: QuestionView; readonly list: Onward; readonly key: string } | null,
): View | null => {
  const turned = pages === null ? [] : onwardIn(pages.view.memory, pages.list);
  const next = all === undefined ? null : nextOf(all);
  const unread = reading?.is === "refused" || reading?.is === "unreached";
  if (!unread && next === null && (turned.length === 0 || all === undefined)) return null;
  return layout(
    "stack",
    unread
      ? layout("small", said("screen.question.suggestions-unread"), space, untold(reading))
      : layout("small", said("screen.question.suggestions-more")),
    pages === null ? null : turning(pages.key, turned, next, (to) => turnTo(pages.view, pages.list, to)),
  );
};
/** That those set aside of one kind couldn't be read, or may be more than these, with the ways on; `null` where all of
 *  them are here or still being read. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function asideRest(
  view: QuestionView,
  reading: Reading<unknown> | undefined,
  list: Onward | null,
  next: string | null,
): View | null {
  const turned = list === null ? [] : onwardIn(view.memory, list);
  const isUnread = reading?.is === "refused" || reading?.is === "unreached";
  if (!isUnread && next === null && turned.length === 0) return null;
  return layout(
    "stack",
    isUnread
      ? layout("small", said("screen.question.suggestions-unread"), space, untold(reading))
      : layout("small", said("screen.shell.aside-more")),
    list === null ? null : turning(list, turned, next, (to) => turnTo(view, list, to)),
  );
}
/** Where the next page of an answer without a position begins: at its last, where it is as long as one asking answers. */
export const nextOf = (all: readonly { readonly id: string }[]): string | null =>
  isCutShort(all) ? (all.at(-1)?.id ?? null) : null;
type Kept = Pick<Answer<"openSuggestedVersions">[number], "id" | "by" | "machine" | "aside" | "taken">;
/** Who set one aside, when and why, and who took it up since; and whose suggestion it was, where it was a member's. */
export const keptAside = (
  { id, by, machine, aside, taken }: Kept,
  byMachine: Phrase,
): Pick<SetAsideShown, "key" | "mark" | "by" | "reason" | "taken"> & { readonly suggestedBy: View | null } => ({
  key: String(id),
  ...(machine && { mark: origin({ by: "machine", facts: said(byMachine) }) }),
  by: aside === undefined ? null : { who: member(String(aside.by)), at: aside.at },
  reason: aside?.reason ?? null,
  ...(taken !== undefined && { taken: { by: member(String(taken.by)), at: taken.at } }),
  suggestedBy: machine ? null : layout("small", said("screen.question.suggested-by"), space, member(String(by))),
});
/** Turns one list to another page. */
export const turnTo = ({ memory, remember }: QuestionView, list: Onward, to: Turned): void =>
  remember({ onward: { ...memory.onward, [list]: to } });

/** Why, where a member may leave it unsaid. */
export const whyField = (name: string): View =>
  field({ name, label: "screen.question.why-optional", takes: "lines", ownWords: true });

/** What is typed in a field, `null` where nothing is. */
export const typedIn = ({ typed }: Given, name: string): string | null => {
  const words = typed(name).trim();
  return words === "" ? null : words;
};
/** Whether the caller is offered an act, so that the fields for it stand only where its button does. */
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
export const mayDo = (view: QuestionView, op: Pick<OpRef<never, never, never, "authored">, "name">): boolean =>
  view.me !== null && view.offers(op);
