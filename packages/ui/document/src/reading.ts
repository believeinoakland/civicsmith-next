// The words of a document: page by page, or beside another copy of the same address; what of it was not read; what the
// file holds beside its text; and how its text came to be read.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  called,
  compared,
  empty,
  field,
  figure,
  identifier,
  layout,
  link,
  madeBy,
  moment,
  type PassageShown,
  type Phrase,
  pageText,
  paragraph,
  press,
  quiet,
  type RowParts,
  row,
  type Stretch,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tabs,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { mayCite, onPassage } from "./citing.ts";
import { toldApart } from "./diff.ts";
import { linesIn, lineWays, markedOn, meant, type PageLines, parted } from "./lines.ts";
import { mending } from "./mending.ts";
import { INTAKE, joined, line, pageAt, pageOf, placeOf, RUNNING, sentences, space, turning } from "./parts.ts";
import {
  againstOf,
  type BesideKind,
  type DocumentView,
  type Memory,
  type Reads,
  type Text,
  turnedIn,
  turner,
  type Unread,
  type Versions,
  type Words,
} from "./seen.ts";

type Unit = Words["items"][number];

/** Where reading begins: at the page the member went to, or on from where they read to. */
export function readFrom({ page, on }: Pick<Memory, "page" | "on">) {
  const after = pageAt(on);
  if (after !== null) return { after };
  return page === null ? null : { place: { kind: "pdf-page", ref: `page ${page + 1}`, page } };
}
/** The most units read at once. */
export const UNITS = 60;

// ---- a page ----

/** What is on the page before the member: of a document with pages, that page alone; of any other, the stretch read. */
type Stretched = { readonly page: number | null; readonly units: readonly Unit[]; readonly next: string | null };
function onThePage({ items, next }: Words, page: number | null): Stretched {
  const first = items[0];
  const at = page ?? (first === undefined ? null : pageOf(first.place));
  if (at === null) return { page: null, units: items, next };
  const units = items.filter(({ place }) => pageOf(place) === at);
  // Another page begins within what was read, so this one is all here.
  return { page: at, units, next: units.length === items.length ? next : null };
}

/** The words of a unit as they are read: a list's numbers before its paragraphs, and a sheet's rows by their numbers. */
export function wordsOf({ text, lead, numbers, kind, place, lineRows }: Unit): string {
  if (kind === "sheet-rows")
    return text
      .split("\n")
      .map((cells, at) => {
        const number = lineRows?.[at];
        const shown = cells.split("\t").join(" | ");
        return number === undefined || number === lineRows?.[at - 1] ? shown : `${number}: ${shown}`;
      })
      .join("\n");
  const numbered = [...(numbers ?? [])]
    .reverse()
    .reduce((so, { at, number }) => `${so.slice(0, at)}${number} ${so.slice(at)}`, text);
  // What stands before the first run of an element is its number in a list; before a later run, words shown already.
  const goesOn = "run" in place && (place.run ?? 0) > 0;
  return lead === "" || goesOn ? numbered : `${lead} ${numbered}`;
}

/** What is said over a unit's words: what it is, where that isn't the running text; that the file hides it; and that a
 *  machine read it, unless that is said around it. */
// canon:a91wgz — Document
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function saidOver(unit: Unit, saysMachine: boolean): View | null {
  const { kind, hidden, machineRead, says } = unit;
  const over = [
    ...(RUNNING.has(kind) ? [] : [said(codeWord("text", kind))]),
    ...(says === "envelope" ? [said("screen.document.beside-the-text")] : []),
    ...(hidden ? [said("screen.document.hidden")] : []),
    ...(kind === "sheet-rows" ? [placeOf(unit.place)] : []),
    ...(machineRead && saysMachine ? [tag("screen.document.machine-read")] : []),
  ];
  return over.length === 0 ? null : line(...over);
}
/** One unit as it stands on the page. `someByMachine` is whether only some of what is shown was read by a machine. */
function passage(unit: Unit, someByMachine: boolean): PassageShown {
  const over = saidOver(unit, someByMachine);
  return {
    key: `unit-${unit.unit}`,
    text: wordsOf(unit),
    heading: unit.kind === "heading",
    ...(over !== null && { over }),
  };
}

