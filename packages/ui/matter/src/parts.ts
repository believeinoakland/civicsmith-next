// What these screens share: their addresses and those they lead to, how a name, a member and a day are said, choices that
// may not all be there, what of a long list is shown, and what a court can reach.

import {
  called,
  expunged,
  field,
  gap,
  type Liking,
  layout,
  link,
  loading,
  moment,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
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
  start: ["app", "start-action", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** Where a determination is made: for a project, or from a question. */
export const NEW = "new";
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
/** The same as a line of its own among others, where its parts would each stand alone. */
export const lineApart = (...all: readonly (View | null)[]): View => paragraph(line(...all));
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
/** A project's name, where the reader takes part in it, and else that it is one: no more is known here. */
export const projectName = (own: Reading<Own>, id: string): View => {
  const name = valueIn(own)?.find(({ project }) => String(project) === id)?.name ?? null;
  return name === null ? said("screen.question.a-project") : called(asText(name));
};
/** Whether the reader takes part in a project: an act on what is a project's is offered to nobody else. */
export const isIn = (own: Reading<Own>, project: string): boolean =>
  valueIn(own)?.some((one) => String(one.project) === project && ["joined", "owner"].includes(one.position)) ?? false;

type When = { readonly value: string; readonly precision: string; readonly zone: string };
/** The names that a zone table gives to UTC. */
const UTC = /^(Etc\/)?(UTC|UCT|GMT|Universal|Zulu|Greenwich)$/i;
/** The date of a when, as it is written: of a time its day in the zone that it is held in, that of the place where it was;
 *  `null` for a time held in UTC, which tells no place, and so not on which day it was there. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export const dateOf = ({ value, precision, zone }: When): string | null =>
  precision === "edtf" ? value : value.length > 10 && UTC.test(zone) ? null : value.slice(0, 10);
/** When something happened, as it is known: one whose day isn't told stands with its time. */
export function whenOf(when: When): View {
  const date = dateOf(when);
  return date === null ? moment(`${when.value.padEnd(19, ":00")}Z`) : dateShown(date);
}

/** That something read in a letter was removed, beside what may lack it; nothing where nothing was. */
// canon:tnxf4b — The removal of cited material is never silent
export const wentFrom = (
  { liking }: { readonly liking: Pick<Liking, "language"> },
  removed: readonly RemovedFrom[],
): View | null => removedSaid(removed, (letter) => screenAddress(AT.document, { subject: letter }), liking.language);

// ---- words people wrote ----

/** What a member wrote, as it is read: the words; or that they were removed for good, or are withheld. */
// canon:2fvj3r — Expunging
export type Said = { readonly words: string | null; readonly gone: string | null };
export const wordsOf = ({ words, gone }: Said): View =>
  words !== null ? written(words) : gone === "expunged" ? expunged : gap("withheld");

// ---- where nothing can be shown ----

/** The way on where an address names nothing that the reader may see: the projects, where their work is. */
export const toProjects = (...before: readonly View[]): View =>
  layout("links", ...before, link("/app/projects", said("screen.case.to-projects")));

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

// ---- long lists ----

/** How many of a list stand on the page before the member asks for the rest. */
const FIRST = 20;
/** Which lists the member asked to see whole, each by its key. */
export type Whole = readonly string[];
/** What of a list is shown, by which its things are asked for too. */
export const firstOf = <T>(all: readonly T[], key: string, whole: Whole): readonly T[] =>
  whole.includes(key) ? all : all.slice(0, FIRST);
/** The way to the rest of a list, where some of it isn't shown. */
export const theRest = (
  all: readonly unknown[],
  key: string,
  {
    memory: { whole },
    remember,
  }: {
    readonly memory: { readonly whole: Whole };
    readonly remember: (change: { readonly whole: Whole }) => void;
  },
): View | null =>
  firstOf(all, key, whole).length === all.length
    ? null
    : layout(
        "acts",
        press({
          key: `rest-${key}`,
          label: "screen.matter.the-rest",
          means: "screen.matter.the-rest-means",
          tone: "quiet",
          does: () => remember({ whole: [...whole, key] }),
        }),
      );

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

/** The kinds that are the product's own, by their words. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
const OWN = {
  records_request: "screen.action.kind-records-request",
  request_for_comment: "screen.action.kind-request-for-comment",
  other: "screen.action.kind-other",
} as const;
/** A kind of action by what the team's places call it, else by the product's own word, else by its key. */
export const kindSaid = ({ kind, label }: { readonly kind: string; readonly label: string | null }): View => {
  const own = OWN[kind as keyof typeof OWN];
  return label !== null ? called(label) : own === undefined ? called(kind.replaceAll("_", " ")) : said(own);
};
