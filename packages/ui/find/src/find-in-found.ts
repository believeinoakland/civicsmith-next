// What was found in a document, a held set or a project: each match with its passage, what was read there, who has
// recorded it already, and the acts by which a member records it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  figure,
  fold,
  foundIn,
  layout,
  link,
  list,
  origin,
  type Phrase,
  press,
  row,
  said,
  screenAddress,
  section,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  type Doing,
  type FindInView,
  type Found,
  type Kind,
  type Match,
  type Reads,
  tableKey,
} from "./find-in-seen.ts";
import { quoted } from "./find-results.ts";
import {
  AT,
  asText,
  besideTold,
  documentOf,
  itemNamed,
  joined,
  laneNamed,
  line,
  placeOf,
  saidOver,
  sentences,
  space,
  standsSo,
  turning,
  withWords,
} from "./parts.ts";
import { recording } from "./recording.ts";

const KIND: Readonly<Record<Kind, Phrase>> = {
  people: "screen.find-in.people",
  money: "screen.find-in.money",
  dates: "screen.find-in.dates",
  requirements: "screen.find-in.requirements",
  events: "screen.find-in.events",
  term: "screen.find-in.term-found",
};

/** What an entity found is called and what kind it is, where the record says. */
type Named = { readonly label: string | null; readonly kind: string | null };
const namesIn = ({ each }: Reads["found"]): ReadonlyMap<string, Named> =>
  new Map(each.flatMap((one) => (one.is === "read" ? one.value.map((named) => [named.id, named] as const) : [])));

/** Whether something was left out of the words of an agenda's item, whose kinds alone the fact `leftOut` lists. */
const isCut = ({ facts: { leftOut } }: Extract<Match["read"], { readonly as: "event" }>["item"]): boolean =>
  Array.isArray(leftOut) && leftOut.length > 0;

/** What was read at a match, as it was read and no more. */
// canon:8ghvb1 — Undetermined is a first-class answer
function readThere({ read }: Match, names: ReadonlyMap<string, Named>): View | null {
  switch (read.as) {
    case "people": {
      const named = names.get(read.entity);
      return line(
        itemNamed("subject", read.entity, named?.label ?? read.name),
        named?.label === read.name || named?.label == null
          ? null
          : said({ key: "screen.find-in.as-called", values: { name: read.name } }),
        said(read.by === "reference" ? "screen.find-in.by-reference" : "screen.find-in.by-name"),
      );
    }
    case "money":
      if (read.figure === null)
        return undetermined(sentences(said("screen.find-in.figure-unread"), said(codeWord("calc", read.fault))));
      return "value" in read.figure
        ? together(amount(read.figure.value, read.figure.sign === "-"), ...currencyOf(read.figure.currency))
        : together(
            called(asText(read.figure.low)),
            called("–"),
            called(asText(read.figure.high)),
            ...currencyOf(read.figure.currency),
          );
    case "date":
      return read.date === null ? undetermined(said("screen.find-in.no-whole-date")) : day(read.date);
    case "period": {
      const unit = foreignCodeWord("@civicsmith/found-calc" as never, read.unit);
      return line(
        said("screen.find-in.a-period"),
        together(
          ...(read.amount === null ? [] : [figure(read.amount), space]),
          unit === null ? called(read.unit) : said(unit),
        ),
      );
    }
    case "requirement":
      return said("screen.find-in.a-requirement");
    case "event":
      return line(
        read.item.label === null ? said("screen.find-in.an-event") : called(read.item.label),
        isCut(read.item) ? said("screen.find-in.words-left-out") : null,
      );
    case "term":
      return null;
    case "column":
      return line(
        said(read.holds === "money" ? "screen.find-in.column-money" : "screen.find-in.column-dates"),
        said({ key: "screen.find-in.column-rows", values: { count: read.rows } }),
        said("screen.find-in.column-says"),
      );
  }
}
const amount = (value: { readonly charAt: unknown }, below: boolean): View => {
  const digits = asText(value);
  const [whole = "", part] = digits.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return called(`${below ? "-" : ""}${grouped}${part === undefined ? "" : `.${part}`}`);
};
const currencyOf = (currency: { readonly charAt: unknown } | undefined): readonly View[] =>
  currency === undefined ? [] : [space, called(asText(currency))];

/** Which acts record a match, by what was read there. Only a person has facts of their own here, so an office or a body
 *  found by its name can be cited and no more. */
// canon:bxj6ma — Nothing is recorded by finding across a scope; a result becomes a fact only through its own act
function acts(match: Match, names: ReadonlyMap<string, Named>): readonly Doing[] {
  const { read } = match;
  switch (read.as) {
    case "people":
      return names.get(read.entity)?.kind === "person" ? ["person", "cite"] : ["cite"];
    case "money":
      return ["money", "cite"];
    case "date":
      return ["dated", "cite"];
    case "period":
    case "requirement":
      return ["norm", "cite"];
    case "column":
      return ["table", "cite"];
    default:
      return ["cite"];
  }
}
const DOING: Readonly<Record<Doing, readonly [label: Phrase, means: Phrase]>> = {
  person: ["screen.find-in.add-fact", "screen.find-in.add-fact-means"],
  dated: ["screen.find-in.record-date", "screen.find-in.record-date-means"],
  norm: ["screen.find-in.hold-standard", "screen.find-in.hold-standard-means"],
  money: ["screen.find-in.read-money", "screen.find-in.read-money-means"],
  table: ["screen.find-in.declare-table", "screen.find-in.declare-table-means"],
  cite: ["screen.find-in.cite", "screen.find-in.cite-means"],
};

