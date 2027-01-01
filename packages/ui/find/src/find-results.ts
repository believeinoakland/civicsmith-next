// What a search found: each part of the record by itself, how the words were read, what was looked in and what was not.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  fold,
  foundIn,
  grade as gradeMark,
  layout,
  link,
  list,
  moment,
  origin,
  type Phrase,
  paragraph,
  press,
  type RowParts,
  row,
  rows,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { FindView, Found, Lane, Searched } from "./find-seen.ts";
import { askOf, wordsOf } from "./find-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  ADD,
  AT,
  asked,
  asText,
  besideTold,
  documentAt,
  documentOf,
  exploring,
  gradeOf,
  itemNamed,
  joined,
  kindNamed,
  LEADS,
  laneLooks,
  laneNamed,
  line,
  placeOf,
  saidOver,
  sentences,
  space,
  standsSo,
  stateOf,
  type Turned,
  turning,
  valueOf,
  valueShown,
  waysFrom,
  withWords,
} from "./parts.ts";
import { type Called, calledIn, openedAs, recordMarks, recordSaid } from "./records-said.ts";

/** One thing found, as a row and as what holding it names. */
type Hit = { readonly row: RowParts & { readonly key: string; readonly pick: View }; readonly thing: Thing };
export type Thing = { readonly id: string } | { readonly document: string; readonly place: Placed };
type Placed = Extract<Extract<Searched, { readonly of: "passages" }>["hits"][number]["place"], object>;

/** What of the ask could not be told of something found, which is why it is shown and not counted as a match. */
// canon:8ghvb1 — Undetermined is a first-class answer
const untold = (fields: readonly string[]): View | null =>
  fields.length === 0
    ? null
    : undetermined(
        sentences(said("screen.find.hit-untold"), called(fields.map((one) => one.replace(":", " ")).join(", "))),
      );

type Excerpt = Extract<Searched, { readonly of: "passages" }>["hits"][number]["excerpt"];
/** Words as they stand in a document, with those looked for marked, and whether more stands before and after. */
export const quoted = ({ text, matches, cutBefore, cutAfter }: Excerpt): View => {
  const [before, after] = [cutBefore ? "…" : "", cutAfter ? "…" : ""];
  const shift = before.length;
  return foundIn(
    `${before}${text}${after}`,
    matches.map(({ from, to }) => ({ from: from + shift, to: to + shift })),
  );
};

/** The ways on from something found. */
const followed = (key: string, body: View): View => fold(`from-${key}`, "screen.find.follow", body);
const fromDocument = (key: string, id: string): View =>
  followed(
    key,
    waysFrom(
      [screenAddress(AT.findIn, { subject: id }), "search", "screen.find.find-in-it"],
      [exploring(id), "subject", "screen.find.explore"],
    ),
  );

/** That a member took back what they had said they saw, when and why, which stands wherever their words do; or that this
 *  isn't read, since the words alone would pass for what they still say. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function takenBack(observations: Found["observations"], id: string): View | null {
  const account = observations.find(({ observation }) => asText(observation) === id);
  if (account === undefined) return said("screen.find.account-unread");
  const { by, withdrawn } = account;
  return withdrawn === null
    ? null
    : together(
        strong(said({ key: "screen.find.account-back", values: { member: asText(by) } })),
        space,
        moment(asText(withdrawn.at)),
        called(": "),
        written(asText(withdrawn.reason)),
      );
}

type Subject = Extract<Searched, { readonly of: "subjects" }>["hits"][number]["subject"];
const folded = (name: string): string => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
/** Whether two share a name, by what they are called or by another name of theirs. */
const isOfOneName = (one: Subject, other: Subject): boolean => {
  const names = new Set([other.label, ...other.aliases].map(folded));
  return one.id !== other.id && [one.label, ...one.aliases].some((name) => names.has(folded(name)));
};
/** What the answer holds of somebody that tells them from another of their name: their numbers, and since when they are
 *  followed. */
