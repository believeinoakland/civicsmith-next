// Whom and what a document names: each subject its words were matched to, with how; the names matched to nobody; and what
// a member says of either.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import { personsToTick } from "@civicsmith/ui-apart";
import {
  act,
  called,
  empty,
  field,
  figure,
  fold,
  form,
  grade,
  layout,
  link,
  list,
  type Phrase,
  press,
  type RowParts,
  row,
  said,
  screenAddress,
  section,
  state,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { contradicts, quoteOf } from "./citing.ts";
import { OPS } from "./ops.ts";
import {
  documentAt,
  documentNamed,
  FIND,
  isProject,
  line,
  onceEach,
  placeOf,
  space,
  turning,
  valueOf,
  WHOLE_DOCUMENT,
  wentFrom,
} from "./parts.ts";
import { chosenFor, subjectFinder } from "./picking.ts";
import { type DocumentView, NAMES, type Reads, turnedIn, turner } from "./seen.ts";

type Reading = Reads["names"]["given"][number];
export type Match = Extract<Reading, { readonly entity: unknown }>;
type Unmatched = Exclude<Reading, Match>;
export const isMatch = (one: Reading): one is Match => "entity" in one;

/** A subject with every mention of it, the strongest match first. */
type Subject = { readonly entity: Match["entity"]; readonly mentions: readonly Match[] };
/** The letter a match earned; one with none stands after every other. */
const letterOf = ({ grade: { letter } }: Match): string => letter ?? "E";
export function subjectsOf(names: readonly Reading[]): readonly Subject[] {
  const found = new Map<Match["entity"], Match[]>();
  for (const one of names.filter(isMatch)) found.set(one.entity, [...(found.get(one.entity) ?? []), one]);
  return [...found]
    .map(([entity, mentions]) => ({
      entity,
      mentions: mentions.toSorted((one, other) => (letterOf(one) < letterOf(other) ? -1 : 1)),
    }))
    .toSorted((one, other) => (letterOf(one.mentions[0] as Match) < letterOf(other.mentions[0] as Match) ? -1 : 1));
}
/** The ids whose names are asked for. */
export const namedIds = (names: readonly Reading[]): readonly string[] => subjectsOf(names).map(({ entity }) => entity);

/** What a subject is called: the label the registry has, asked beside the names. */
export type Labels = Extract<Reads["names"]["each"][number], { is: "read" }>["value"];
export function labelsIn({ readings: { names } }: DocumentView): Labels {
  const read = names.is === "read" ? names.value.each[0] : undefined;
  return read?.is === "read" ? read.value : [];
}
export const subjectNamed = (id: string, labels: Labels): View => {
  const label = labels.find((one) => one.id === id);
  const name = label?.label == null ? said("screen.document.a-subject") : called(label.label);
  return thing({
    kind: "entity",
    id,
    name,
    card: [name, ...(label?.kind == null ? [] : [said(codeWord("entities", label.kind))])],
  });
};

/** What tells one name in the document from every other, whatever else was matched since it was listed. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const nameValue = ({ reference }: Reading): string =>
  valueOf(reference.passage.extent, reference.text, reference.key, reference.name);
const matchValue = (one: Match): string => valueOf(nameValue(one), one.entity);

const placeIn = ({ reference: { passage } }: Reading): View => placeOf(passage.extent);

/** A match that rests on a member's word: whose, and how they know. */
function testimony({ grade: from, basis }: Match): View {
  return together(
    said({ key: "screen.document.said-by", values: { member: "author" in from ? from.author : "" } }),
    called(": "),
    written(basis ?? ""),
  );
}

/** A subject: how it was matched, how often and where, whose word it rests on where it does, and any report that a match
 *  is wrong. One that a later reading no longer gives says so. */
// canon:q3x3jw — A grade says how easily someone else could check the thing, never whether it is true
function subjectRow({ entity, mentions }: Subject, labels: Labels): RowParts {
  const [best] = mentions as readonly [Match];
  const kind = labels.find((one) => one.id === entity)?.kind;
  const wrong = mentions.filter(({ disputed }) => disputed !== null);
  const told = [
    ...mentions.filter(({ method }) => method === "testimony").map(testimony),
    ...wrong.map(({ disputed }) =>
      together(
        said({ key: "screen.document.member-wrote", values: { member: disputed?.by ?? "" } }),
        space,
        written(disputed?.reason ?? ""),
      ),
    ),
  ];
  const stale = mentions.filter((one) => one.stale !== undefined).length;
  return {
    key: `subject-${entity}`,
    mark: withIcon(kind === "person" ? "subject" : "group"),
    words: subjectNamed(entity, labels),
    beneath: [
      best.grade.letter === null ? null : grade({ scale: "subject", letter: best.grade.letter, short: true }),
      said(codeWord("entities", best.method)),
      together(said("screen.document.mentions"), space, figure(mentions.length)),
      line(called(quoteOf(best.reference.text)), placeIn(best)),
      wrong.length === 0 ? null : tag("screen.document.disputed", { as: "attention" }),
      stale === 0
        ? null
        : tag(
            stale === mentions.length
              ? "screen.document.named-no-longer"
              : { key: "screen.document.named-less", values: { count: stale } },
            { as: "attention" },
          ),
    ],
    ...(told.length > 0 && { says: list(told) }),
  };
}

/** Saying that a match is wrong. The match stays as it is, with the report beside it. Whom the one chosen is a match to is
 *  told apart from another of the name once it is chosen: a document may name hundreds, and each is a look of its own. */
// canon:b2hfhj — There is one entity per person across every role and every source
function wrongMatch(view: DocumentView, document: string, matches: readonly Match[], labels: Labels): View | null {
  if (!view.offers(OPS.reportWrongResolution) || matches.length === 0) return null;
  const nameOf = (id: string): string => labels.find((one) => one.id === id)?.label ?? "";
  const { memory, readings, remember } = view;
  const match = matches.find((one) => matchValue(one) === memory.wrong?.match);
  const [whom] =
    match === undefined || nameOf(match.entity) === ""
      ? []
      : personsToTick({
          given: { persons: [{ person: match.entity, label: nameOf(match.entity) }] },
          each: [readings[`apart:${match.entity}`]],
        }).choices;
  return fold(
    "wrong-match",
    "screen.document.wrong-match",
    form(
      layout("note", said("screen.document.wrong-match-says")),
      field({
        name: "wrong-which",
        label: "screen.document.wrong-match-which",
        takes: {
          one: onceEach(matches, matchValue).map((one) => ({
            value: matchValue(one),
            words: line(called(quoteOf(one.reference.text)), placeIn(one), called(nameOf(one.entity))),
          })),
        },
        choices: "menu",
        atOnce: {
          stands: memory.wrong?.match ?? "",
          choose: (value) => {
            const chosen = matches.find((one) => matchValue(one) === value);
            remember({ wrong: chosen === undefined ? null : { match: value, entity: chosen.entity } });
          },
        },
      }),
      whom === undefined ? null : layout("small", whom.words),
      act(OPS.reportWrongResolution, {
        label: "screen.document.wrong-match-act",
        args: ({ reason }) =>
          match === undefined
            ? { missing: "screen.document.wrong-match-needed" }
            : { document, reference: match.reference, entity: match.entity, reason },
      }),
    ),
  );
}

/** Saying who a name is that was matched to nobody: the member's word, at the lowest grade. */
function whoItIs(view: DocumentView, document: string, unmatched: readonly Unmatched[]): View | null {
  if (!view.offers(OPS.testify) || unmatched.length === 0) return null;
  const who = chosenFor(view.memory, "who");
  const { testified } = view.memory;
  const [which, how] = [`unmatched-which-${testified}`, `unmatched-how-${testified}`];
  return fold(
    "who-it-is",
    "screen.document.unmatched",
    layout(
      "stack",
      layout("note", said("screen.document.unmatched-says")),
      field({
        name: which,
        label: "screen.document.unmatched-which",
        takes: {
          one: onceEach(unmatched, nameValue).map((one) => ({
            value: nameValue(one),
            words: line(called(quoteOf(one.reference.text)), placeIn(one)),
          })),
        },
        choices: "menu",
      }),
      subjectFinder(view, { name: "who", label: "screen.document.unmatched-who" }),
      form(
        field({
          name: how,
          label: "screen.document.unmatched-how",
          help: "screen.document.unmatched-how-help",
          takes: "lines",
          ownWords: true,
        }),
        act(OPS.testify, {
          label: "screen.document.unmatched-act",
          reason: "own",
          args: ({ chosen, typed }) => {
            const one = unmatched.find((each) => nameValue(each) === chosen(which));
            const basis = typed(how).trim();
            if (one === undefined || who === null) return { missing: "screen.document.unmatched-needed" };
            return basis === ""
              ? { missing: "screen.document.unmatched-how-needed" }
              : { document, reference: one.reference, entity: who.id, basis };
          },
          // Another name is another matter: nothing said of this one stands in its fields.
          then: () => view.remember({ finds: null, testified: testified + 1 }),
        }),
      ),
    ),
  );
}

/** Words as they are compared, however far apart they stand. A name is told as the document's own words, so its letters
 *  are held to be those. */
const plainly = (words: string): string => words.trim().replace(/\s+/g, " ");
/** Saying whom a passage names that the member chose in the text, by the name as it stands there: the way that needs no
 *  program to have found the name. */
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
// canon:27322k — Person
function whomItNames(view: DocumentView, document: string): View | null {
  if (!view.offers(OPS.testify)) return null;
  const { passage, testified } = view.memory;
  const who = chosenFor(view.memory, "named");
  const [name, how] = [`named-as-${testified}`, `named-how-${testified}`];
  return fold(
    "whom-it-names",
    "screen.document.names-by-hand",
    passage === null
      ? layout("note", said("screen.document.names-choose"))
      : layout(
          "stack",
          layout(
            "small",
            said("screen.document.cover-chosen"),
            space,
            placeOf(passage.place),
            called(": "),
            called(quoteOf(passage.text)),
          ),
          subjectFinder(view, { name: "named", label: "screen.document.unmatched-who" }),
          form(
            field({ name, label: "screen.document.names-as", help: "screen.document.names-as-help", takes: "line" }),
            field({
              name: how,
              label: "screen.document.unmatched-how",
              help: "screen.document.unmatched-how-help",
              takes: "lines",
              ownWords: true,
            }),
            act(OPS.testify, {
              key: "by-hand",
              label: "screen.document.unmatched-act",
              reason: "own",
              args: ({ typed }) => {
                const [named, basis] = [typed(name).trim(), typed(how).trim()];
                if (who === null) return { missing: "screen.document.names-who-needed" };
                if (named === "" || !plainly(passage.own).includes(plainly(named)))
                  return { missing: "screen.document.names-not-there" };
                if (basis === "") return { missing: "screen.document.unmatched-how-needed" };
                const reference = {
                  passage: { document, extent: passage.place },
                  text: named,
                  key: null,
                  name: named,
                };
                return { document, reference, entity: who.id, basis };
              },
              then: () => view.remember({ finds: null, testified: testified + 1 }),
            }),
          ),
        ),
  );
}

type PartsRead = Reads["interpreted"];
/** What came of looking for names in the document and in parts of it: whether all of it was looked through; whether any of
 *  it was or is to be; whether any is waited for; and why some couldn't be, where that leaves something out. */
function looking({ items }: PartsRead) {
  const names = items.flatMap(({ part, kinds }) =>
    kinds.flatMap((one) => (one.kind === "names" ? [{ part, state: one.state }] : [])),
  );
  const stands = (how: (typeof names)[number]["state"]["stands"]): boolean =>
    names.some((one) => one.state.stands === how);
  const isWhole = names.some((one) => one.part.kind === WHOLE_DOCUMENT.kind && one.state.stands === "done");
  // Where all of it was looked through, a part that couldn't be by itself leaves nothing out.
  const why = isWhole
    ? []
    : [...new Set(names.flatMap(({ state: one }) => (one.stands === "not_done" ? [one.why] : [])))];
  return { isWhole, isPartly: stands("done") || stands("waiting"), isWaiting: stands("waiting"), why };
}
/** What is said beside that no connection was found, where nobody has looked for the names by which one would be; `null`
 *  where some of it was looked through, or it isn't known. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function notLookedFor({ readings: { interpreted } }: DocumentView): Phrase | null {
  if (interpreted.is !== "read" || interpreted.value.next !== null) return null;
  const { isPartly, isWaiting, why } = looking(interpreted.value);
  if (isWaiting) return "screen.document.names-waiting";
  if (isPartly) return null;
  return why.length === 0 ? "screen.document.connections-unasked" : "screen.document.connections-not-looked";
}
/** What came of looking for names, where none was matched: that nobody has looked, that it goes on, or that none of
 *  those found is somebody the team follows, in all of it or in the parts that were looked through, since a part that is
 *  only cited is looked through by itself; and wherever they couldn't be looked for, that and why. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function lookedFor(view: DocumentView, anyMatched: boolean): View {
  return state(view.readings.interpreted, (parts) => {
    const { isWhole, isPartly, isWaiting, why } = looking(parts);
    return together(
      anyMatched || (why.length > 0 && !isPartly)
        ? null
        : empty(
            isWaiting
              ? "screen.document.names-waiting"
              : isWhole
                ? "screen.document.names-none"
                : isPartly
                  ? "screen.document.names-none-in-parts"
                  : "screen.document.names-unasked",
          ),
      why.length === 0
        ? null
        : undetermined(
            together(
              said(isPartly || anyMatched ? "screen.document.names-in-part" : "screen.document.names-not-looked"),
              ...why.flatMap((code) => {
                const word = foreignCodeWord("@civicsmith/intake-interpretation" as never, code);
                return word === null ? [] : [space, said(word), called(".")];
              }),
            ),
          ),
    );
  });
}

type Naming = Reads["naming"]["given"]["items"][number];
/** The documents of a page of those that name something, each once, but for the one it was asked from. */
export const namedIn = (items: readonly Naming[], document: string): readonly string[] =>
  [...new Set(items.map((one) => one.document))].filter((one) => one !== document);

/** One document that names it, by its own name: where, and whether a member says so and not the document as it was read,
 *  or a machine read it there. */
// canon:d6accz — Names of people, offices and documents carry a dotted underline and open a card
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function namingRow(
  id: string,
  namings: readonly Naming[],
  held: Reads["naming"]["each"][number] | undefined,
): RowParts {
  return {
    key: `naming-${id}`,
    mark: withIcon("document"),
    words: held?.is === "read" ? documentNamed(held.value) : documentAt(id),
    beneath: namings.map(({ place, named, stated }) =>
      line(
        place === null ? null : placeOf(place),
        named.machineRead ? tag("screen.document.machine-read") : null,
        stated === null ? null : said({ key: "screen.document.said-by", values: { member: stated.by } }),
        stated?.fromMachine === true ? said("screen.document.from-machine") : null,
        stated?.still === false ? said("screen.document.words-gone") : null,
      ),
    ),
  };
}

/** The documents that name something this one names, as far as they were read. */
function namedElsewhere(view: DocumentView, unmatched: readonly Unmatched[]): View | null {
  const { memory, remember, readings, address } = view;
  const { open } = memory;
  const sought = ({ reference }: Unmatched): string => valueOf(reference.key, reference.text);
  if (unmatched.length === 0) return null;
  return fold(
    "named-elsewhere",
    "screen.document.named-elsewhere",
    layout(
      "stack",
      field({
        name: "named-which",
        label: "screen.document.unmatched-which",
        takes: {
          one: onceEach(unmatched, sought).map((one) => ({
            value: sought(one),
            words: called(quoteOf(one.reference.text)),
          })),
        },
        choices: "menu",
        atOnce: {
          stands: open?.is === "name" ? valueOf(open.key, open.label) : "",
          choose: (value) => {
            const one = unmatched.find((each) => sought(each) === value)?.reference;
            remember({
              open: one === undefined ? null : { is: "name", key: one.key, label: one.text },
              turned: { ...memory.turned, naming: [] },
            });
          },
        },
      }),
      open?.is !== "name"
        ? null
        : state(readings.naming, ({ given: { items, next }, each }) => {
            const [others, turned] = [namedIn(items, address.subject ?? ""), turnedIn(memory, "naming")];
            return together(
              others.length > 0
                ? layout(
                    "sheet",
                    ...others.map((id, at) =>
                      row(
                        namingRow(
                          id,
                          items.filter((one) => one.document === id),
                          each[at],
                        ),
                      ),
                    ),
                  )
                : next === null && turned.length === 0
                  ? empty("screen.document.named-elsewhere-none")
                  : empty("screen.document.none-on-page"),
              turning("naming", turned, next, turner(view, "naming")),
            );
          }),
      layout("small", said("screen.document.named-elsewhere-says")),
    ),
  );
}

/** Having the names in it looked for. What for is where the member came from, or nothing. */
function look(view: DocumentView, document: string): View {
  const { within } = view.address;
  const [project, question] = within === null ? [null, null] : isProject(within) ? [within, null] : [null, within];
  return layout(
    "acts",
    act(OPS.interpretPart, {
      label: "screen.document.find-names",
      args: () => ({ document, part: WHOLE_DOCUMENT, for: { question, project } }),
    }),
  );
}

// canon:a91wgz — Document
export function itNames(view: DocumentView, document: string): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.document.names",
    together(
      look(view, document),
      state(readings.namesWent, ({ removed }) => wentFrom(view, removed)),
      state(readings.names, ({ given }) => {
        const [labels, subjects] = [labelsIn(view), subjectsOf(given)];
        const unmatched = given.filter((one): one is Unmatched => !isMatch(one));
        const shown = subjects.slice(0, memory.names);
        return together(
          subjects.length === 0 ? null : layout("sheet", ...shown.map((one) => row(subjectRow(one, labels)))),
          lookedFor(view, subjects.length > 0),
          shown.length === subjects.length
            ? null
            : press({
                label: "screen.document.more-names",
                means: "screen.document.more-names-means",
                tone: "quiet",
                does: () => remember({ names: memory.names + NAMES }),
              }),
          wrongMatch(view, document, given.filter(isMatch), labels),
          whoItIs(view, document, unmatched),
          whomItNames(view, document),
          namedElsewhere(view, unmatched),
        );
      }),
      contradicts(view),
      layout("note", said("screen.document.names-grades")),
      layout(
        "acts",
        link(screenAddress(FIND.explore, { subject: document }), said("screen.explore.title"), { as: "button" }),
      ),
    ),
    { means: "screen.document.names-means" },
  );
}