/** The passages of a page, labeled as a machine's reading where a machine read them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function shownWords(view: DocumentView, units: readonly Unit[]): View {
  const { memory, remember } = view;
  const all = units.every(({ machineRead }) => machineRead);
  const page = linesShown(view, units);
  const marked = markedOn(view, page);
  const text = pageText({
    passages:
      page === null || marked === null
        ? units.map((unit) => passage(unit, !all))
        : parted(page, marked, passage(page.unit, !all).over),
    ...(mayCite(view) && {
      choosing: {
        chosen: memory.passage?.key ?? null,
        choose: (key, words) => {
          // The words selected say which lines of a page are meant.
          if (page !== null && key !== null && words !== null) return remember(meant(page, words));
          // Of a page drawn in parts, any but the one marked leads back to the page whole.
          const unit = key !== null && marked !== null ? page?.unit : units.find((one) => `unit-${one.unit}` === key);
          remember({
            passage:
              unit === undefined
                ? null
                : { key: `unit-${unit.unit}`, place: unit.place, text: wordsOf(unit), own: unit.text },
            lines: null,
          });
        },
        beneath: together(lineWays(view), onPassage(view)),
      },
    }),
  });
  if (!all) return text;
  const engines = [
    ...new Set(units.flatMap(({ producers }) => producers.flatMap(({ engine }) => (engine === null ? [] : [engine])))),
  ];
  return madeBy(
    {
      by: "machine",
      facts: sentences(
        said("screen.document.machine-read-says"),
        engines.length === 0 ? null : joined(engines.map(identifier)),
      ),
    },
    text,
  );
}

/** The page before the member by its lines, `null` where it isn't one page of a PDF, or nobody knows where they stand. */
function linesShown({ readings: { lines } }: DocumentView, units: readonly Unit[]): PageLines | null {
  const [unit, other] = units;
  const read = lines.is === "read" ? lines.value.each[0] : undefined;
  return unit === undefined || other !== undefined || read?.is !== "read" ? null : linesIn(unit, read.value);
}

/** Which page this is, the ways to the others, and the way to the file itself. */
function pageBar(view: DocumentView, text: Text, page: number | null): View {
  const { address, memory, remember } = view;
  const pages = text.reading?.pages ?? null;
  const go = (to: number, label: Phrase, icon: "back" | "next"): View =>
    press({
      label,
      means: "screen.document.page-means",
      icon,
      tone: "quiet",
      does: () => remember({ page: to, on: [], passage: null }),
    });
  return layout(
    "pagebar",
    page === null
      ? null
      : strong(
          said(
            pages === null
              ? { key: "screen.document.page", values: { page: page + 1 } }
              : { key: "screen.document.page-of", values: { page: page + 1, pages } },
          ),
        ),
    page === null || page === 0 ? null : go(page - 1, "screen.document.previous-page", "back"),
    page === null || pages === null || page + 1 >= pages ? null : go(page + 1, "screen.document.next-page", "next"),
    memory.view === "page" && text.state.text === "read" && mayCite(view)
      ? quiet(said("screen.document.select-to-cite"))
      : null,
    link(screenAddress(INTAKE.file, { subject: address.subject }), said("screen.document.open-original")),
  );
}

/** Why a page or a picture was not read. The word for `refused` is of a link that leads where Civicsmith doesn't go; here
 *  the program that reads pictures of pages refused it. */
const unreadWhy = (why: Parameters<typeof codeWord<"text">>[1]): View =>
  said(why === "refused" ? "screen.document.reader-refused" : codeWord("text", why));
/** Why a page has no words, as far as what was not read tells it. */
function nothingOnIt(unread: Unread | null, page: number): View {
  const why = unread?.items.find((one) => one.of === "page" && one.page === page);
  return why?.of === "page" ? undetermined(unreadWhy(why.why)) : empty("screen.document.no-words-here");
}

