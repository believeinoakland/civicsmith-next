// What these screens share: their addresses and those they lead to, how a name, a member and a day are said, choices that
// may not all be there, the pages of a list, and what a court can reach.

import {
  called,
  expunged,
  field,
  gap,
  layout,
  loading,
  moment,
  type Phrase,
  press,
  type Reading,
  type SendStep,
  said,
  screenAddress,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { type Answer, OPS } from "./ops.ts";

/** The address parts of each screen here, and of those they lead to, as their packages' contracts state them. */
export const AT = {
  matter: ["app", "matter", ":subject", ":within"],
  document: ["app", "document", ":subject", ":within"],
  timeline: ["app", "timeline", ":subject", ":within"],
  startAction: ["app", "start-action", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** Where a determination is made: for a project, or from a question. */
export const NEW = "new";
export const makingAt = (projectOrQuestion: string): string =>
  screenAddress(AT.matter, { subject: NEW, within: projectOrQuestion });
export const matterAt = (id: string): string => screenAddress(AT.matter, { subject: id });

export const isProject = (id: string): boolean => id.startsWith("PROJ-");
export const isQuestion = (id: string): boolean => id.startsWith("INQ-");
export const isEscalation = (id: string): boolean => id.startsWith("ESCL-");

/** What another package answers as plain data, whose type then says every part of a text and no longer that it is one. */
export const asText = (given: { readonly charAt: unknown }): string => given as unknown as string;

export const space = called(" ");
/** Several said one after another, a separator between each two. */
export const joined = (all: readonly (View | null)[], by = ", "): View => {
  const shown = all.filter((one) => one !== null);
  return together(...shown.flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
};
/** Small facts of one line. */
export const line = (...all: readonly (View | null)[]): View => joined(all, " · ");
/** Sentences one after another. */
export const sentences = (...all: readonly (View | null)[]): View => joined(all, " ");
export const small = (...all: readonly (View | null)[]): View => layout("small", sentences(...all));

/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<NonNullable<T>> =>
  (reading as Reading<NonNullable<T>> | undefined) ?? { is: "waiting" };
export const valueIn = <T>(reading: Reading<T> | undefined): NonNullable<T> | null =>
  reading?.is === "read" ? (reading.value ?? null) : null;

/** Why something isn't told, for a part that was asked and refused, not answered, or not read yet. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const untold = (reading: Reading<unknown>): View =>
  reading.is === "waiting"
    ? said("screen.shell.loading")
    : undetermined(said(reading.is === "refused" ? "screen.question.unread-refused" : "screen.money.unread"));

// ---- names and days ----

/** A member, by the name the record has them under. */
export const member = (handle: string): View => {
  const name = called(handle);
  return thing({ kind: "member", id: handle, name, card: [name, said("screen.question.member-card")] });
};
/** Who did something and when; the system where nobody did. */
export const byWhom = (by: string | null, at: string): View =>
  joined([by === null ? said("screen.question.by-system") : member(by), moment(at)]);

type Own = Answer<"ownProjects">;
/** A project by its name, where the reader takes part in it, and else as one of which no more is known here. */
export const projectNamed = (own: Reading<Own>, id: string): View => {
  const name = valueIn(own)?.find(({ project }) => String(project) === id)?.name ?? null;
  const shown = name === null ? said("screen.question.a-project") : called(asText(name));
  return thing({ kind: "project", id, name: shown, card: [shown, said("screen.question.project-card")] });
};
/** Whether the reader takes part in a project: an act on what is a project's is offered to nobody else. */
export const isIn = (own: Reading<Own>, project: string): boolean =>
  valueIn(own)?.some((one) => String(one.project) === project && ["joined", "owner"].includes(one.position)) ?? false;

/** When something happened, as it is known. */
export const whenOf = ({ value, precision }: { readonly value: string; readonly precision: string }): View =>
  dateShown(precision === "edtf" ? value : value.slice(0, 10));

// ---- words people wrote ----

/** What a member wrote, as it is read: the words; or that they were removed for good, or are withheld. */
// canon:2fvj3r — Expunging
export type Said = { readonly words: string | null; readonly gone: string | null };
export const wordsOf = ({ words, gone }: Said): View =>
  words !== null ? written(words) : gone === "expunged" ? expunged : gap("withheld");

// ---- choices ----

/** What is said of choices taken from readings, each with whether it is known to be of a part alone: in the place of the
 *  choices, where none is there and one of the readings hasn't come or can't be had, so that nobody is told that there
 *  is none; and beside them, where some may be missing. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function choicesOf(...all: readonly (readonly [Reading<unknown>, isPart: boolean])[]) {
  const isUnread = all.some(([{ is }]) => is === "refused" || is === "unreached");
  const beside = isUnread
    ? small(said("screen.project.choices-unread"))
    : all.some(([, isPart]) => isPart)
      ? small(said("screen.project.choices-part"))
      : null;
  return { beside, instead: all.some(([{ is }]) => is === "waiting") ? loading : beside };
}

/** One of several, chosen as it is pressed and kept in the screen's memory, so that what turns on it can be asked. */
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
export const choosingAtOnce = (given: {
  readonly name: string;
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly all: readonly { readonly value: string; readonly words: View; readonly means?: Phrase }[];
  readonly stands: string | null;
  readonly choose: (value: string) => void;
  readonly menu?: true;
}): View =>
  field({
    name: given.name,
    label: given.label,
    ...(given.help !== undefined && { help: given.help }),
    takes: { one: given.all.map(({ value, words }) => ({ value, words })) },
    choices: given.menu === true ? "menu" : "plain",
    atOnce: { stands: given.stands ?? "", choose: given.choose },
  });

// ---- pages of a list ----

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page of a list and back, where there is one. `name` tells the list from another here. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: Turned): View =>
    press({ key: name, label, means: "screen.intake.page-means", icon, tone: "quiet", does: () => turn(to) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.intake.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.intake.page-next", "next", [...turned, next]),
  );
}

// ---- what a court can reach ----

type Notice = Reading<Answer<"courtNotice">>;
const isUntold = (notice: Notice, act: string): boolean =>
  notice.is === "read" && notice.value.tell === true && !notice.value.told.some(({ occasion }) => occasion === act);
/** That a court can reach what is not public, once, before a member's first act of a kind, where the team chose so: what
 *  stands beside the act, and what its press also does. `act` is the op's name. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export function courtBefore(notice: Notice, act: string) {
  const isNew = isUntold(notice, act);
  return {
    note: isNew ? layout("note", said("screen.setup.court-says")) : null,
    after: isNew
      ? {
          next: async (_answer: unknown, _given: unknown, send: SendStep): Promise<void> => {
            await send(OPS.toldOfCourt, { occasion: act });
          },
        }
      : {},
  };
}
