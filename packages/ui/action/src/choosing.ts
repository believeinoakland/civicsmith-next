// Choosing something the record holds by its words: somebody or something of its registry, such as the office an action
// speaks to; something the team holds that an action rests on; or a passage that states a day. A line to look by, and what
// it finds, each with the press that takes it. Nothing is ever chosen beforehand.

import { codeWord } from "@civicsmith/edge-words";
import { apartIn, apartSaid, lookForWhom, type Found as SubjectsFound } from "@civicsmith/ui-apart";
import {
  type Ask,
  act,
  called,
  day,
  field,
  fold,
  foundIn,
  layout,
  look,
  moment,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  searchBox,
  state,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  type Bundle,
  bundled,
  courtBefore,
  dayAt,
  type InLanguage,
  isUnread,
  type Labels,
  labelledEach,
  line,
  note,
  small,
  space,
  subjectNamed,
  valueOf,
  wentFrom,
} from "./parts.ts";

/** What is being looked for, and for which choice on the screen. */
export type Looking = { readonly for: string; readonly words: string } | null;
export type Named = { readonly id: string; readonly name: string };
/** A place as the ops answer one: its kind, how a person reads it, its page where it has one, counted from zero, and of
 *  cells their sheet and which they are. */
type Placed = {
  readonly kind: string;
  readonly ref: string;
  readonly page?: number;
  readonly sheet?: string;
  readonly cell?: string;
  readonly range?: string;
};
/** A passage somebody chose: the document, the place in it, and what the page calls them. */
export type Passage = Named & { readonly place: Placed };

type Found = Answer<"search">;
/** How many are asked for, and of them how many are shown. */
const ASKED = 50;
const MOST = 8;

/** The line to look by, and what came of it. */
function looking<T>(given: {
  readonly name: string;
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly looking: Looking;
  readonly look: (looking: Looking) => void;
  readonly found: Reading<T> | undefined;
  /** Each thing found, as its row, and whether that is all there is as far as is known. */
  readonly shown: (found: T) => { readonly rows: readonly View[]; readonly whole: boolean };
  /** What is offered where nothing was found, or where what was found isn't what is meant. */
  readonly none?: (words: string) => View | null;
}): View {
  const { name, label } = given;
  const words = given.looking?.for === name ? given.looking.words : "";
  return layout(
    "stack",
    strong(said(label)),
    searchBox(
      { name: `look-${name}`, label, ...(given.help !== undefined && { help: given.help }), most: 200 },
      press({
        key: name,
        label: "screen.find.look",
        means: "screen.find.look-means",
        icon: "search",
        does: ({ typed }) => given.look({ for: name, words: typed(`look-${name}`).trim() }),
      }),
    ),
    words === ""
      ? given.looking?.for === name
        ? layout("note", said("screen.find.look-words-needed"))
        : null
      : state(asked(given.found), (found) => {
          const { rows, whole } = given.shown(found as T);
          const other = given.none?.(words) ?? null;
          return rows.length > 0
            ? together(
                layout("sheet", ...rows),
                whole ? null : small(said("screen.find.look-more")),
                other === null ? null : fold(`other-${name}`, "screen.action.enter-other", other),
              )
            : together(
                small(
                  said({ key: whole ? "screen.find.look-none" : "screen.find.look-none-so-far", values: { words } }),
                ),
                other,
              );
        }),
  );
}

const choose = (key: string, does: () => void): View =>
  press({ key, label: "screen.find.choose-it", means: "screen.find.choose-it-means", does });
/** What was chosen, with the way to choose another. */
export const chosenShown = (name: string, label: Phrase, shown: View, beneath: ViewPart, clear: () => void): View =>
  layout(
    "stack",
    strong(said(label)),
    layout(
      "sheet",
      row({
        words: strong(shown),
        beneath,
        end: press({
          key: name,
          label: "screen.find.choose-another",
          means: "screen.find.choose-another-means",
          tone: "quiet",
          does: clear,
        }),
      }),
    ),
  );

// ---- somebody or something of the registry ----

export const askSubjects = (looked: Looking, name: string, now: () => number): Ask<SubjectsFound> | null =>
  looked?.for !== name || looked.words === "" ? null : lookForWhom(looked.words, null, now, ASKED);

type Holder = { readonly given: Answer<"holderAt">; readonly each: readonly Reading<Labels>[] };
/** Whoever an answer names as holding an office, or as having begun to. */
const namedAs = (given: Answer<"holderAt">): readonly string[] =>
  given.holder !== null
    ? [String(given.holder)]
    : "begun" in given
      ? given.begun.flatMap(({ from }) => ("entity" in from ? [String(from.entity)] : []))
      : [];