/** The words of the page the member is at. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
function byPage(view: DocumentView, text: Text): View {
  const { memory, remember, readings } = view;
  return state(readings.words, (words) => {
    const { page, units, next } = onThePage(words, memory.page);
    const more = next === null ? null : () => remember({ page, on: [...memory.on, next] });
    return together(
      pageBar(view, text, page),
      units.length > 0
        ? shownWords(view, units)
        : page === null
          ? empty("screen.document.no-words")
          : nothingOnIt(readings.unread.is === "read" ? readings.unread.value : null, page),
      layout(
        "acts",
        memory.on.length === 0
          ? null
          : press({
              label: "screen.document.read-back",
              means: "screen.document.read-on-means",
              icon: "back",
              tone: "quiet",
              does: () => remember({ on: memory.on.slice(0, -1) }),
            }),
        more === null
          ? null
          : press({
              label: page === null ? "screen.document.read-on" : "screen.document.rest-of-page",
              means: "screen.document.read-on-means",
              icon: "next",
              tone: "quiet",
              does: more,
            }),
      ),
      words.stillReading ? layout("note", said("screen.document.still-reading")) : null,
    );
  });
}

// ---- beside another copy ----

/** What changed between the two copies, as the program worked it out. */
function whatChanged(view: DocumentView): View {
  return state(view.readings.change, ({ verdict, why, changes, pages, readersDiffer }) =>
    layout(
      "box",
      verdict === "unchanged" && (why === "type_undecided" || why === "reader_undecided")
        ? paragraph(said("screen.document.reads-alike"))
        : paragraph(
            strong(said(codeWord("recognisers", verdict))),
            space,
            said(codeWord("recognisers", why)),
            called("."),
          ),
      ...changes.map(({ type }) => {
        const word = foreignCodeWord("@civicsmith/found-recognisers" as never, type);
        return word === null ? null : paragraph(said(word));
      }),
      pages === null || pages.length === 0
        ? null
        : layout(
            "acts",
            said("screen.document.pages-that-differ"),
            ...pages.slice(0, PAGES_LED_TO).map((page) =>
              press({
                key: `differs-${page}`,
                label: { key: "screen.document.page", values: { page: page + 1 } },
                means: "screen.document.page-means",
                tone: "quiet",
                does: () => view.remember({ page, on: [] }),
              }),
            ),
            pages.length > PAGES_LED_TO
              ? said({ key: "screen.document.more-pages", values: { count: pages.length - PAGES_LED_TO } })
              : null,
          ),
      readersDiffer ? layout("small", said("screen.document.readers-differ")) : null,
    ),
  );
}
const PAGES_LED_TO = 12;

/** One copy's units as they are compared, each under what is said of it. */
const keyed = (side: string, units: readonly Unit[], passages: readonly (readonly Stretch[])[]) =>
  units.flatMap((unit, at) => {
    const [words, over] = [passages[at] ?? [], saidOver(unit, true)];
    return words.length === 0 ? [] : [{ key: `${side}-${at}`, words, ...(over !== null && { over }) }];
  });

/** The choice of which other copy stands beside this one. */
function whichCopy({ address, memory, remember }: DocumentView, versions: Versions): View {
  const own = versions.items.find(({ document }) => document === address.subject);
  const others = versions.items.filter(({ document, cut }) => document !== address.subject && !cut);
  if (own === undefined || others.length === 0) return empty("screen.document.only-version");
  return field({
    name: "against",
    label: "screen.document.which-copy",
    takes: {
      one: others.map(({ document, at, by }) => ({
        value: document,
        words: line(moment(at), said(codeWord("review", by))),
      })),
    },
    choices: "menu",
    atOnce: {
      stands: memory.against?.document ?? "",
      choose: (value) => {
        const other = others.find(({ document }) => document === value);
        if (other !== undefined) remember({ against: againstOf(other, own) });
      },
    },
  });
}