// canon:b2hfhj — There is one entity per person across every role and every source
const toldApart = ({ identifiers, registered }: Subject): readonly View[] => [
  ...(identifiers.length === 0 ? [] : [called(identifiers.map(({ value }) => value).join(", "))]),
  together(said("screen.subject.added-on"), space, moment(registered)),
];

/** What is found in a part, a row for each, in the order the answer has them. */
export function hitsOf(answer: Found, lane: Searched, names: Called): readonly Hit[] {
  const { documents, observations } = answer;
  switch (lane.of) {
    case "documents":
      return lane.hits.map(({ key, document: id, undetermined: fields }) => {
        const held = documents.find(({ document }) => document === id);
        return {
          thing: { id },
          row: {
            key,
            pick: held === undefined ? documentAt(id) : called(held.name ?? held.address ?? id),
            words: strong(documentOf(documents, id)),
            beneath:
              held === undefined
                ? null
                : line(
                    said("screen.find.kind-document"),
                    gradeOf(held.grade),
                    together(said("screen.intake.entered"), space, moment(asText(held.entered))),
                    held.address === null ? null : called(siteOf(held.address)),
                    ...standsSo(held),
                    untold(fields),
                  ),
            says: held === undefined ? null : besideTold(held, documents),
            end: fromDocument(key, id),
          },
        };
      });
    case "passages":
      return lane.hits.map((hit) => {
        const { key, document: id, place, excerpt } = hit;
        const held = documents.find(({ document }) => document === id);
        return {
          thing: { document: id, place },
          row: {
            key,
            pick: called(excerpt.text),
            words: quoted(excerpt),
            beneath: line(
              said("screen.find.passage"),
              held === undefined ? null : gradeOf(held.grade),
              documentOf(documents, id),
              placeOf(place),
              ...saidOver(hit),
              ...(held === undefined ? [] : standsSo(held)),
              untold(hit.undetermined),
            ),
            says: held === undefined ? null : besideTold(held, documents),
            end: fromDocument(key, id),
          },
        };
      });
    case "team":
      return lane.hits.map(({ key, item, type, title, state: stands, changed, excerpt, undetermined: fields }) => ({
        thing: { id: item },
        row: {
          key,
          pick: called(title ?? item),
          words: strong(itemNamed(type, item, title)),
          beneath: line(
            said(kindNamed(type)),
            stateOf(type, stands),
            asText(type) === "observation" ? takenBack(observations, asText(item)) : null,
            together(said("screen.find.changed"), space, moment(asText(changed))),
            untold(fields),
          ),
          says:
            excerpt === null
              ? null
              : together(quoted(excerpt), excerpt.machineWritten ? together(space, origin({ by: "machine" })) : null),
          end: followed(key, waysFrom([exploring(item), "subject", "screen.find.explore"])),
        },
      }));
    case "content":
      return lane.hits.map(({ key, piece, excerpt, undetermined: fields }) => {
        const { document: id, place, readInPart, useLimit, wordsWider } = piece;
        const held = documents.find(({ document }) => document === id);
        const seen = observations.find(({ observation }) => observation === id);
        return {
          thing: { document: id, place },
          row: {
            key,
            pick: excerpt === null ? placeOf(place) : called(excerpt.text),
            words: excerpt === null ? placeOf(place) : quoted(excerpt),
            beneath: line(
              said("screen.find.cited-passage"),
              held === undefined ? null : gradeOf(held.grade),
              seen === undefined ? documentOf(documents, id) : said("screen.find.kind-observation"),
              seen === undefined ? null : called(asText(seen.by)),
              seen === undefined ? null : takenBack(observations, id),
              excerpt === null ? null : placeOf(place),
              ...saidOver({ says: "document", hidden: piece.hidden, machineRead: piece.machineRead }),
              ...(held === undefined ? [] : standsSo(held)),
              untold(fields),
            ),
            says: [
              !readInPart && !wordsWider && useLimit === null
                ? null
                : sentences(
                    // canon:8ghvb1 — Undetermined is a first-class answer
                    readInPart ? said("screen.document.more-stands-here") : null,
                    wordsWider ? said("screen.document.words-wider") : null,
                    useLimit === null ? null : said("screen.document.use-limit"),
                    useLimit === null ? null : called(useLimit.law),
                    useLimit === null ? null : written(useLimit.words),
                  ),
              held === undefined ? null : besideTold(held, documents),
            ],
            end: held === undefined ? null : fromDocument(key, id),
          },
        };
      });
    case "subjects":
      return lane.hits.map(({ key, subject, by, undetermined: fields }) => ({
        thing: { id: subject.id },
        row: {
          key,
          pick: called(subject.label),
          words: strong(itemNamed("subject", subject.id, subject.label)),
          beneath: line(
            said(codeWord("entities", subject.kind)),
            by === subject.label ? null : said({ key: "screen.find.known-as", values: { name: by } }),
            ...(lane.hits.some((other) => isOfOneName(subject, other.subject)) ? toldApart(subject) : []),
            untold(fields),
          ),
          end: followed(
            key,
            waysFrom(
              [exploring(subject.id), "subject", "screen.find.explore"],
              [withWords(screenAddress(AT.registers), subject.label), "search", "screen.find.search-registers"],
            ),
          ),
        },
      }));
    case "records":
      return lane.hits.map(({ key, found }) => {
        const id = asText(found.record);
        const shown = line(...recordSaid(lane.lane, found, names));
        const opens = openedAs(id);
        const { grade } = found.grounds;
        const letter = grade?.letter ?? null;
        return {
          thing: { id },
          row: {
            key,
            pick: shown,
            words: opens === null ? shown : thing({ kind: opens, id, name: shown, card: [said(laneNamed(lane.lane))] }),
            beneath: line(
              said(laneNamed(lane.lane)),
              ...found.cites.map((cited) => documentOf(documents, asText(cited.document))),
              letter === null || grade === null
                ? tag("screen.find.ungraded")
                : gradeMark({ scale: grade.scale, letter }),
              ...recordMarks(found),
              untold(found.undetermined.map(asText)),
            ),
            end: followed(key, waysFrom([exploring(id), "subject", "screen.find.explore"])),
          },
        };
      });
  }
}

