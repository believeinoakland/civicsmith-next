// What the acts of this screen share: whether the question can be worked on, the notice of what a court can reach, and
// saying that something limited is cited knowingly.

import {
  field,
  type Given,
  layout,
  type OpRef,
  type RefusalCame,
  type SendStep,
  said,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import type { Question, QuestionView, Shown } from "./seen.ts";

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
          takes: { any: [{ value: "yes", words: said("screen.question.limited-cite-yes") }] },
        })
      : null,
    said: ({ ticked }: Given): boolean => isAsked && ticked(name).length > 0,
    refused: ({ code }: RefusalCame): void => {
      if (code === "target_limited" && !isAsked) remember({ limited: [...memory.limited, key] });
    },
  } as const;
}

/** What is typed in a field, `null` where nothing is. */
export const typedIn = ({ typed }: Given, name: string): string | null => {
  const words = typed(name).trim();
  return words === "" ? null : words;
};
/** Whether the caller is offered an act, so that the fields for it stand only where its button does. */
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
export const mayDo = (view: QuestionView, op: Pick<OpRef<never, never, never, "authored">, "name">): boolean =>
  view.me !== null && view.offers(op);
