// Finding what the record holds: the words and where to look, then what each part of the record answers or, with no
// words, all that is held; what is held together; and where nobody has looked.

import type { HeldDocument } from "@civicsmith/intake-review";
import {
  type Address,
  type Ask,
  type Choice,
  called,
  each,
  field,
  heading,
  layout,
  look,
  press,
  type Reading,
  refreshed,
  type Screen,
  said,
  searchBox,
  state,
  taken,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { browsing } from "./find-browse.ts";
import { nobodyHasLooked } from "./find-frontier.ts";
import { heldTogether } from "./find-held.ts";
import { answered, whatCanBeTyped } from "./find-results.ts";
import {
  ASKED_ANEW,
  askOf,
  BEGINS,
  type Browsed,
  type FindView,
  listsQuestions,
  type Memory,
  type NarrowedBy,
  onlyOf,
  type Reads,
  setLookedIn,
  within,
  wordsOf,
} from "./find-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asText, isDocument, isProject, kindNamed, kindsAmong, laneNamed, pageAt, turning } from "./parts.ts";
import { calledIn, withNames } from "./records-said.ts";
import { type ApartRead, apartAsks, besideIn } from "./told-apart.ts";

/** How much of each part of the record is shown at first, and how much on a page of one. */
const AT_FIRST = 10;
const PAGE = 25;
const MANY = 200;

/** The project whose questions are listed, where the member looks in what it is focused on. */
const drawnOnIn = (address: Address, memory: Memory) => {
  const where = within(address, memory);
  return where.in === "focus" ? { project: where.project, how: "draws" as const } : null;
};

/** The most documents asked for by their ids to say what they are called. */
const NAMED = 50;
const documentsNamed = (ids: readonly string[]) =>
  [...new Set(ids)].slice(0, NAMED).map((document) => look(OPS.heldDocument, { document }));

/** The documents of the passages in the held set that is opened. */
const documentsIn = ({ things }: NonNullable<Memory["opened"]>) =>
  documentsNamed(things.flatMap(({ held }) => ("document" in held ? [asText(held.document)] : [])).filter(isDocument));
/** What is read of what stands in that set: a passage's document, or what tells a thing from others. */
type Inside = { readonly document: HeldDocument } | { readonly apart: ApartRead };
type PartOf<K extends string, One> = One extends { readonly [P in K]: infer V } ? V : never;
/** Of what was read the part that was asked for there. */
const partOf = <K extends "document" | "apart">(one: Reading<Inside>, part: K): Reading<PartOf<K, Inside>> =>
  one.is !== "read"
    ? one
    : part in one.value
      ? { is: "read", value: (one.value as { readonly [P in K]: PartOf<K, Inside> })[part] }
      : { is: "waiting" };
/** A list with what tells apart those in it whose names don't. */
function withBeside(given: Answer<"browse">, came: readonly Reading<ApartRead>[]): Browsed {
  const beside = besideIn(given.items, came);
  return beside === undefined ? given : { ...given, beside };
}

function asks(address: Address, memory: Memory) {
  const ask = askOf(address, memory);
  const { on, by, frontier, opened, theme } = memory;
  const words = ask.query !== "";
  return {
    vocabulary: look(OPS.vocabulary, {}),
    mine: look(OPS.mySelections, {}),
    ...(address.subject !== null &&
      isProject(address.subject) && { project: look(OPS.projectStanding, { project: address.subject }) }),
    ...(words && { found: withNames(look(OPS.search, { ask, after: null, limit: AT_FIRST })) }),
    ...(words && on !== null && { more: withNames(look(OPS.search, { ask, after: pageAt(on.turned), limit: PAGE })) }),
    ...(words && memory.counted && { counts: look(OPS.countMatches, { ask }) }),
    ...(words && by !== null && { values: look(OPS.countValues, { ask, ...by }) }),
    ...(!words && { themes: look(OPS.themes, { words: null, after: pageAt(memory.themesOn), limit: MANY }) }),
    // What a colleague brings in shows by itself while the list stands on the screen.
    ...(!words &&
      listsQuestions(memory) && {
        asked: refreshed(
          look(OPS.questions, {
            states: null,
            about: null,
            project: drawnOnIn(address, memory),
            after: pageAt(memory.turned),
            limit: PAGE,
          }),
        ),
      }),
    ...(!words &&
      !listsQuestions(memory) &&
      theme === null && {
        listed: taken(
          each(
            refreshed(
              look(OPS.browse, {
                kinds: memory.kind === null ? null : [memory.kind],
                within: within(address, memory),
                only: onlyOf(memory),
                // The last changed first is the list's own order, in which two states of the same figures stand together.
                order: memory.order === "changed" ? null : { by: memory.order, descending: false },
                after: pageAt(memory.turned),
                limit: PAGE,
              }),
            ),
            ({ items }) => apartAsks(items),
          ),
          ({ given, each: came }): Browsed => withBeside(given, came),
        ),
      }),
    ...(!words &&
      theme !== null && {
        theme: each(look(OPS.readTheme, { theme, limit: MANY }), ({ members, hunches }) =>
          documentsNamed([...members, ...hunches].map(({ target }) => target.document)),
        ),
      }),
    ...(opened !== null && {
      within: taken(
        each(
          look(OPS.browse, {
            kinds: null,
            within: { in: "selection", selection: opened.selection.selection },
            only: null,
            order: null,
            after: null,
            limit: MANY,
          }),
          // A passage held is no item of the list, so its document is asked for by itself, before the others.
          ({ items }): readonly Ask<Inside>[] => [
            ...documentsIn(opened).map((ask) => taken(ask, (document): Inside => ({ document }))),
            ...apartAsks(items).map((ask) => taken(ask, (apart): Inside => ({ apart }))),
          ],
        ),
        ({ given, each: came }): Reads["within"] => {
          const documents = documentsIn(opened).length;
          return {
            given: withBeside(
              given,
              came.slice(documents).map((one) => partOf(one, "apart")),
            ),
            each: came.slice(0, documents).map((one) => partOf(one, "document")),
          };
        },
      ),
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: MANY }),
    }),
    ...(frontier !== null && {
      frontier: look(OPS.readFrontier, {
        level: frontier.level,
        part: frontier.part,
        after: pageAt(frontier.turned),
        limit: PAGE,
      }),
    }),
  };
}