/** The site an address is of. */
const siteOf = (address: string): string => (URL.canParse(address) ? new URL(address).host : address);

// ---- one part of an answer ----

/** The rows of a part, which can be picked and held together, all that matches among them. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
function found(view: FindView, answer: Found, lane: Searched, names: Called): View {
  const { address, memory, remember } = view;
  const hits = hitsOf(answer, lane, names);
  return together(
    rows({
      name: `found-${lane.lane}`,
      rows: hits.map((hit) => hit.row),
      hold: {
        acts: (picked) =>
          act(OPS.holdSelection, {
            key: `picked-${lane.lane}`,
            label: "screen.find.hold",
            icon: "hold",
            args: () => ({
              ask: {
                of: "things" as const,
                things: hits.flatMap(({ row: { key }, thing }) => (picked.includes(key) ? [thing] : [])),
              },
            }),
            then: ({ written: held }) => remember({ held, opened: null, let: null }),
          }),
      },
    }),
    layout(
      "acts",
      act(OPS.holdSelection, {
        key: `all-${lane.lane}`,
        label: "screen.find.hold-all",
        tone: "quiet",
        args: () => ({
          ask: { of: "search" as const, ask: { ...askOf(address, memory), join: answer.joined }, lane: lane.lane },
        }),
        then: ({ written: held }) => remember({ held, opened: null, let: null }),
      }),
      press({
        key: lane.lane,
        label: "screen.find.narrow",
        means: "screen.find.narrow-means",
        tone: "quiet",
        on: memory.by?.lane === lane.lane,
        does: () => remember({ by: memory.by?.lane === lane.lane ? null : { lane: lane.lane, field: "" } }),
      }),
    ),
  );
}

/** How a part is ordered. A figure of relevance is never given. */
// canon:crnvxr — Find
const ordered = ({ order }: Searched): View =>
  order.by === "field"
    ? said({ key: "screen.find.order-field", values: { field: order.field } })
    : said(order.by === "relevance" ? "screen.find.order-relevance" : "screen.find.order-own");