/** What was found as it was written, marked among the words around it, or a term in it where nothing is around it. */
function words({ read, words: as, around }: Match, term: string | null): View {
  if (read.as === "column") return written(read.header ?? as);
  if (around !== undefined) return quoted(around);
  const from = read.as !== "term" || term === null ? -1 : as.toLowerCase().indexOf(term.toLowerCase());
  return from < 0 || term === null ? written(as) : foundIn(as, [{ from, to: from + term.length }]);
}

/** The key by which a match is opened: a table's, by the place its cells are read at. */
const openedBy = (match: Match, doing: Doing): string => (doing === "table" ? tableKey(match) : match.key);

/** What is recorded from the passage a match stands in, by whom. The passage may be a whole page, so it isn't said of the
 *  words that were matched. */
// canon:r36beb — "Find in this", and browse
function recordedThere({ recorded }: Match): View | null {
  const each = new Map(recorded.map((one) => [`${one.lane} ${one.by}`, one]));
  return recorded.length === 0
    ? null
    : together(
        said("screen.find-in.recorded"),
        space,
        joined(
          [...each.values()].map(({ lane, by }) =>
            by === null
              ? said(laneNamed(lane))
              : together(
                  said(laneNamed(lane)),
                  space,
                  said({ key: "screen.find-in.recorded-by", values: { member: by } }),
                ),
          ),
        ),
      );
}

/** What is said where the passage wasn't found to state what was recorded from it, or that can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
function inTextSaid(doing: Doing, inText: boolean | null | undefined): readonly View[] {
  const [notFound, untold] =
    doing === "person"
      ? (["screen.find-in.fact-not-found", "screen.find-in.fact-in-text-untold"] as const)
      : (["screen.subject.day-not-found", "screen.subject.day-untold"] as const);
  return inText === false ? [said(notFound)] : inText === null ? [undetermined(said(untold))] : [];
}

/** One match: its words as they were written, labeled as found by search, with its passage and what is recorded there. */
// canon:4305q6 — "Found by search" is neutral: nothing is recorded until a member records it
function match(view: FindInView, given: Found, one: Match, names: ReadonlyMap<string, Named>): View {
  const { memory, remember, offers } = view;
  const { open, done } = memory;
  const held = given.documents.find(({ document }) => document === one.document);
  const cells = one.row === null ? [] : one.row;
  const offered = acts(one, names).filter((doing) => offers(recording[doing].op));
  const opened = offered.find((doing) => open?.doing === doing && open.key === openedBy(one, doing));
  return row({
    key: one.key,
    mark: origin({ by: "search" }),
    words: words(one, memory.asked?.term ?? null),
    beneath: line(
      readThere(one, names),
      documentOf(given.documents, one.document),
      placeOf(one.place),
      ...saidOver(one),
      ...(held === undefined ? [] : standsSo(held)),
      recordedThere(one),
      one.recordedMore ? said("screen.find-in.recorded-more") : null,
      ...done.flatMap(({ key, doing, inText, apart }) =>
        key === one.key
          ? [
              strong(said(doing === "cite" ? "screen.find.cited" : "screen.find-in.recorded-now")),
              ...inTextSaid(doing, inText),
              ...(apart ? [said("screen.find-in.dated-apart")] : []),
            ]
          : [],
      ),
    ),
    end:
      offered.length === 0
        ? null
        : layout(
            "acts",
            ...offered.map((doing) => {
              const [label, means] = DOING[doing];
              return press({
                key: `${one.key}-${doing}`,
                label,
                means,
                on: opened === doing,
                ...(doing === "cite" && offered.length > 1 ? { tone: "quiet" as const } : {}),
                does: () => remember({ open: opened === doing ? null : { key: openedBy(one, doing), doing } }),
              });
            }),
          ),
    says: [
      cells.length === 0 ? null : layout("small", said("screen.find-in.its-row"), space, rowOf(cells)),
      held === undefined ? null : besideTold(held, given.documents),
    ],
  });
}
/** The matches of a kind on their surface. The one being recorded has its form right beneath it, as wide as the page, and
 *  the others go on after that. */