/** The line to search by. What is typed there is told to nobody but the search. */
// canon:x2ecqv — A member's own search, view or read is not an observation
function searching({ address, memory, remember }: FindView): View {
  const words = wordsOf(address, memory);
  // A field keeps what stands in it, so words that were changed here stand in a field of their own.
  const name = `words-${memory.rewritten}`;
  return layout(
    "stack",
    searchBox(
      { name, label: "screen.find.words", most: 1_000, starts: words },
      press({
        label: "screen.find.search",
        means: "screen.find.search-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => {
          const now = typed(name).trim();
          // The same words are looked for by the same reading as before.
          remember({ ...ASKED_ANEW, words: now, ...(now === words && { join: memory.join }) });
        },
      }),
    ),
    layout("small", said(words === "" ? "screen.find.empty-browses" : "screen.find.empty-returns")),
  );
}

const NARROWED: readonly NarrowedBy[] = ["day", "week", "month", "watched", "flagged", "awaiting_review"];
const DAY = 86_400_000;
const BACK: Readonly<Partial<Record<NarrowedBy, number>>> = { day: 1, week: 7, month: 30 };
const EVERYTHING = "everything";

/** Where to look and what to leave out: each choice stands in sight, and takes effect as it is made. */
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
function choices(view: FindView): View {
  const { address, memory, readings, remember, now } = view;
  const { vocabulary, mine, project, themes } = readings;
  const words = wordsOf(address, memory) !== "";
  const kinds =
    vocabulary.is === "read" ? (vocabulary.value.fields.find(({ name }) => name === "type")?.values ?? []) : [];
  const held = mine.is === "read" ? mine.value : [];
  const lookedIn = setLookedIn(memory);
  const where: readonly Choice[] = [
    ...(address.subject === null
      ? []
      : [
          {
            value: "focus",
            words:
              project?.is === "read"
                ? said({ key: "screen.find.where-focus-of", values: { project: project.value.name } })
                : said("screen.find.where-focus"),
          },
        ]),
    { value: "whole", words: said("screen.find.where-whole") },
    ...held.map(({ selection, picked }) => ({
      value: selection,
      words: said({ key: "screen.find.where-held", values: { count: picked } }),
    })),
    // A set ends by itself within minutes. The choice it was stays in sight, so that another can be made.
    ...(lookedIn === null || held.some(({ selection }) => selection === lookedIn)
      ? []
      : [{ value: lookedIn, words: said("screen.find.where-ended") }]),
  ];
  const more =
    themes?.is === "read"
      ? turning("themes", memory.themesOn, themes.value.next, (themesOn) => remember({ themesOn, theme: null }))
      : null;
  return together(
    layout(
      "columns",
      words
        ? field({
            name: "part",
            label: "screen.find.look-in",
            help: "screen.find.look-in-help",
            takes: {
              one: [
                { value: EVERYTHING, words: said("screen.find.everything") },
                ...(vocabulary.is === "read" ? vocabulary.value.lanes : []).map(({ lane }) => ({
                  value: lane,
                  words: said(laneNamed(lane)),
                })),
              ],
            },
            choices: "menu",
            atOnce: {
              stands: memory.part ?? EVERYTHING,
              choose: (part) => remember({ ...ASKED_ANEW, part: part === EVERYTHING ? null : part }),
            },
          })
        : field({
            name: "kind",
            label: "screen.find.show",
            takes: {
              one: [
                { value: EVERYTHING, words: said("screen.find.everything") },
                ...kindsAmong(kinds).map((kind) => ({ value: kind, words: said(kindNamed(kind)) })),
              ],
            },
            choices: "menu",
            atOnce: {
              stands: memory.kind ?? EVERYTHING,
              choose: (kind) => remember({ ...ASKED_ANEW, theme: null, kind: kind === EVERYTHING ? null : kind }),
            },
          }),
      field({
        name: "only",
        label: "screen.find.only",
        takes: {
          one: [
            { value: EVERYTHING, words: said("screen.find.anything") },
            ...NARROWED.map((is) => ({ value: is, words: said(`screen.find.only-${is}`) })),
          ],
        },
        choices: "menu",
        atOnce: {
          stands: memory.only?.is ?? EVERYTHING,
          choose: (chosen) => {
            const is = NARROWED.find((one) => one === chosen);
            const back = is === undefined ? undefined : BACK[is];
            remember({
              ...ASKED_ANEW,
              theme: null,
              only:
                is === undefined
                  ? null
                  : { is, since: back === undefined ? null : new Date(now() - back * DAY).toISOString() },
            });
          },
        },
      }),
      where.length === 1
        ? null
        : field({
            name: "where",
            label: "screen.find.where",
            help: "screen.find.where-help",
            takes: { one: where },
            choices: "menu",
            atOnce: {
              stands: memory.where ?? (address.subject === null ? "whole" : "focus"),
              choose: (chosen) => remember({ ...ASKED_ANEW, theme: null, where: chosen }),
            },
          }),
      words
        ? null
        : field({
            name: "as",
            label: "screen.find.show-as",
            help: "screen.find.show-as-help",
            takes: {
              one: (["list", "table"] as const).map((as) => ({ value: as, words: said(`screen.find.as-${as}`) })),
            },
            choices: "menu",
            atOnce: { stands: memory.as, choose: (as) => remember({ as: as === "table" ? "table" : "list" }) },
          }),
      words || themes?.is !== "read" || themes.value.items.length === 0
        ? null
        : field({
            name: "theme",
            label: "screen.find.theme",
            help: "screen.find.theme-help",
            takes: {
              one: [
                { value: EVERYTHING, words: said("screen.find.any-theme") },
                // Two themes may have one name, and the test tells which is which.
                ...themes.value.items.map(({ id, name, test }) => ({ value: id, words: called(`${name}: ${test}`) })),
              ],
            },
            choices: "menu",
            atOnce: {
              stands: memory.theme ?? EVERYTHING,
              choose: (theme) => remember({ ...ASKED_ANEW, theme: theme === EVERYTHING ? null : theme }),
            },
          }),
    ),
    words || more === null ? null : layout("stack", layout("small", said("screen.find.themes-more")), more),
  );
}

// canon:crnvxr — Find
export const find: Screen<Reads, Memory> = {
  id: "find",
  at: AT.find,
  frame: "working",
  title: "screen.find.title",
  place: "find",
  opensPlace: true,
  memory: BEGINS,
  asks: (address, memory) => asks(address, memory) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) =>
    together(
      heading("screen.find.purpose", "screen.find.title", said("screen.find.says")),
      searching(view),
      choices(view),
      heldTogether(view),
      wordsOf(view.address, view.memory) === ""
        ? browsing(view)
        : state(view.readings.found, ({ given, each: names }) => answered(view, given, calledIn(names))),
      nobodyHasLooked(view),
      whatCanBeTyped(view),
    ),
};