/** How many match in a part, once the member asked to count: at least so many where the look was cut. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
function countOf({ memory, readings }: FindView, lane: string): View | null {
  return memory.counted ? state(asked(readings.counts), (counts) => countIn(counts, lane)) : null;
}
/** How many match in a part, as they were counted. */
export function countIn({ lanes }: Answer<"countMatches">, lane: string): View | null {
  const count = lanes.find((one) => one.lane === lane);
  if (count === undefined || !count.searched) return null;
  return sentences(
    strong(
      said({
        key: count.looked === "whole" ? "screen.find.count" : "screen.find.count-at-least",
        values: { count: count.n },
      }),
    ),
    count.undetermined === 0 ? null : said({ key: "screen.find.count-untold", values: { count: count.undetermined } }),
  );
}

/** One part of an answer: what it looks at, what it found and how to read on. */
function partOf(view: FindView, answer: Found, lane: Searched, turned: Turned, names: Called): View {
  const { remember } = view;
  return section(
    laneNamed(lane.lane),
    together(
      layout("note", sentences(said(laneLooks(lane.lane)), ordered(lane), countOf(view, lane.lane))),
      lane.hits.length === 0
        ? layout("note", said(isCut(lane) ? "screen.find.part-none-so-far" : "screen.find.part-none-more"))
        : found(view, answer, lane, names),
      lane.looked === "bounded" ? layout("small", cutBy(lane)) : null,
      turning(lane.lane, turned, lane.next, (to) =>
        remember({ on: to.length === 0 ? null : { lane: lane.lane, turned: to } }),
      ),
      byValue(view, lane.lane, answer.joined),
    ),
  );
}

/** Whether there may be more of a part than an answer has. */
const isCut = ({ looked, next }: Searched): boolean => looked === "bounded" || next !== null;

/** What cut a look short, and whether the part's pages go on from there, so that nothing found is said of what was looked at alone. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
const cutBy = (lane: Extract<Searched, { readonly looked: "bounded" }>): View =>
  sentences(
    said("screen.find.cut"),
    lane.order.by === "field"
      ? said("screen.find.cut-no-page")
      : lane.next === null
        ? null
        : said("screen.find.cut-goes-on"),
    ...lane.cuts.map((cut) =>
      cut.by === "narrowing"
        ? together(said(codeWord("find", "narrowing")), space, called("("), said(laneNamed(cut.lane)), called(")"))
        : said(codeWord("find", cut.by)),
    ),
  );

// ---- narrowing by a field ----

/** The values of a field among what matches, with how many hold each; choosing one adds it to the words. */
// canon:crnvxr — Find
function byValue(view: FindView, lane: string, joined: Found["joined"]): View | null {
  const { address, memory, readings, remember } = view;
  const { by } = memory;
  if (by?.lane !== lane) return null;
  return layout(
    "box",
    state(readings.vocabulary, ({ fields }) => {
      const countable = fields.filter((one) => one.of.some((of) => of === lane) && canCount(one.holds));
      return countable.length === 0
        ? layout("small", said("screen.find.narrow-none"))
        : layout(
            "acts",
            ...countable.map(({ name }) =>
              press({
                key: `${lane}-${name}`,
                label: fieldNamed(name),
                means: "screen.find.narrow-by-means",
                tone: "quiet",
                on: by.field === name,
                does: () => remember({ by: { lane, field: name } }),
              }),
            ),
          );
    }),
    by.field === ""
      ? null
      : state(asked(readings.values), ({ values, undetermined: lacking, more, counted }) =>
          together(
            values.length === 0
              ? layout("small", said("screen.find.values-none"))
              : layout(
                  "sheet",
                  ...values.map(({ value, n }) =>
                    row({
                      key: value,
                      words: valueShown(lane, value),
                      beneath: said({ key: "screen.find.count", values: { count: n } }),
                      end: press({
                        label: "screen.find.only-these",
                        means: "screen.find.only-these-means",
                        does: () =>
                          remember({
                            words: narrowedTo(wordsOf(address, memory), `${by.field}:"${value.replaceAll('"', "")}"`),
                            join: joined === "any" ? "any" : memory.join,
                            rewritten: memory.rewritten + 1,
                            on: null,
                            by: null,
                            counted: false,
                          }),
                      }),
                    }),
                  ),
                ),
            layout(
              "small",
              sentences(
                lacking === 0 ? null : said({ key: "screen.find.values-untold", values: { count: lacking } }),
                more ? said("screen.find.values-more") : null,
                counted.searched && counted.looked === "bounded" ? said("screen.find.values-at-least") : null,
              ),
            ),
          ),
        ),
  );
}
/** The words with something more that is wanted. What was typed is kept together, so that this is wanted of all of it,
 *  whether all of the words are looked for, any of them, or either side of an `OR`. */
