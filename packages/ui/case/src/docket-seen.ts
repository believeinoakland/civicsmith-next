// What Docket reads and remembers, whose case it shows, and what the things on it are called.

import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { ArrivalUnclear, FilingShown, FilingStated } from "@civicsmith/slice-docket";
import type { ResponseSuggestion } from "@civicsmith/slice-docket-inbox";
import type { DeletionAsked, ListingAsked, Placed, WithdrawalAsked } from "@civicsmith/slice-docket-signing";
import { docketAddress, entryAddress } from "@civicsmith/ui-published";
import {
  type Address,
  type Ask,
  called,
  each,
  list,
  look,
  type Phrase,
  type Reading,
  refreshed,
  type ScreenView,
  said,
  thing,
  type View,
} from "@civicsmith/ui-shell";
import type { Beside } from "./case-seen.ts";
import type { Kept } from "./ceremony-seen.ts";
import { searchFor } from "./finding-document.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  at,
  contributes,
  type Done,
  factsIn,
  formDone,
  isIn,
  isOwner,
  pageAt,
  positionOf,
  questionNamed,
  type Turned,
  valueIn,
  way,
} from "./parts.ts";
import type { Ground } from "./removing.ts";

type Held = Answer<"heldDocument">;
type Standing = Answer<"projectStanding">;
export type CaseOf = Beside<Answer<"readCase">, Standing>;
export type Filing = Answer<"readFiling">;
export type Sent = Answer<"sentToCase">["items"][number];
export type Suggested = Answer<"openSuggestedResponses">[number];

export type Reads = {
  readonly court: Answer<"courtNotice">;
  readonly roster: Answer<"keyRoster">;
  /** The case, by its newest edition, with where the reader stands in its project. */
  readonly page?: CaseOf;
  /** The public docket, with what the giver of a response to its newest edition is told. */
  readonly docket?: Beside<Answer<"readDocket">, Answer<"subjectsOf">>;
  readonly filed?: Beside<Answer<"filings">, Held>;
  readonly owes?: Answer<"docketOwes">;
  readonly moved?: Beside<Answer<"citationsMoved">, Held>;
  readonly placed?: Answer<"placings">;
  readonly granted?: Answer<"standingOf">;
  readonly numbers?: Answer<"numbersSaid">;
  readonly claims?: Answer<"claimsSetAside">;
  /** What somebody outside sent to this docket and waits. */
  readonly sent?: Answer<"sentToCase">;
  readonly suggested?: Beside<Answer<"openSuggestedResponses">, Held>;
  /** What was suggested and set aside: that of the case's project, and that of every project (`asideIn`). */
  readonly suggestedAside?: Beside<Answer<"readCase">, Beside<Answer<"openSuggestedResponses">, Held>>;
  /** Where the address is of one thing filed: it, with its document; and its case. */
  readonly filing?: Beside<Filing, Held>;
  /** Where the reader stands in its project, which is known though its words are gone. */
  readonly filingStanding?: Beside<Filing, Standing>;
  readonly filingCase?: Beside<Filing, CaseOf>;
  readonly filingTold?: Beside<Filing, Answer<"subjectsOf">>;
  readonly filingGrants?: Beside<Filing, Answer<"standingOf">>;
  /** What was listed as received on its case, in place of which a response may be sent. */
  readonly filingReceived?: Beside<Filing, Answer<"filings">>;
  /** The messages in the inbox that name the number by which a response was sent. */
  readonly filingNamed?: Beside<Filing, Answer<"messagesNaming">>;
  /** Asked only while they are wanted: documents to file; by which arrival one came; an edition to delete from; an entry
   *  as it would be published; and what a deletion would do. */
  readonly found?: Answer<"search">;
  readonly arrivals?: Answer<"arrivalsToName">;
  readonly deleteFrom?: Answer<"readCase">;
  readonly prepared?: Answer<"prepareEntry">;
  readonly deletion?: Answer<"beforeDeletion">;
  /** What the copy that the prepared entry carries holds and no page of it shows. */
  readonly holds?: Beside<Answer<"prepareEntry">, Answer<"copyHolds">>;
};