// canon:h3ek58 — Acts sit under what they act on, never in a distant toolbar
function matches(view: FindInView, given: Found, all: readonly Match[], names: ReadonlyMap<string, Named>): View {
  const { memory, remember } = view;
  const { open, done } = memory;
  const at = open === null ? -1 : all.findIndex((one) => open.key === openedBy(one, open.doing));
  const one = all[at];
  const surface = (some: readonly Match[]): View | null =>
    some.length === 0 ? null : layout("sheet", ...some.map((each) => match(view, given, each, names)));
  if (open === null || one === undefined) return together(surface(all));
  const held = given.documents.find(({ document }) => document === one.document);
  return together(
    surface(all.slice(0, at + 1)),
    layout(
      "box",
      recording[open.doing].form(view, one, held, (inText, apart) =>
        remember({
          open: null,
          settledBy: null,
          done: [
            ...done,
            { key: one.key, doing: open.doing, ...(inText !== undefined && { inText }), ...(apart && { apart }) },
          ],
        }),
      ),
    ),
    surface(all.slice(at + 1)),
  );
}

/** The cells of the row a match stands in. A formula the file never worked out has no value here. */
// canon:8ghvb1 — Undetermined is a first-class answer
const rowOf = (cells: NonNullable<Match["row"]>): View =>
  line(
    ...cells.map(({ text, undetermined: why }) => {
      if (why === null) return called(text ?? "");
      const word = foreignCodeWord("@civicsmith/found-formats" as never, why);
      return undetermined(word === null ? said("screen.find-in.cell-untold") : said(word));
    }),
  );

/** How a kind came out where this page has no match of it. That there is nothing is said only once every document was
 *  read whole for it. */
// canon:r36beb — "Find in this", and browse
const cameOut = (kind: Kind, given: Found): View => {
  const came = given.kinds.find((one) => one.kind === kind)?.cameOut;
  return layout(
    "note",
    said(
      came === "nothing"
        ? kind === "term"
          ? "screen.find-in.nothing"
          : kind === "people"
            ? "screen.find-in.nobody"
            : "screen.find-in.none-recognized"
        : came === "found"
          ? "screen.find-in.none-on-this-page"
          : "screen.find-in.none-so-far",
    ),
  );
};

/** What was looked for of a kind, where that is less than a member may take it for: people by the names the record has;
 *  and of agendas and minutes, what stands under a file number, whether or not any was found. */
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
const reachOf = (kind: Kind, { notRead: lacking }: Found): View | null =>
  kind === "people"
    ? layout("small", said("screen.find-in.only-named"))
    : kind === "events" && lacking.some(({ why }) => why === "numbered_only")
      ? layout("note", said("screen.find-in.only-numbered"))
      : null;

/** What could not be read whole, and so may hold more: each document, for what and why. */
export function notRead(
  given: Pick<Found, "notRead" | "recordedUnread" | "recordedUntold" | "documents">,
): View | null {
  const { notRead: lacking, recordedUnread, recordedUntold } = given;
  return lacking.length + recordedUnread.length + recordedUntold.length === 0
    ? null
    : fold(
        "not-read",
        "screen.find-in.not-read",
        together(
          list(
            lacking.map(({ document, kinds, why }) =>
              line(
                documentOf(given.documents, document),
                together(...kinds.flatMap((kind, at) => (at === 0 ? [] : [called(", ")]).concat(said(KIND[kind])))),
                said(codeWord("find.not-read-for", why)),
              ),
            ),
          ),
          recordedUnread.length + recordedUntold.length === 0
            ? null
            : layout("small", said("screen.find-in.recorded-untold")),
        ),
      );
}

/** Everything found on this page, by what was looked for. */
export function matched(view: FindInView, found: Reads["found"]): View {
  const { given } = found;
  const { memory, remember } = view;
  const { asked, turned } = memory;
  if (asked === null) return together();
  if (given.inScope === 0) return layout("note", said("screen.find-in.no-documents"));
  const names = namesIn(found);
  const whole = turned.length === 0 && given.next === null;
  return together(
    layout(
      "small",
      sentences(
        said({ key: "screen.find-in.looked-in", values: { looked: given.lookedIn, all: given.inScope } }),
        given.next === null ? null : said("screen.find-in.goes-on"),
        given.readIn === null ? said("screen.find-in.no-language") : null,
      ),
    ),
    ...asked.kinds.map((kind) => {
      const all = given.matches.filter((one) => one.kind === kind);
      return section(
        kind === "term" && asked.term !== null
          ? { key: "screen.find-in.term-of", values: { term: asked.term } }
          : KIND[kind],
        together(
          // How many there are is said only where all of them stand here.
          whole && all.length > 0
            ? layout("small", said({ key: "screen.find-in.count", values: { count: all.length } }))
            : null,
          all.length === 0 ? cameOut(kind, given) : matches(view, given, all, names),
          reachOf(kind, given),
          kind === "term" && asked.term !== null
            ? layout(
                "links",
                link(
                  withWords(
                    screenAddress(AT.find, {
                      subject: given.within.in === "focus" ? asText(given.within.project) : null,
                    }),
                    `"${asked.term.replaceAll('"', "")}"`,
                  ),
                  withIcon("search", said("screen.find-in.see-in-find")),
                ),
              )
            : null,
        ),
      );
    }),
    turning("found", turned, given.next, (to) => remember({ turned: to, open: null })),
    notRead(given),
  );
}