const narrowedTo = (words: string, wanted: string): string =>
  `${/\s/.test(words) ? `(${words})` : words} AND ${wanted}`;
/** Only what holds one of a list, a letter or an id can be listed by its values. */
const canCount = (holds: string): boolean => holds === "closed" || holds === "grade";
const FIELDS: Readonly<Record<string, Phrase>> = {
  type: "screen.find.field-type",
  state: "screen.find.field-state",
  grade: "screen.find.field-grade",
  source: "screen.find.field-source",
  newer: "screen.find.field-newer",
  text_state: "screen.find.field-text-state",
  repair: "screen.find.field-repair",
  format: "screen.find.field-format",
  document_kind: "screen.find.field-document-kind",
  set_aside: "screen.find.field-set-aside",
  awaits_review: "screen.find.field-awaits-review",
};
/** A field by its name in words, or, where it is one part's own, as it is typed. */
const fieldNamed = (name: string): Phrase =>
  FIELDS[name] ?? { key: "screen.find.field-typed", values: { field: name } };

// ---- how the words were read ----

type Warning = Found["read"]["warnings"][number];
/** Something typed that could not be read as it was typed: what was wrong, and what was made of it. */
// canon:crnvxr — Find
export const warned = (warning: Warning): View =>
  row({
    key: valueOf(warning.typed, warning.code),
    mark: withIcon("question"),
    words: together(written(asText(warning.typed)), space, said(codeWord("query", warning.code))),
    beneath: sentences(
      said(
        warning.code === "field_unknown"
          ? "screen.find.read-as-words"
          : warning.dropped
            ? "screen.find.left-out"
            : "screen.find.read-otherwise",
      ),
      warning.code === "near_distance_bounded"
        ? said({ key: "screen.find.read-distance", values: { distance: warning.read } })
        : null,
      "listed" in warning ? together(said("screen.find.can-be"), space, called(warning.listed.join(", "))) : null,
      "parts" in warning ? together(said("screen.find.can-be"), space, called(warning.parts.join(", "))) : null,
    ),
  });

/** That nothing held all of the words, so that any of them was looked for. */
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
export function widened({ allFoundNone, lanes, tally, unread }: Found, lookOn: () => void): View | null {
  if (allFoundNone === null) return null;
  // Text that nobody has read may hold all of them, and is in no part that a further look reaches.
  const { cut } = allFoundNone;
  const whole = cut.length === 0 && !lacksText(tally);
  const parts = lacksText(tally) && !cut.some((lane) => String(lane) === "passages") ? [...cut, "passages"] : cut;
  return layout(
    "box",
    sentences(
      whole
        ? strong(said("screen.find.none-of-all"))
        : together(
            strong(said("screen.find.none-of-all-so-far")),
            space,
            joined(parts.map((lane) => said(laneNamed(lane)))),
            called("."),
          ),
      said(
        lanes.some((lane) => lane.searched && lane.hits.length > 0)
          ? "screen.find.any-of-them"
          : isInPart({ lanes, tally, unread })
            ? "screen.find.nor-any-so-far"
            : "screen.find.nor-any-of-them",
      ),
    ),
    cut.length === 0
      ? null
      : layout(
          "acts",
          press({
            label: "screen.find.look-on-for-all",
            means: "screen.find.look-on-for-all-means",
            does: lookOn,
          }),
        ),
  );
}

