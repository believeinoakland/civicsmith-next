// Asking to join a project, what became of it, and answering whoever asks: on Projects and on the project's own page.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  moment,
  type Reading,
  row,
  said,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { courtBefore, orNull, REMARK_MAX, remarkOf, sentences } from "./parts.ts";

export type Request = Answer<"joinRequests">[number];
type Court = Reading<Answer<"courtNotice">>;

/** The member's last request that stands as given, among those they are told of. */
export const lastOf = (all: readonly Request[], member: string | undefined, stands?: Request["state"]) =>
  all.filter((one) => one.member === member && (stands === undefined || one.state === stands)).at(-1);

/** What became of a member's last request to join, where they made one: when they asked, and what its owners said. */
export function requested(request: Request | undefined, stands: Request["state"]): View | null {
  const what =
    stands === "open"
      ? said("screen.projects.you-asked")
      : stands === "declined"
        ? said("screen.projects.was-declined")
        : null;
  return what === null
    ? null
    : sentences(
        what,
        request === undefined ? null : moment(request.at),
        request === undefined ? null : remarkOf(request.answerComment, request.answerWords),
      );
}

export const withdrawing = (project: string): View =>
  act(OPS.withdrawRequest, {
    on: project,
    label: "screen.projects.withdraw",
    tone: "quiet",
    args: () => ({ project }),
  });

/** Asking to join, with why if the member likes. */
// canon:cecz6q — A member may ask to join a discoverable project
export const askingToJoin = (project: string, court: Court): View => {
  const before = courtBefore(court, OPS.requestToJoin.name);
  return fold(
    `join-${project}`,
    "screen.projects.ask",
    form(
      field({
        name: `join-${project}`,
        label: "screen.projects.ask-words",
        help: "screen.projects.ask-words-help",
        takes: "line",
        most: REMARK_MAX,
        ownWords: true,
      }),
      before.note,
      act(OPS.requestToJoin, {
        on: project,
        args: ({ typed }) => ({ project, comment: orNull(typed(`join-${project}`)) }),
        ...before.after,
      }),
    ),
  );
};

/** An open request, answered here by an owner; `to` names the project where the list is of several, and `beside` is what
 *  stands beside its words. What a court can reach is told once, by whoever draws the list. An administrator who doesn't
 *  own the project is offered no answer. */
// canon:ekw4sp — An owner grants or declines a request; administrators answer none
export function requestRow(
  project: string,
  { member, comment, words, at }: Request,
  {
    isOwner,
    court,
    to = null,
    beside = null,
  }: { isOwner: boolean; court: Court; to?: View | null; beside?: View | null },
): View {
  const key = `${project}-${member}`;
  const answer = (given: "grant" | "decline"): View =>
    act(OPS.answerRequest, {
      on: project,
      key: `${key}-${given}`,
      label: codeWord("authority", given),
      ...(given === "decline" && { tone: "quiet" as const }),
      args: ({ typed }) => ({ project, member, answer: given, comment: orNull(typed(`answer-${key}`)) }),
      ...courtBefore(court, OPS.answerRequest.name).after,
    });
  return row({
    key,
    mark: withIcon("group"),
    words: sentences(strong(called(member)), said("screen.projects.asks-to-join"), to),
    beneath: moment(at),
    says: together(
      remarkOf(comment, words),
      beside,
      isOwner
        ? fold(
            `answer-${key}`,
            "screen.projects.answer-words",
            field({
              name: `answer-${key}`,
              label: "screen.projects.answer-words-label",
              help: "screen.projects.answer-words-help",
              takes: "line",
              most: REMARK_MAX,
              ownWords: true,
            }),
          )
        : null,
    ),
    end: isOwner ? layout("acts", answer("grant"), answer("decline")) : null,
  });
}