/** Who holds an office today, by the day at the team's place. */
export type HolderRead = Bundle<Answer<"teamZone">, { readonly holder: Holder }>;
export const askHolder = (office: string, now: () => number): Ask<HolderRead> =>
  bundled(look(OPS.teamZone, {}), ({ zone }) => ({
    holder: labelledEach(look(OPS.holderAt, { office, at: dayAt(now(), zone) }), namedAs),
  }));
export const holderIn = (reading: Reading<HolderRead | undefined> | undefined): Reading<Holder> | undefined =>
  reading?.is === "read" ? reading.value?.more.holder : reading;

export type Office = {
  readonly stands: Reading<Answer<"officesAsHeld">> | undefined;
  readonly holder: Reading<Answer<"holderAt">> | undefined;
  readonly labels: Reading<Answer<"labelsOf">> | undefined;
  /** Whether what stands beside it says already who holds it. */
  readonly isHolderTold?: boolean;
};
type Begun = Extract<Answer<"holderAt">, { readonly begun: unknown }>["begun"][number];
const DOUBTS = {
  "~": "screen.subject.date-about",
  "?": "screen.subject.date-perhaps",
  "%": "screen.subject.date-perhaps-about",
} as const;
/** Since when somebody is recorded as holding an office, as closely as the source gives it; nothing where no day is
 *  known, as of an event that has none. */
function since({ valid: { valid } }: Begun): ViewPart {
  const { from } = valid;
  const at = from === null || typeof from === "string" ? from : (from.value ?? from.at ?? null);
  const date = at === null || typeof at === "string" ? at : at.value;
  if (date === null) return null;
  const [, on, doubt] = /^(\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\d{2})?)?)(?:-XX)*([~?%])?$/.exec(date) ?? [];
  return together(
    space,
    said("screen.subject.since"),
    space,
    doubt === undefined ? null : [said(DOUBTS[doubt as keyof typeof DOUBTS]), space],
    on !== undefined ? day(on) : /T.*Z$/.test(date) ? moment(date) : called(date),
  );
}
/** Whoever began to hold an office, where no end of it is stated: by name, with since when, and always with it that
 *  whether they still hold it isn't known. Nobody is named so as holding it. */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
const begunToHold = (begun: readonly Begun[], labels: Office["labels"]): View =>
  line(
    together(
      said("screen.subject.recorded-holder"),
      space,
      ...begun.flatMap((one, nth) => [
        nth === 0 ? null : called(", "),
        "entity" in one.from ? subjectNamed(labels, String(one.from.entity)) : said("screen.subject.no-name"),
        since(one),
      ]),
    ),
    undetermined(said(begun.length === 1 ? "screen.subject.holder-end-untold" : "screen.subject.holders-end-untold")),
  );