// ---- what was looked in ----

export const isSearched = (lane: Lane): lane is Searched => lane.searched;
type Tally = NonNullable<Found["tally"]>;
/** Whether some text of the documents looked in was not searched, so that what wasn't found may stand in it. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
const lacksText = (tally: Found["tally"]): boolean => tally !== null && !tally.allSearched;
/** Whether something that was asked was not looked through, could not be read, or changed too lately to be in the
 *  answer. */
const isInPart = ({ lanes, tally, unread }: Pick<Found, "lanes" | "tally" | "unread">): boolean =>
  unread ||
  lacksText(tally) ||
  lanes.some((lane) => (lane.searched ? lane.looked === "bounded" : lane.not.why === "unreadable"));

type Counted = "whole" | "part" | "underway" | "not-yet" | "none" | "held" | "uncaptured" | "undetermined" | "better";
/** How the text of the documents looked in stands: each count apart, and never a proportion. */
// canon:9b7n7z — Tally
function textRead(tally: Tally): View {
  const { inScope, cuts, counted, whole, part, none, held } = tally;
  const countOf = (key: Counted, n: number): View => said({ key: `screen.find.text-${key}`, values: { count: n } });
  const said1 = (key: Counted, n: number): readonly View[] => (n === 0 ? [] : [countOf(key, n)]);
  return together(
    paragraph(
      said({
        key: cuts.length === 0 ? "screen.find.in-scope" : "screen.find.in-scope-at-least",
        values: { count: inScope },
      }),
      ...(counted < inScope ? [space, said({ key: "screen.find.counted", values: { count: counted } })] : []),
    ),
    list([
      ...said1("whole", whole),
      ...part.map(({ why, documents }) => together(countOf("part", documents), space, said(codeWord("find", why)))),
      ...said1("underway", tally.underway),
      ...said1("not-yet", tally.notYet),
      ...none.map(({ why, documents }) => together(countOf("none", documents), space, said(codeWord("find", why)))),
      ...held.map(({ why, documents }) =>
        together(
          countOf("held", documents),
          space,
          said(foreignCodeWord("@civicsmith/intake-file-safety" as never, why) ?? "screen.find.held-unworded"),
        ),
      ),
      ...said1("uncaptured", tally.uncaptured),
      ...said1("undetermined", tally.undetermined),
      ...said1("better", Math.max(0, ...tally.readBetter.map(({ documents }) => documents))),
    ]),
    tally.nothingReads === null
      ? null
      : paragraph(said("screen.find.nothing-reads"), space, said(codeWord("text", tally.nothingReads))),
  );
}