/** An entry that an owner has asked for, and where on the screen: it stands there, ready to be signed. */
export type Doing = { readonly at: string; readonly asked: ListingAsked | WithdrawalAsked | DeletionAsked };
/** The choices a member has made in one form, by what each is of. The words they type are the fields' own. */
export type Chosen = Readonly<Partial<Record<string, string>>>;
/** A document chosen in a form, by its id and its name. */
type Picked = { readonly id: string; readonly name: string };
/** The choices and the words that stand in a form to begin with. */
export type Begins = {
  readonly chosen: Chosen;
  readonly starts: Partial<
    Record<"name" | "received" | "origin" | "summary" | "says" | "on" | "note" | "address" | "office", string>
  >;
};
/** A filing being stated anew: what stood in the form named so as the member began, and the edition it was about; and
 *  which reading of it they save over, the same until they go on from what somebody else made of it. */
export type Restating = {
  readonly form: string;
  readonly begins: Begins;
  readonly edition: number;
  readonly seen: string;
};
export type Memory = {
  readonly docketOn: Turned;
  readonly filedOn: Turned;
  readonly sentOn: Turned;
  readonly placedOn: Turned;
  readonly owesOn: Turned;
  readonly movedOn: Turned;
  /** Which form that ends in a signature is open, and the entry it made. */
  readonly open: string | null;
  readonly doing: Doing | null;
  readonly signed: Placed | null;
  /** What that form still wants, once its entry was to be prepared without it. */
  readonly wanting: { readonly at: string; readonly missing: Phrase } | null;
  readonly deleting: string | null;
  /** Of each form, by its place on the screen: its choices, and the document chosen in it. */
  readonly stating: Readonly<Record<string, Chosen>>;
  readonly documents: Readonly<Record<string, Picked | null>>;
  /** What was sent or suggested whose form stands open. */
  readonly opened: string | null;
  readonly restating: Restating | null;
  /** The words a document is looked for by, and in which form. */
  readonly looked: { readonly at: string; readonly words: string } | null;
  /** The document of which it has to be said by which arrival it came, once filing it was refused for want of that, and
   *  in which form. */
  readonly unclear: { readonly at: string; readonly document: string } | null;
  readonly stillInInbox: readonly string[];
  readonly kept: Kept;
  readonly with: string | null;
  readonly removing: string | null;
  readonly ground: Ground | null;
  readonly done: Done;
};
export const NOTHING: Memory = {
  ...{ docketOn: [], filedOn: [], sentOn: [], placedOn: [], owesOn: [], movedOn: [] },
  ...{
    open: null,
    doing: null,
    signed: null,
    wanting: null,
    deleting: null,
  },
  ...{ stating: {}, documents: {}, opened: null, restating: null, looked: null },
  ...{ unclear: null, stillInInbox: [], kept: { is: "unread" }, with: null, removing: null, ground: null, done: {} },
};
/** What is remembered once these forms were sent or given up: they are empty again, and what a member has given in any
 *  other stays. */
export function finished({ memory }: DocketView, ...forms: readonly string[]): Partial<Memory> {
  const { stating, documents, opened, looked, unclear } = memory;
  const without = <T>(all: Readonly<Record<string, T>>): Readonly<Record<string, T>> =>
    Object.fromEntries(Object.entries(all).filter(([form]) => !forms.includes(form)));
  return {
    ...forms.reduce<Pick<Memory, "done">>((now, form) => formDone({ memory: now }, form), memory),
    ...{ stating: without(stating), documents: without(documents) },
    ...(opened !== null && forms.includes(opened) && { opened: null }),
    ...(looked !== null && forms.includes(looked.at) && { looked: null }),
    ...(unclear !== null && forms.includes(unclear.at) && { unclear: null }),
  };
}
/** The document chosen in one form. */
export const pickedIn = ({ memory: { documents } }: DocketView, form: string): Picked | null => documents[form] ?? null;
export const UNCLEAR: ArrivalUnclear = "arrival_unclear";
export type DocketView = ScreenView<Reads, Memory>;