/** How an office stands in the record: whether anybody confirmed it, that it is really another, and who holds it today, or
 *  who began to, by what is left where something of that went. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export function officeStands(view: InLanguage, { stands, holder, labels, isHolderTold = false }: Office): View {
  const one = valueOf(stands)?.[0];
  const holds = valueOf(holder);
  const told = line(
    isUnread(stands)
      ? said("screen.places.office-unread")
      : one === undefined
        ? null
        : one.readAs !== null
          ? together(said("screen.places.office-really"), space, subjectNamed(labels, String(one.readAs)))
          : said(one.latest === null ? "screen.action.office-unconfirmed" : "screen.action.office-confirmed"),
    !isHolderTold && isUnread(holder)
      ? said("screen.action.holder-unread")
      : isHolderTold || holds === null
        ? null
        : holds.holder !== null
          ? together(said("screen.action.held-by"), space, subjectNamed(labels, String(holds.holder)))
          : "begun" in holds
            ? begunToHold(holds.begun, labels)
            : holds.undetermined === "no_line_covers"
              ? said("screen.action.holder-none")
              : undetermined(said("screen.action.holder-untold")),
  );
  return together(told, wentFrom(view, holds?.removed ?? []));
}

/** Choosing whom an action speaks to. Of what isn't of a fitting kind, who keeps it or answers for it can be asked. One
 *  that the record doesn't hold is entered there first, by its name alone. Beside each that shares a name with another found
 *  stands what tells it apart. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:b2hfhj — There is one entity per person across every role and every source
export function choosingSubject(given: {
  readonly name: string;
  readonly label: Phrase;
  readonly help: Phrase;
  /** The kinds that can be chosen, and the kinds under which a new one can be entered. */
  readonly kinds: readonly string[];
  readonly enters: readonly ("office" | "institution" | "body" | "movement" | "source")[];
  readonly looking: Looking;
  readonly look: (looking: Looking) => void;
  readonly found: Reading<SubjectsFound> | undefined;
  readonly court: Reading<Answer<"courtNotice">>;
  readonly choose: (chosen: Named) => void;
  readonly keeps?: (about: Named) => void;
}): View {
  const { name, kinds, enters } = given;
  const kindIn = `new-kind-${name}`;
  const before = courtBefore(given.court, OPS.createEntity.name);
  return looking<SubjectsFound>({
    ...given,
    shown: (found) => {
      const { items, next } = found;
      const alike = apartIn(found);
      const fits = items.filter(({ kind }) => kinds.includes(kind) || (given.keeps !== undefined && kind !== "person"));
      return {
        whole: next === null && fits.length <= MOST,
        rows: fits.slice(0, MOST).map((one) => {
          const named = { id: String(one.id), name: one.label };
          const { keeps } = given;
          const apart = alike.get(one.id);
          return row({
            key: named.id,
            words: called(one.label),
            beneath: [said(codeWord("entities", one.kind)), apart === undefined ? null : apartSaid(apart)],
            end: kinds.includes(one.kind)
              ? choose(`${name}-${named.id}`, () => given.choose(named))
              : keeps === undefined
                ? null
                : press({
                    key: `${name}-${named.id}`,
                    label: "screen.action.who-answers",
                    means: "screen.action.who-answers-means",
                    tone: "quiet",
                    does: () => keeps(named),
                  }),
          });
        }),
      };
    },
    none: (words) =>
      layout(
        "stack",
        note(said("screen.action.enter-says")),
        before.note,
        enters.length === 1
          ? null
          : field({
              name: kindIn,
              label: "screen.ties.new-kind",
              takes: { one: enters.map((value) => ({ value, words: said(codeWord("entities", value)) })) },
              choices: "plain",
            }),
        act(OPS.createEntity, {
          key: name,
          label: { key: "screen.action.enter", values: { name: words } },
          args: ({ chosen }) => {
            const kind = enters.length === 1 ? enters[0] : chosen(kindIn);
            return kind == null ? { missing: "screen.ties.new-kind-needed" } : { kind, label: words, aliases: [] };
          },
          next: async ({ written: { entity } }, _given, send) => {
            given.choose({ id: String(entity), name: words });
            if (before.note !== null) await send(OPS.toldOfCourt, { occasion: OPS.createEntity.name });
          },
        }),
      ),
  });
}

/** The offices that keep something or answer for it, as the record says, or that it names none, by what is left where
 *  something of that went; none is chosen for the member. `apart` says what tells the thing, and the office in a place
 *  among them, from another of that name. */
export const officesSuggested = (
  view: InLanguage,
  about: Named,
  suggested: Reading<Answer<"suggestOffices">> | undefined,
  labels: Reading<Answer<"labelsOf">> | undefined,
  take: (office: Named) => void,
  apart: { readonly about: View | null; readonly office: (nth: number) => View | null },
): View =>
  layout(
    "stack",
    small(said({ key: "screen.action.answers-for", values: { name: about.name } })),
    apart.about === null ? null : small(apart.about),
    state(asked(suggested), ({ offices, removed }) =>
      together(
        offices.length === 0
          ? small(said("screen.action.answers-for-none"))
          : layout(
              "sheet",
              ...offices.map(({ office, because }, nth) => {
                const name = valueOf(labels)?.find(({ id }) => String(id) === String(office))?.label ?? null;
                return row({
                  key: String(office),
                  words: subjectNamed(labels, String(office)),
                  beneath: [said(codeWord("action", because)), apart.office(nth)],
                  end: name === null ? null : choose(`suggested-${office}`, () => take({ id: String(office), name })),
                });
              }),
            ),
        wentFrom(view, removed),
      ),
    ),
  );

// ---- what the team holds, and a passage of it ----

export const askHeld = (
  looked: Looking,
  name: string,
  lanes: readonly ("documents" | "question_reading" | "passages")[],
) =>
  looked?.for !== name || looked.words === ""
    ? null
    : look(OPS.search, {
        ask: {
          query: looked.words,
          within: { in: "whole", from: null },
          only: null,
          lanes,
          on: null,
          join: null,
        },
        after: null,
        limit: ASKED,
      });