/** What the search looked in and what it did not, so that nothing found is said only of what was looked at. */
// canon:ak1b6b — Four levels may need to be searched, and the open internet is the fourth
export function covered(answer: Found, counting: { readonly on: boolean; readonly turn: () => void } | null): View {
  const { levels, lanes, tally, notSearched, unread, within } = answer;
  return section(
    "screen.find.covered",
    together(
      layout("small", said("screen.find.covered-says")),
      layout(
        "sheet",
        ...levels.map(({ level, found: came, whole }) =>
          row({
            key: level,
            mark: withIcon(level === "internet" ? "nobody" : level === "meaning" ? "finding" : "capture"),
            words: strong(said(codeWord("dimension", level))),
            beneath: line(
              said(codeWord("find", came)),
              // Where there is no document to look in, nothing was looked through.
              came === "none" && !(level === "content" && tally?.inScope === 0)
                ? said(whole ? "screen.find.none-whole" : "screen.find.none-in-part")
                : null,
              level === "internet" ? said("screen.find.not-the-internet") : null,
            ),
            says: level === "content" && tally !== null ? textRead(tally) : null,
          }),
        ),
      ),
      layout(
        "small",
        sentences(
          said(whereTold(within)),
          ...lanes.flatMap((lane) =>
            lane.searched
              ? lane.looked === "whole"
                ? []
                : [together(said(laneNamed(lane.lane)), called(": "), said("screen.find.none-in-part"), called("."))]
              : lane.not.why === "nothing_asked"
                ? []
                : [together(said(laneNamed(lane.lane)), called(": "), said(codeWord("find", lane.not.why)))],
          ),
          notSearched.length === 0 ? null : said("screen.find.kinds-not-searched"),
          unread ? said("screen.find.unread") : null,
          together(said("screen.find.leads-apart"), space, link(LEADS, said("screen.find.leads-open")), called(".")),
          said("screen.find.counted-apart"),
          together(said("screen.find.answered"), space, moment(asText(answer.at)), called(".")),
        ),
      ),
      counting === null
        ? null
        : layout(
            "acts",
            press({
              label: "screen.find.count-them",
              means: "screen.find.count-them-means",
              on: counting.on,
              does: counting.turn,
            }),
          ),
    ),
  );
}
/** Where an answer looked. */
export const whereTold = (within: Found["within"]): Phrase => {
  switch (within.in) {
    case "whole":
      return within.widenedFrom === null ? "screen.find.looked-whole" : "screen.find.looked-widened";
    case "focus":
      return within.documents + within.others === 0
        ? "screen.find.looked-focus-empty"
        : { key: "screen.find.looked-focus", values: { documents: within.documents, others: within.others } };
    default:
      return { key: "screen.find.looked-held", values: { documents: within.documents, others: within.others } };
  }
};

/** What was found, or that nothing was. */
export function answered(view: FindView, answer: Found, names: Called): View {
  const { address, memory, readings } = view;
  const { on } = memory;
  const warnings = answer.read.warnings;
  const searched = answer.lanes.filter(isSearched);
  const some = searched.filter(({ hits }) => hits.length > 0);
  // A part whose look was cut before it found anything stands too, since its next page looks on.
  const cut = searched.filter((lane) => lane.hits.length === 0 && isCut(lane));
  return together(
    warnings.length === 0 ? null : layout("sheet", ...warnings.map(warned)),
    memory.join === "any" ? layout("small", said("screen.find.any-of-your-words")) : null,
    widened(answer, () => view.remember({ join: "all", on: null, counted: false, by: null })),
    on !== null
      ? // One part read further on stands alone, with the way back to all of them.
        state(asked(readings.more), ({ given: more, each }) =>
          together(...more.lanes.filter(isSearched).map((lane) => partOf(view, more, lane, on.turned, calledIn(each)))),
        )
      : together(
          some.length === 0 ? nothing(wordsOf(address, memory), answer) : null,
          ...[...some, ...cut].map((lane) => partOf(view, answer, lane, [], names)),
        ),
    covered(answer, { on: memory.counted, turn: () => view.remember({ counted: !memory.counted }) }),
  );
}

/** Nothing found, said only of what was looked at. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const nothing = (words: string, answer: Found): View => {
  const cut = isInPart(answer);
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("nobody"),
        words: [
          strong(said({ key: cut ? "screen.find.nothing-so-far" : "screen.find.nothing", values: { words } })),
          space,
          said("screen.find.nothing-says"),
        ],
      }),
    ),
    layout("acts", link(ADD, withIcon("add", said("screen.find.capture-it")), { as: "button" })),
  );
};

// ---- what can be typed ----

/** What the line to search by understands beside plain words. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const whatCanBeTyped = ({ readings: { vocabulary } }: FindView): View =>
  fold(
    "typed",
    "screen.find.can-type",
    together(
      list([
        said("screen.find.type-words"),
        said("screen.find.type-phrase"),
        said("screen.find.type-either"),
        said("screen.find.type-without"),
        said("screen.find.type-near"),
        said("screen.find.type-field"),
      ]),
      state(vocabulary, ({ fields }) =>
        subsection("screen.find.type-fields", paragraph(called(fields.map(({ name }) => name).join(", ")))),
      ),
    ),
  );