/** The most one read of a list gives; the most entries of a public docket on a page; and how many of the things filed
 *  are shown with their documents' names. */
export const MOST = 200;
const ENTRIES = 100;
const NAMED = 40;

export const isFiling = (id: string | null): boolean => id?.startsWith("DFIL-") === true;

const caseAsked = (id: string, edition: number | null = null) =>
  look(OPS.readCase, { case: id, edition } as unknown as Taken<"readCase">);
const withStanding = (id: string) =>
  each(caseAsked(id), ({ edition }) => [refreshed(look(OPS.projectStanding, { project: edition.project }))]);
const documentsAsked = (all: readonly (string | null)[]) =>
  [...new Set(all.filter((one) => one !== null))]
    .slice(0, NAMED)
    .map((document) => look(OPS.heldDocument, { document }));

/** What is suggested as a response, or with `aside` was set aside, with the documents of those to one case. */
const askSuggested = (
  id: string,
  which: { readonly aside?: true; readonly about?: readonly string[] },
): Ask<Beside<Answer<"openSuggestedResponses">, Held>> =>
  each(refreshed(look(OPS.openSuggestedResponses, { request: null, after: null, limit: MOST, ...which })), (all) =>
    documentsAsked(
      all
        .map(suggestionOf)
        .filter((one) => one.case === id)
        .map(({ document }) => document),
    ),
  );

/** Everything of one case. What only its owners are told is asked all the same, since who asks is known only then. */
const ofCase = (id: string, memory: Memory): Partial<{ readonly [K in keyof Reads]: Ask<NonNullable<Reads[K]>> }> => {
  const page = { case: id, limit: MOST };
  return {
    page: withStanding(id),
    docket: each(
      refreshed(
        look(OPS.readDocket, {
          ...{ case: id, after: pageAt(memory.docketOn), limit: ENTRIES },
        } as unknown as Taken<"readDocket">),
      ),
      ({ editions }) => [
        look(OPS.subjectsOf, { case: id, edition: Math.max(1, ...editions.map(({ edition }) => edition)) }),
      ],
    ),
    filed: each(refreshed(look(OPS.filings, { ...page, stands: null, after: pageAt(memory.filedOn) })), ({ items }) =>
      documentsAsked(items.map(({ document }) => document)),
    ),
    owes: refreshed(look(OPS.docketOwes, { ...page, after: pageAt(memory.owesOn) })),
    moved: each(look(OPS.citationsMoved, { ...page, after: pageAt(memory.movedOn) }), ({ items, untold }) =>
      documentsAsked([...items.map(({ document }) => document), ...untold.map(({ document }) => document)]),
    ),
    placed: refreshed(look(OPS.placings, { ...page, after: pageAt(memory.placedOn) })),
    granted: look(OPS.standingOf, { ...page, after: null }),
    numbers: look(OPS.numbersSaid, { after: null, limit: MOST }),
    claims: look(OPS.claimsSetAside, { ...page, after: null }),
    sent: refreshed(look(OPS.sentToCase, { ...page, after: pageAt(memory.sentOn) })),
    suggested: askSuggested(id, {}),
    suggestedAside: each(caseAsked(id), ({ edition }) => [
      askSuggested(id, { aside: true, about: [String(edition.project)] }),
      askSuggested(id, { aside: true }),
    ]),
    ...(memory.deleting !== null && { deleteFrom: caseAsked(id, Number(memory.deleting)) }),
  };
};
/** One thing filed. */
const ofFiling = (filing: string): Partial<{ readonly [K in keyof Reads]: Ask<NonNullable<Reads[K]>> }> => {
  const it = refreshed(look(OPS.readFiling, { filing }));
  return {
    filing: each(it, ({ document, lookWith }) => documentsAsked([document, ...lookWith])),
    filingStanding: each(it, ({ project }) => [refreshed(look(OPS.projectStanding, { project }))]),
    filingCase: each(it, (one) => [withStanding(one.case)]),
    filingTold: each(it, (one) => [look(OPS.subjectsOf, { case: one.case, edition: one.edition })]),
    filingGrants: each(it, (one) => [look(OPS.standingOf, { case: one.case, after: null, limit: MOST })]),
    filingNamed: each(it, ({ kind, item, document }) => {
      const of = item ?? document;
      return of === null || kind !== "response" ? [] : [refreshed(look(OPS.messagesNaming, { of }))];
    }),
    filingReceived: each(it, (one) =>
      one.kind === "response"
        ? [look(OPS.filings, { case: one.case, stands: "received", after: null, limit: MOST })]
        : [],
    ),
  };
};