/** This copy and another of the same address, the earlier first, each with the words the other lacks marked. */
// canon:02fp31 — See the versions the record holds of one address
function besideAnother(view: DocumentView, text: Text): View {
  const { readings, memory } = view;
  const versions = readings.document.is === "read" ? readings.document.value.each[0] : undefined;
  if (versions === undefined) return empty("screen.document.no-address");
  return state(versions, (all) =>
    together(whichCopy(view, all), memory.against === null ? null : setBeside(view, text, all, memory.against)),
  );
}
function setBeside(view: DocumentView, text: Text, versions: Versions, against: NonNullable<Memory["against"]>): View {
  const { memory, readings } = view;
  const served = (document: string | null): View | null => {
    const at = versions.items.find((one) => one.document === document)?.at;
    return at === undefined ? null : together(said("screen.document.served"), space, moment(at));
  };
  return together(
    whatChanged(view),
    state(readings.words, (own) =>
      state(readings.otherWords, (others) => {
        const mine = onThePage(own, memory.page);
        const its = onThePage(others, mine.page);
        const [first, second] = against.earlier ? [its, mine] : [mine, its];
        const goesOn = first.next !== null || second.next !== null;
        const { earlier, later, told } = toldApart(first.units.map(wordsOf), second.units.map(wordsOf), goesOn);
        const here = { title: "screen.document.this-copy", when: served(view.address.subject) } as const;
        const there = { title: "screen.document.the-other-copy", when: served(against.document) } as const;
        return together(
          pageBar(view, text, mine.page),
          compared(
            { ...(against.earlier ? there : here), passages: keyed("earlier", first.units, earlier) },
            { ...(against.earlier ? here : there), passages: keyed("later", second.units, later) },
          ),
          layout("note", said(told ? "screen.document.marked-says" : "screen.document.too-different")),
          goesOn ? layout("note", said("screen.document.compared-in-part")) : null,
        );
      }),
    ),
  );
}

// ---- what was not read ----

/** One thing that is not in the text, or is there in part, and why; or that its reader states of a text read whole. */
function unreadRow(item: Unread["items"][number], key: string): RowParts {
  const row = { key, mark: withIcon("undetermined") };
  switch (item.of) {
    case "page":
      return {
        ...row,
        words: said({ key: "screen.document.page", values: { page: item.page + 1 } }),
        beneath: [unreadWhy(item.why), item.owed ? said("screen.document.may-be-read-later") : null],
      };
    case "page_in_part":
      return {
        ...row,
        words: said({ key: "screen.document.page-in-part", values: { page: item.page + 1 } }),
        beneath: [
          item.unreadPictures > 0
            ? said({ key: "screen.document.pictures-unread", values: { count: item.unreadPictures } })
            : null,
          item.picturesUndetermined ? said("screen.document.pictures-untold") : null,
          item.partlyLegible ? said("screen.document.partly-legible") : null,
          item.undecoded ? said("screen.document.undecoded") : null,
        ],
      };
    case "part":
      return {
        ...row,
        words: said(codeWord("text", item.code)),
        beneath: [
          item.at === null ? null : placeOf(item.at),
          item.part === null ? null : identifier(item.part),
          item.count === null ? null : said({ key: "screen.document.how-many", values: { count: item.count } }),
        ],
      };
    case "rest": {
      const word =
        foreignCodeWord("@civicsmith/found-reading" as never, item.code) ??
        foreignCodeWord("@civicsmith/found-formats" as never, item.code);
      return {
        ...row,
        words: said("screen.document.rest-unread"),
        beneath: word === null ? identifier(item.code) : said(word),
      };
    }
  }
}