/** Whether all there is was looked through, as far as is known. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const isWhole = ({ lanes }: Found): boolean =>
  lanes.every((lane) =>
    lane.searched ? lane.looked === "whole" && lane.next === null : lane.not.why !== "unreadable",
  );
const documentName = (found: Found, id: unknown): string => {
  const held = found.documents.find(({ document }) => String(document) === String(id));
  return held?.name?.trim() || held?.address || held?.uncaptured || "";
};
const nameOr = (name: string, none: Phrase): View => (name === "" ? said(none) : called(name));

export type Held = Named & { readonly kind: "question" | "document" };
/** Choosing a question or a document that the team holds. */
export const choosingHeld = (given: {
  readonly name: string;
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly looking: Looking;
  readonly look: (looking: Looking) => void;
  readonly found: Reading<Found> | undefined;
  readonly choose: (held: Held) => void;
}): View =>
  looking<Found>({
    ...given,
    shown: (found) => {
      const all = found.lanes.flatMap((lane): readonly { readonly held: Held; readonly shown: View }[] => {
        if (!lane.searched) return [];
        if (lane.of === "documents")
          return lane.hits.map(({ document }) => {
            const name = documentName(found, document);
            const shown = nameOr(name, "screen.intake.no-name");
            return { held: { kind: "document", id: String(document), name }, shown };
          });
        // The team's questions are answered by their own lane, each by its words.
        if (lane.of === "records" && lane.lane === "question_reading")
          return lane.hits.map(({ found: { record, shown: parts } }) => {
            const words = parts.find(({ part }) => part === "words")?.value;
            const name = typeof words === "string" ? words : "";
            return {
              held: { kind: "question", id: String(record), name },
              shown: nameOr(name, "screen.find.no-title"),
            };
          });
        return [];
      });
      return {
        whole: isWhole(found) && all.length <= 2 * MOST,
        rows: all.slice(0, 2 * MOST).map(({ held, shown }) =>
          row({
            key: held.id,
            words: shown,
            beneath: said(held.kind === "document" ? "screen.find.kind-document" : "screen.find.kind-question"),
            end: choose(`${given.name}-${held.id}`, () => given.choose(held)),
          }),
        ),
      };
    },
  });

/** Choosing the passage that states a day. */
export const choosingPassage = (given: {
  readonly name: string;
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly looking: Looking;
  readonly look: (looking: Looking) => void;
  readonly found: Reading<Found> | undefined;
  readonly choose: (passage: Passage) => void;
}): View =>
  looking<Found>({
    ...given,
    shown: (found) => {
      const all = found.lanes.flatMap((lane) => (lane.searched && lane.of === "passages" ? lane.hits : []));
      return {
        whole: isWhole(found) && all.length <= MOST,
        rows: all.slice(0, MOST).flatMap(({ document, place, excerpt }, at) => {
          if (place === null || excerpt === null) return [];
          const { text, matches, cutBefore, cutAfter } = excerpt;
          const shift = cutBefore ? 1 : 0;
          const name = documentName(found, document);
          return [
            row({
              key: `${document}-${at}`,
              words: foundIn(
                `${cutBefore ? "…" : ""}${text}${cutAfter ? "…" : ""}`,
                matches.map(({ from, to }) => ({ from: from + shift, to: to + shift })),
              ),
              beneath: line(nameOr(name, "screen.intake.no-name"), placeSaid(place)),
              end: choose(`${given.name}-${document}-${at}`, () => given.choose({ id: String(document), name, place })),
            }),
          ];
        }),
      };
    },
  });
/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** A place as it is said: a page by its number, cells of a file of one table by theirs, any other as its reader names
 *  it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const placeSaid = ({ kind, ref, page, sheet, cell, range }: Placed): View => {
  if (kind === "document") return said("screen.document.whole");
  if (sheet === NO_SHEET && range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: range } });
  if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });
  return page === undefined ? called(ref) : said({ key: "screen.document.page", values: { page: page + 1 } });
};

// ---- a law, a standard, a policy or a decision ----

export const askLaws = (looked: Looking, name: string): Ask<Answer<"normsIn">> | null =>
  looked === null || !looked.for.startsWith(`${name}-`) || looked.words === ""
    ? null
    : look(OPS.normsIn, {
        ...{ kind: null, instrument: null, path: null, citation: looked.words, at: null, after: null, limit: ASKED },
      });
/** Choosing a rule that the record holds, by how it is cited, each with what went of it. */
export const choosingLaw = (given: {
  readonly name: string;
  readonly label: Phrase;
  readonly looking: Looking;
  readonly look: (looking: Looking) => void;
  readonly found: Reading<Answer<"normsIn">> | undefined;
  readonly liking: InLanguage["liking"];
  readonly choose: (law: Named) => void;
}): View =>
  looking<Answer<"normsIn">>({
    ...given,
    help: "screen.standard.law-help",
    shown: ({ items, next }) => ({
      whole: next === null && items.length <= MOST,
      rows: items.slice(0, MOST).map(({ id, citation, removed }) =>
        row({
          key: String(id),
          words: called(citation),
          says: wentFrom(given, removed),
          end: choose(`${given.name}-${id}`, () => given.choose({ id: String(id), name: citation })),
        }),
      ),
    }),
  });