export function asks(
  { subject }: Address,
  memory: Memory,
  me: { readonly member: string } | null,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const id = subject ?? "";
  const { doing, looked, unclear } = memory;
  const all = isFiling(id) ? ofFiling(id) : ofCase(id, memory);
  return {
    ...(all as { readonly [K in keyof Reads]: Ask<Reads[K]> }),
    court: look(OPS.courtNotice, {}),
    roster: look(OPS.keyRoster, { member: me?.member ?? null }),
    ...(looked !== null && looked.words !== "" && { found: searchFor(looked.words) }),
    ...(unclear !== null && { arrivals: look(OPS.arrivalsToName, { document: unclear.document }) }),
    ...(doing !== null && { prepared: look(OPS.prepareEntry, doing.asked as unknown as Taken<"prepareEntry">) }),
    ...(doing !== null && {
      holds: each(look(OPS.prepareEntry, doing.asked as unknown as Taken<"prepareEntry">), ({ told: { copy } }) =>
        copy?.holds == null ? [] : [look(OPS.copyHolds, copy.holds)],
      ),
    }),
    ...(doing?.asked.place === "deletion" && {
      deletion: look(OPS.beforeDeletion, doing.asked as unknown as Taken<"beforeDeletion">),
    }),
  };
}

// ---- whose case it is ----

/** The case that the page is about, once it is known: of one thing filed, the case it was filed on. */
export function caseIn({ address, readings }: DocketView): Reading<CaseOf> {
  if (!isFiling(address.subject)) return asked(readings.page);
  const read = asked(readings.filingCase);
  return read.is === "read" ? (read.value.each[0] ?? { is: "waiting" }) : read;
}
/** What says whose case it is: the address, and the filing that it names. */
export type CaseNamed = Pick<DocketView, "address"> & { readonly readings: Pick<DocketView["readings"], "filing"> };
export const caseIdOf = (view: CaseNamed): string =>
  isFiling(view.address.subject)
    ? (valueIn(asked(view.readings.filing))?.given.case ?? "")
    : ((view.address.subject ?? "") as string);
/** Where the reader stands in the case's project. */
const standingIn = (view: DocketView): { readonly readings: { readonly standing: Reading<Standing> } } => {
  const { address, readings } = view;
  const read = isFiling(address.subject) ? asked(readings.filingStanding) : caseIn(view);
  return { readings: { standing: valueIn<Beside<unknown, Standing>>(read)?.each[0] ?? { is: "waiting" } } };
};
/** Whether the reader owns the case's project, `null` while that isn't known. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const owns = (view: DocketView): boolean | null => {
  const its = standingIn(view);
  return its.readings.standing.is === "read" ? isOwner(its) : null;
};
/** Whether the reader may see the project at all, so that it is named and led to. */
export const seesProject = (view: DocketView): boolean => positionOf(standingIn(view)) !== null;
export const takesPartIn = (view: DocketView): boolean => isIn(standingIn(view));
export const projectOf = (view: DocketView): string =>
  String(
    valueIn(caseIn(view))?.given.edition.project ?? valueIn(asked(view.readings.filingStanding))?.given.project ?? "",
  );