/** Everything of the document that is not in its text, and apart from it what its reader states by which no words are
 *  missing. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:8ghvb1 — Undetermined is a first-class answer
function notRead(view: DocumentView): View {
  return state(view.readings.unread, ({ items, next }) => {
    const missing = items.filter((item) => item.of !== "part" || item.textLost);
    const noted = items.filter((item) => item.of === "part" && !item.textLost);
    const sheet = (told: typeof items, name: string) =>
      layout("sheet", ...told.map((item, at) => row(unreadRow(item, `${name}-${at}`))));
    return together(
      missing.length === 0
        ? null
        : subsection(
            "screen.document.not-read",
            layout("note", said("screen.document.not-read-says")),
            sheet(missing, "unread"),
          ),
      noted.length === 0
        ? null
        : subsection(
            "screen.document.text-noted",
            layout("note", said("screen.document.text-noted-says")),
            sheet(noted, "noted"),
          ),
      turning("unread", turnedIn(view.memory, "unread"), next, turner(view, "unread")),
    );
  });
}

// ---- what the file holds beside its text ----

const HOLDS = ["pictures", "table", "name", "link", "envelope", "active"] as const satisfies readonly (
  | BesideKind
  | "pictures"
)[];
type Holds = (typeof HOLDS)[number];
const HOLDS_WORDS: Readonly<Record<Holds, Phrase>> = {
  pictures: "screen.document.holds-pictures",
  table: "screen.document.holds-tables",
  name: "screen.document.holds-names",
  link: "screen.document.holds-links",
  envelope: "screen.document.holds-envelope",
  active: "screen.document.holds-active",
};
/** What of the file is asked for by a kind: its pictures have a read of their own. */
export const isBeside = (holds: Memory["holds"]): holds is BesideKind => holds !== null && holds !== "pictures";

function pictureRow({ picture, at, words }: Reads["pictures"]["items"][number], index: number): RowParts {
  return {
    key: `picture-${index}`,
    mark: withIcon("document"),
    words: placeOf(at ?? picture),
    beneath:
      words.are === "read"
        ? [
            said("screen.document.picture-read"),
            tag("screen.document.machine-read"),
            words.partlyLegible ? said("screen.document.partly-legible") : null,
          ]
        : [said("screen.document.picture-unread"), unreadWhy(words.why)],
    ...(words.are === "read" && {
      says: sentences(
        together(
          said({ key: "screen.document.asked-by", values: { member: words.asked.by } }),
          space,
          written(words.asked.reason),
        ),
      ),
    }),
  };
}

function besideRow(item: Reads["beside"]["items"][number], index: number): RowParts {
  const row = { key: `beside-${index}`, mark: withIcon("document") };
  switch (item.of) {
    case "table":
      return {
        ...row,
        words: placeOf(item.place),
        ...(item.rows !== null &&
          item.columns !== null && {
            beneath: said({
              key: "screen.document.table-size",
              values: { rows: item.rows, columns: item.columns },
            }),
          }),
      };
    case "image":
      return { ...row, words: placeOf(item.place) };
    case "name":
      return { ...row, words: called(item.name), beneath: placeOf(item.place) };
    case "link":
      return {
        ...row,
        words:
          item.to !== null
            ? placeOf(item.to)
            : item.target === null
              ? said("screen.document.link-untold")
              : identifier(item.target),
        beneath: [said(codeWord("text", item.partition)), item.from === null ? null : placeOf(item.from)],
      };
    case "envelope":
      return {
        ...row,
        words: said(codeWord("text", item.item)),
        beneath: [
          item.change === null ? null : said(codeWord("text", item.change)),
          item.at !== null ? placeOf(item.at) : item.place === null ? null : placeOf(item.place),
          item.author === null
            ? null
            : said({ key: "screen.document.file-names-author", values: { author: item.author } }),
          item.date === null ? null : called(item.date),
        ],
        ...(item.text !== null && { says: written(item.text) }),
      };
    case "active":
      return {
        ...row,
        mark: withIcon("hold"),
        words: said("screen.document.may-act"),
        beneath: [identifier(item.kind), item.part === null ? null : identifier(item.part)],
      };
  }
}

/** What the file says of itself, which is its own statement and no fact. */
const saysOfItself = (properties: NonNullable<Reads["beside"]["properties"]>): View => {
  const { title, creator, lastModifiedBy, created, modified } = properties;
  const stated = (
    [
      [title, "screen.document.file-title"],
      [creator, "screen.document.file-creator"],
      [lastModifiedBy, "screen.document.file-changed-by"],
      [created, "screen.document.file-created"],
      [modified, "screen.document.file-changed"],
    ] as const
  ).flatMap(([value, key]): View[] => (value === null ? [] : [together(said(key), space, called(value))]));
  return stated.length === 0 ? together() : layout("small", said("screen.document.file-says"), space, line(...stated));
};

function heldBeside(view: DocumentView): View {
  const { memory, remember, readings } = view;
  const turned = turnedIn(memory, "holds");
  const turn = turner(view, "holds");
  return together(
    layout("note", said("screen.document.beside-says")),
    field({
      name: "holds",
      label: "screen.document.show",
      takes: { one: HOLDS.map((value) => ({ value, words: said(HOLDS_WORDS[value]) })) },
      choices: "menu",
      atOnce: {
        stands: memory.holds ?? "",
        choose: (value) =>
          remember({
            holds: HOLDS.find((one) => one === value) ?? null,
            turned: { ...memory.turned, holds: [] },
          }),
      },
    }),
    memory.holds === null
      ? null
      : memory.holds === "pictures"
        ? state(readings.pictures, ({ items, next, undetermined: untold }) =>
            together(
              items.length === 0
                ? untold
                  ? undetermined(said("screen.document.pictures-untold-because"))
                  : empty()
                : layout("sheet", ...items.map((item, at) => row(pictureRow(item, at)))),
              turning("holds", turned, next, turn),
            ),
          )
        : state(readings.beside, ({ items, next, properties, lookedFor }) =>
            together(
              properties === null ? null : saysOfItself(properties),
              // Not looked for is never none.
              // canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
              !lookedFor
                ? undetermined(said("screen.document.not-looked-for"))
                : items.length === 0
                  ? empty()
                  : layout("sheet", ...items.map((item, at) => row(besideRow(item, at)))),
              turning("holds", turned, next, turn),
            ),
          ),
  );
}

// ---- how it was read ----

/** The steps by which its text was made, and how well that is known to work. */
// canon:7kjcr1 — Reading provenance
function wasRead({ reading }: Text): View | null {
  if (reading === null) return null;
  const { at, chain, noChain, cap, machineRead, words, asked, compared: against } = reading;
  return layout(
    "box",
    layout(
      "stack",
      paragraph(
        sentences(
          together(said("screen.document.read-at"), space, moment(at), called(".")),
          machineRead ? said("screen.document.some-by-machine") : null,
          together(figure(words.read), space, said("screen.document.words-read")),
        ),
      ),
      chain === null
        ? undetermined(said(noChain === null ? "screen.document.chain-untold" : codeWord("text", noChain)))
        : paragraph(
            joined(
              chain.map(({ step, engine }) =>
                together(
                  said(codeWord("text-chain", step)),
                  ...(engine === null || engine === undefined ? [] : [space, identifier(engine)]),
                ),
              ),
              " · ",
            ),
          ),
      cap === null
        ? null
        : paragraph(
            said("screen.document.read-as-well-as"),
            space,
            cap.letter === null
              ? undetermined(said(codeWord("text-chain", cap.undetermined)))
              : strong(called(cap.letter)),
          ),
      against === null
        ? null
        : paragraph(
            said("screen.document.against-the-reading-before"),
            space,
            said(codeWord("reading", against.compared)),
            called("."),
          ),
      asked === null
        ? null
        : paragraph(
            said({ key: "screen.document.asked-by", values: { member: asked.by } }),
            space,
            written(asked.reason),
          ),
    ),
  );
}

function pastReading(
  { reading, at, complete, current, why, asked, producers, compared: against }: Reads["readings"]["items"][number],
  index: number,
): RowParts {
  return {
    key: `reading-${reading}-${index}`,
    mark: withIcon(current ? "accepted" : "clock"),
    words: together(moment(at), ...(current ? [space, tag("screen.document.current-reading")] : [])),
    beneath: [
      said(codeWord("text", complete)),
      against === null ? null : said(codeWord("reading", against.compared)),
      why === null ? null : said(codeWord("reading", why.why)),
      ...[...new Set(producers.map(({ program }) => program))].map((program) => said(codeWord("reading", program))),
    ],
    ...(asked !== null && {
      says: together(
        said({ key: "screen.document.asked-by", values: { member: asked.by } }),
        space,
        written(asked.reason),
      ),
    }),
  };
}