export const projectName = (view: DocketView): string | null =>
  valueIn(standingIn(view).readings.standing)?.name ?? null;
/** Whether the reader may file on the docket: any member who may write, whether or not they take part. */
export const mayFile = (view: DocketView): boolean => contributes(view);

/** The facts an edition's signed text states. */
export const factsOf = ({ edition }: Answer<"readCase">): CaseDocument => factsIn(edition.document.text);
/** The editions of the case, the newest first. */
export const editionsIn = (view: DocketView) =>
  [...(valueIn(caseIn(view))?.given.editions ?? [])].sort((one, other) => other.edition - one.edition);
export const newestIn = (view: DocketView): number => editionsIn(view)[0]?.edition ?? 1;

// ---- what things are called ----

export const editionSaid = (edition: number): View => said({ key: "screen.published.edition", values: { edition } });
export const entrySaid = (n: number): View => said({ key: "screen.docket-public.entry", values: { n } });
/** The public page of one entry, and of the whole docket, as `ui/published` makes them. */
export const entryAt = (of: string, entry: number): string => entryAddress({ case: of, entry });
export const publicDocketOf = docketAddress;
export const filingAt = (filing: string): string => `/app/docket/${encodeURIComponent(filing)}`;

/** What a filing states, as plain data; `null` where that was removed, or the reader isn't told it. */
export const statedIn = ({ states }: Pick<FilingShown, "states">): FilingStated | null =>
  states as unknown as FilingStated | null;
/** Whom a filing is from, `null` where it isn't told or it is the team's own word. */
export const fromIn = (states: FilingStated | null) => (states !== null && "from" in states ? states.from : null);

/** A finding of the case by its question, as the newest edition words it. */
export function findingNamed(view: DocketView, question: string): View {
  const page = valueIn(caseIn(view));
  const found =
    page === null ? undefined : factsOf(page.given).chain.find(({ inquiry }) => (inquiry as string) === question);
  return questionNamed(question, found?.question ?? null);
}
export const itemNamed = (item: string): View =>
  thing({ kind: "inbox_item", id: item, name: said("screen.docket.sent-item"), card: [said("screen.inbox.card")] });
/** Messages of the inbox, each leading to itself. */
export const messagesNamed = (messages: readonly string[]): View =>
  list(
    messages.map((id) =>
      thing({ kind: "inbox_item", id, name: said("screen.docket.message"), card: [said("screen.inbox.card")] }),
    ),
  );

/** The way to where the next edition is begun. */
// canon:krb8v7 — A published case is revised only as a new edition
export const toNextEdition = (view: DocketView): View | null =>
  seesProject(view) ? way(at("case", projectOf(view)), "screen.docket.next-go") : null;

// ---- what was suggested ----

export const suggestionOf = ({ proposal }: Suggested): ResponseSuggestion => proposal as unknown as ResponseSuggestion;
/** What was set aside, as far as it is read: that of the case's project. What was set aside never grows less, so that the
 *  team's may be more than is read at once; it is read for whoever may not see the project, who would be told of none. */
export function asideIn(view: DocketView): Reading<Beside<Answer<"openSuggestedResponses">, Held>> {
  const read = asked(view.readings.suggestedAside);
  return read.is === "read" ? asked(read.value.each[seesProject(view) ? 0 : 1]) : read;
}
export const documentsBeside = (reading: Reading<Beside<unknown, Held>> | undefined) => valueIn(reading)?.each ?? [];
/** A name by itself, as its giver wrote it. */
export const nameSaid = (name: string): View => called(name);