function pageRow({ page, chars, producers, unread, partlyLegible }: Reads["pages"]["items"][number]): RowParts {
  return {
    key: `page-${page}`,
    words: said({ key: "screen.document.page", values: { page: page + 1 } }),
    beneath: [
      together(figure(chars), space, said("screen.document.characters")),
      ...producers.map(({ program, engine }) =>
        together(said(codeWord("reading", program)), ...(engine === null ? [] : [space, identifier(engine)])),
      ),
      partlyLegible ? said("screen.document.partly-legible") : null,
      unread === null ? null : said(codeWord("reading", unread)),
    ],
  };
}

function howItWasRead(view: DocumentView, text: Text): View {
  const { memory, remember, readings } = view;
  const turnings = (name: "readings" | "pages", next: string | null): View | null =>
    turning(name, turnedIn(memory, name), next, turner(view, name));
  return together(
    wasRead(text),
    layout(
      "acts",
      ...(["readings", "pages"] as const).map((how) =>
        press({
          label: how === "readings" ? "screen.document.every-reading" : "screen.document.every-page",
          means: how === "readings" ? "screen.document.every-reading-means" : "screen.document.every-page-means",
          tone: "quiet",
          on: memory.how === how,
          does: () => remember({ how: memory.how === how ? null : how }),
        }),
      ),
    ),
    memory.how === "readings"
      ? state(readings.readings, ({ items, next }) =>
          together(
            items.length === 0 ? empty() : layout("sheet", ...items.map((item, at) => row(pastReading(item, at)))),
            turnings("readings", next),
          ),
        )
      : null,
    memory.how === "pages"
      ? state(readings.pages, ({ items, next }) =>
          together(
            items.length === 0
              ? empty("screen.document.no-pages")
              : layout("sheet", ...items.map((item) => row(pageRow(item)))),
            turnings("pages", next),
          ),
        )
      : null,
  );
}

// ---- the whole ----

/** Reading the document. Of one that has no text to answer from, the head says why, and what is drawn here is the way to
 *  its file, and, unless it is out of use, what a member can do about it: ask for it to be read again, and type it. */
// canon:a91wgz — Document
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:315838 — Type a transcription of a part, and have a second member attest it
export function readIt(view: DocumentView, held: HeldDocument): View {
  const { memory, remember, readings } = view;
  // Of an empty file nothing else is true: nobody failed to read it, and there is nothing to read below.
  if (held.bytes === 0)
    return section("screen.document.read-it", layout("note", said("screen.document.file-empty")), {
      means: "screen.document.read-it-means",
    });
  return section(
    "screen.document.read-it",
    state(readings.text, (text) => {
      const { text: stands } = text.state;
      if (stands !== "read" && stands !== "reading")
        return together(
          layout("note", said("screen.document.nothing-to-read")),
          held.capture === null ? null : pageBar(view, text, null),
          stands === "not_read" || stands === "waiting" ? mending(view, held, text) : null,
          stands === "not_read" ? subsection("screen.document.how-read", howItWasRead(view, text)) : null,
        );
      return together(
        tabs({
          name: "reading",
          label: "screen.document.read-it",
          tabs: [
            { value: "page", words: "screen.document.by-page" },
            { value: "copies", words: "screen.document.beside-another" },
          ],
          stands: memory.view,
          choose: (value) => remember({ view: value === "copies" ? "copies" : "page" }),
          body: memory.view === "copies" ? besideAnother(view, text) : byPage(view, text),
        }),
        notRead(view),
        mending(view, held, text),
        subsection("screen.document.beside-its-text", heldBeside(view)),
        subsection("screen.document.how-read", howItWasRead(view, text)),
      );
    }),
    { means: "screen.document.read-it-means" },
  );
}
