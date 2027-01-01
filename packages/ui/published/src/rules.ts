// The acts a case sets beside rules, and what Civicsmith states of each: its sentences first, then all that they were
// worked out from; or that it states none, and nothing of why beyond the kind of reason that the signed text gives. Each fixed sentence here
// is that of the signed text, letter for letter (the words `screen.published.*` that name it).

import { codeWord } from "@civicsmith/edge-words";
import { compare } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type {
  DocumentLaid,
  Laid,
  ListPart,
  QuestionRead,
  ReadThrough,
  RecordLooked,
  WordsRead,
} from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  AgainstOfficePlace,
  CaseDetermination,
  CaseOutcome,
  CaseRule,
  DeterminedOn,
  JudgedRef,
  LeftOutOfCase,
  OpenTells,
  OpenWords,
} from "@civicsmith/slice-case-document";
import { type OutcomeTold, type QuestionAsked, thingCalled, thingsUnnamed } from "@civicsmith/slice-case-facts";
import { cameOf, notCountedAs } from "@civicsmith/slice-case-words";
import type { ListCorrected } from "@civicsmith/slice-public-read";
import {
  article,
  called,
  day,
  identifier,
  layout,
  link,
  list,
  lit,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  strong,
  subsection,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { fileAt } from "./addresses.ts";
import {
  type Cited,
  documentCalled,
  fileOf,
  findingCalled,
  materialOf,
  materialTitle,
  shown,
  theirWork,
} from "./cites.ts";
import type { Facts } from "./facts.ts";
import { thingCalled as paperCalled } from "./left-out.ts";
import { credited, dayWithin, joined, layer, line, named, sentences, when, worldTime } from "./parts.ts";

/** What a reader can be brought to: a rule, or an outcome by its place among those the case states. */
export type Target = JudgedRef | { readonly outcome: number };
/** What a reader was brought to, and how often they were brought to one, by which a second press on the same way
 *  brings them there again. */
export type Shown = Target & { readonly times: number };
/** What the acts are drawn from: what the case states, or as much of it as a draft has; the lists corrected since; the
 *  documents destroyed alone, by their fingerprints; whether it is published, so that its files can be opened; and the
 *  rule or outcome a reader was brought to. `toRule` is what brings them to one; `named`, in print, where nothing can be pressed; or
 *  `null` where the page shows no act. */
export type Stated = {
  readonly facts: Cited & {
    readonly determinations?: Facts["determinations"] | null;
    readonly leftOut?: LeftOutOfCase | null;
    readonly outcomes?: Facts["outcomes"] | null;
  };
  readonly corrected: readonly ListCorrected[];
  readonly gone: ReadonlySet<string>;
  readonly published: boolean;
  readonly printing: boolean;
  readonly shown: Shown | null;
  readonly toRule: ((at: Target) => void) | "named" | null;
};
type Read = WordsRead<Sha256Hex>;
/** What words of a document are drawn by. */
type Reading = Pick<Stated, "facts" | "gone" | "published">;
type Document = DocumentLaid<Sha256Hex>;
type Filling = NonNullable<Exclude<Phrase, string>["values"]>;
type Fill = Filling[string];

/** A fixed sentence that ends in somebody's words, which are drawn as theirs. */
const ending = (key: Exclude<Phrase, object>, values: Filling, name: string, words: View): View =>
  together(said({ key, values: { ...values, [name]: "" } }), words);
const quoting = (key: Exclude<Phrase, object>, values: Filling, name: string, words: string): View =>
  ending(key, values, name, written(words));

/** Days one after another, each written out. */
const daysShown = (all: readonly string[]): View => joined(all.map(day), "; ");

/** What a document is called within a sentence. */
function titled({ facts }: Reading, sha256: string): Fill {
  const held = materialOf(facts, sha256);
  return held === null ? { key: "screen.published.a-document" } : materialTitle(held);
}
/** The way to a document's file, as the case carries it, where it can be opened. */
function toFile({ facts, gone, published }: Reading, sha256: string): ViewPart {
  const held = materialOf(facts, sha256);
  const at = held === null || !published || gone.has(sha256) ? null : fileOf(held);
  return at === null ? null : link(at, said("screen.published.open-file"));
}
/** That a document's source isn't named, where it isn't. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
const unnamed = ({ facts }: Reading, sha256: string): ViewPart => {
  const source = materialOf(facts, sha256)?.source ?? null;
  return source === null || "named" in source ? null : said("screen.published.rule-source_unnamed");
};

/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** A place in a document, from the fields its address is made of, each counted as the signed text counts it. `isShort`: as
 *  a sentence names it, by its page alone, without the numbers that only a program finds it by. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export function placeIn(extent: Extent, isShort = false): Fill {
  const page = (index: number): Fill => ({
    key: isShort ? "screen.published.place-page_alone" : "screen.published.place-page",
    values: { number: index + 1 },
  });
  const area = (rect: readonly [number, number, number, number] | undefined): readonly Fill[] =>
    rect === undefined || isShort
      ? []
      : [{ key: "screen.published.place-area", values: { x0: rect[0], y0: rect[1], x1: rect[2], y1: rect[3] } }];
  const run = (number: number | undefined): readonly Fill[] =>
    number === undefined || isShort ? [] : [{ key: "screen.published.place-run", values: { number } }];
  const parts = (): readonly Fill[] => {
    switch (extent.kind) {
      case "document":
        return [{ key: "screen.published.place-document" }];
      case "pdf-page":
        return [page(extent.page), ...area(extent.rect), ...run(extent.run)];
      case "sheet-cell":
        return [
          extent.sheet === NO_SHEET
            ? { key: "screen.published.place-cell_alone", values: { cell: extent.cell } }
            : { key: "screen.published.place-cell", values: { cell: extent.cell, sheet: extent.sheet } },
        ];
      case "sheet-range":
        return [
          extent.sheet === NO_SHEET
            ? { key: "screen.published.place-cells_alone", values: { range: extent.range } }
            : { key: "screen.published.place-range", values: { range: extent.range, sheet: extent.sheet } },
          ...run(extent.run),
        ];
      case "slide-shape":
        return [
          { key: "screen.published.place-slide", values: { number: extent.slide } },
          ...(extent.shape === undefined
            ? []
            : [{ key: "screen.published.place-shape", values: { number: extent.shape } } as const]),
          ...run(extent.run),
        ];
      case "doc-para":
        return [{ key: "screen.published.place-paragraph", values: { number: extent.para + 1 } }, ...run(extent.run)];
      case "doc-table":
        return [
          { key: "screen.published.place-table", values: { number: extent.table + 1 } },
          ...(extent.cell === undefined
            ? []
            : [{ key: "screen.published.place-table_cell", values: { cell: extent.cell } } as const]),
        ];
      case "image":
        return [
          ...(extent.part === undefined
            ? [page(extent.page), ...area(extent.rect), { key: "screen.published.place-painted" } as const]
            : [{ key: "screen.published.place-image", values: { part: extent.part } } as const]),
          ...(extent.citedAs === "text" ? [{ key: "screen.published.place-image_text" } as const] : []),
        ];
      case "doc-part":
        return [{ key: "screen.published.place-element", values: { element: extent.element, part: extent.part } }];
      case "envelope":
        return [
          { key: `screen.published.place-${extent.item}` },
          ...(extent.name === null
            ? []
            : [{ key: "screen.published.place-named", values: { name: extent.name } } as const]),
          { key: "screen.published.place-ordinal", values: { number: extent.n + 1, part: extent.part } },
          ...(extent.at === null ? [] : [placeIn(extent.at, isShort)]),
        ];
    }
  };
  return parts().reduceRight((more, place) => ({ key: "screen.published.place-and", values: { place, more } }));
}

const labelOf = (extent: Extent): string =>
  "sheet" in extent && extent.sheet === NO_SHEET
    ? extent.kind === "sheet-range"
      ? extent.range
      : extent.cell
    : extent.ref;

/** Words of a document, with where they stand and the way to it; and that a machine read them, where nobody checked; then
 *  what is `more` to be said of them; and beneath, the exact place, for whoever looks there, where that says more. */
function readAt(
  stated: Reading,
  { passage: { document, extent }, words, text }: Read,
  ...more: readonly ViewPart[]
): View {
  const [place, exact] = [placeIn(extent, true), placeIn(extent)];
  const says = sentences(
    quoting(
      text === "machine" ? "screen.published.rule-read_by_machine" : "screen.published.rule-read_at",
      { document: titled(stated, document), place, label: labelOf(extent) },
      "quoted",
      words,
    ),
    toFile(stated, document),
    ...more,
  );
  return JSON.stringify(place) === JSON.stringify(exact)
    ? says
    : together(says, layout("small", said({ key: "screen.published.rule-exact_place", values: { place: exact } })));
}
/** Words that stand by themselves, and not beneath a document laid, with whether its source is named. */
export const readAlone = (stated: Reading, read: Read): View =>
  readAt(stated, read, unnamed(stated, read.passage.document));
const readUnder = (stated: Stated, title: Phrase, all: readonly Read[]): readonly View[] =>
  all.length === 0 ? [] : [together(said(title), list(all.map((one) => readAt(stated, one))))];

/** One question's telling: what the list calls each kind of document, and the days that documents give themselves. */
type Asked = { readonly calls: ReadonlyMap<string, string>; readonly dated: OutcomeTold["by"]["dated"] };
const calledIn = (stated: Stated, { calls }: Asked, { as, document }: Document): Filling => ({
  calls: calls.get(as) ?? as,
  document: titled(stated, document),
});
const readThrough = (through: ReadThrough | null): readonly View[] =>
  through === null || through === "whole" ? [] : [said(`screen.published.rule-through-${through}`)];

/** What is told of a document beside its words: that its source is not named, that its copy was had from the body itself,
 *  or by whom the team says it was given, the words that show its kind, and its day. */
function aboutDocument(stated: Stated, { dated }: Asked, of: Document): readonly ViewPart[] {
  const own = dated.filter((one) => one.document === of.document).map((one) => one.read);
  const day =
    of.dated === null
      ? [said("screen.published.rule-undated")]
      : own.length === 0
        ? [said({ key: "screen.published.rule-copy_taken", values: { day: dayWithin(of.dated) } })]
        : readUnder(stated, { key: "screen.published.rule-dated", values: { day: dayWithin(of.dated) } }, own);
  return [
    unnamed(stated, of.document),
    of.had === "from_body" ? said("screen.published.rule-had_from_body") : null,
    typeof of.had === "string"
      ? null
      : quoting("screen.published.rule-had_handed", { day: dayWithin(of.had.handed.on) }, "from", of.had.handed.from),
    ...readUnder(stated, "screen.published.rule-laid_marks", of.marks),
    ...day,
  ].filter((one) => one !== null);
}
/** Why what was laid isn't counted, or that it counts after something else. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export const countedAs = (read: Pick<QuestionRead, "gave" | "outranked"> | undefined, id: string): readonly View[] => {
  const none = read?.gave.find(({ by }) => by === id);
  return [
    ...(none === undefined ? [] : [said(`screen.published.rule-not_counted-${notCountedAs[none.why]}`)]),
    ...(read?.outranked.includes(id) ? [said("screen.published.rule-outranked")] : []),
  ];
};

function laidShown(stated: Stated, asked: Asked, read: QuestionRead | undefined, one: Laid<Sha256Hex>): View {
  const { votes, day, sums } = one;
  const counts =
    votes === null ? [] : [votes.inFavor, votes.against, ...(votes.present === null ? [] : [votes.present])];
  return list([
    readAt(stated, one.shows),
    ...readUnder(stated, "screen.published.rule-laid_day", day === null ? [] : [day]),
    ...readUnder(stated, "screen.published.rule-laid_votes", counts),
    ...readUnder(stated, "screen.published.rule-laid_elsewhere", one.elsewhere),
    ...aboutDocument(stated, asked, one.of),
    ...readThrough(one.through ?? sums?.through ?? null),
    ...countedAs(read, one.laid),
  ]);
}

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function lookShown(
  stated: Stated,
  asked: Asked,
  read: QuestionRead | undefined,
  { looked, listed, held, terms }: RecordLooked<Sha256Hex>,
): View {
  const days = new Set<string>(held.map((one) => one.day));
  const missing = [...new Set<string>(listed.flatMap((one) => one.days.map(({ day }) => day)))].filter(
    (day) => !days.has(day),
  );
  return list([
    ...countedAs(read, looked),
    ...terms.map(({ read: term }) =>
      together(quoting("screen.published.rule-looked_for", {}, "term", term.words), list([readAlone(stated, term)])),
    ),
    ...listed.map((one) =>
      together(
        said({
          key: "screen.published.rule-looked_listed",
          values: { ...calledIn(stated, asked, one.of), from: dayWithin(one.begins), to: dayWithin(one.reaches) },
        }),
        list([
          ...readUnder(stated, "screen.published.rule-looked_year", one.year === null ? [] : [one.year]),
          ...one.days.map(({ read: day }) => readAt(stated, day)),
          ...aboutDocument(stated, asked, one.of),
          ...readThrough(one.through),
        ]),
      ),
    ),
    ...held.map(({ day, of, through, named: names }) =>
      together(
        said({
          key: "screen.published.rule-looked_day",
          values: { day: dayWithin(day), ...calledIn(stated, asked, of) },
        }),
        list(
          [
            toFile(stated, of.document),
            ...readUnder(stated, "screen.published.rule-looked_named", names),
            ...aboutDocument(stated, asked, of),
            ...readThrough(through),
          ].filter((one) => one !== null),
        ),
      ),
    ),
    ...(missing.length === 0
      ? []
      : [ending("screen.published.rule-looked_not_held", {}, "days", daysShown(missing.sort()))]),
  ]);
}

const answersTo = ({ answers }: OutcomeTold, question: string) =>
  answers.find((one) => one.question === question) ?? { laid: [], looks: [], keeper: [] };

/** One question of the list: what it asks and the law's words, how it reads, and everything laid before it. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
function questionShown(stated: Stated, told: OutcomeTold, question: QuestionAsked, key: string): View {
  const asked: Asked = { calls: new Map(question.kinds.map((one) => [one.document, one.calls])), dated: told.by.dated };
  const read = told.worked.reads.find((one) => one.question === question.question);
  const { laid, looks, keeper } = answersTo(told, question.question);
  const isOpen = question.ways.length > 0 || question.kinds.length === 0;
  const each = (title: "screen.published.rule-laid" | "screen.published.rule-keeper", one: Laid<Sha256Hex>): View =>
    together(
      strong(said({ key: title, values: calledIn(stated, asked, one.of) })),
      laidShown(stated, asked, read, one),
    );
  return layer(
    stated.printing,
    `${key}-${question.question}`,
    { key: "screen.published.rule-question", values: { asks: question.asks } },
    paragraph(strong(said(`screen.published.rule-reads-${read?.reads ?? "not_known"}`))),
    ...question.quotes.map((quoted) => paragraph(quoting("screen.published.rule-quote", {}, "quoted", quoted))),
    ...question.ways.map((way) => paragraph(said({ key: "screen.published.rule-open_way", values: { way } }))),
    ...laid.map((one) => each("screen.published.rule-laid", one)),
    ...looks.map((one) =>
      together(
        strong(
          said({
            key: "screen.published.rule-looked",
            values: { record: question.record ?? { key: codeWord("case-facts", "not_stated") } },
          }),
        ),
        lookShown(stated, asked, read, one),
      ),
    ),
    ...keeper.map((one) => each("screen.published.rule-keeper", one)),
    laid.length + looks.length + keeper.length === 0 && !isOpen
      ? paragraph(said("screen.published.rule-nothing_laid"))
      : null,
  );
}

/** Every sum of money in a document whose amount counts, with what the team says the others are; and what a member left
 *  out of a question, in their words. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function sumsAndLeftOut(stated: Stated, told: OutcomeTold, key: string): ViewPart {
  const sums = told.answers.flatMap(({ laid, keeper }) =>
    [...laid, ...keeper].flatMap(({ of, sums: its }) =>
      its === null || its.each.length === 0
        ? []
        : [
            together(
              strong(said({ key: "screen.published.rule-about", values: { document: titled(stated, of.document) } })),
              called(" "),
              said("screen.published.rule-laid_sums"),
              list(
                its.each.map(({ read, said: says }) =>
                  readAt(
                    stated,
                    read,
                    says === null ? null : quoting("screen.published.rule-sum_said", {}, "says", says),
                  ),
                ),
              ),
            ),
          ],
    ),
  );
  const left = told.leftOut.map(({ question, document, why, says }) =>
    sentences(
      quoting(`screen.published.rule-left_out-${why}`, { document: titled(stated, document) }, "says", says),
      unnamed(stated, document),
      toFile(stated, document),
      said({
        key: "screen.published.rule-question",
        values: { asks: told.questions.find((one) => one.question === question)?.asks ?? question },
      }),
    ),
  );
  if (sums.length + left.length === 0) return null;
  return layer(
    stated.printing,
    `${key}-sums`,
    "screen.published.rule-sums",
    ...sums,
    left.length === 0 ? null : list(left),
  );
}

/** By what it was worked out, so that anybody can work it out again, and what is the team's word alone. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
function workedOutBy(stated: Stated, { list: by, by: given }: OutcomeTold, key: string): View {
  const { act, actShownBy, corrected, place } = given;
  const day: Phrase =
    act === null
      ? "screen.published.rule-act_undated"
      : act.first === act.last
        ? { key: "screen.published.rule-act_day", values: { first: dayWithin(act.first) } }
        : { key: "screen.published.rule-act_days", values: { first: dayWithin(act.first), last: dayWithin(act.last) } };
  const brief = (digest: string): string => `${digest.slice(0, 4)}…${digest.slice(-4)}`;
  const file = (digest: string, words: Phrase): View =>
    line(stated.published ? link(fileAt(digest), said(words)) : null, identifier(digest));
  return layer(
    stated.printing,
    `${key}-again`,
    "screen.published.rule-again",
    paragraph(said(day)),
    actShownBy.length === 0 ? null : list(actShownBy.map((one) => readAlone(stated, one))),
    corrected.length === 0
      ? null
      : paragraph(ending("screen.published.rule-corrected_days", {}, "days", daysShown(corrected))),
    paragraph(
      said({
        key: "screen.published.rule-by_list",
        values: { ...by, sha256: brief(by.sha256), place: place.profile, place_sha256: brief(place.sha256) },
      }),
    ),
    // Whole, each by itself, where a narrow page can break them.
    list([file(by.sha256, "screen.published.rule-list-file"), file(place.sha256, "screen.published.rule-place-file")]),
    paragraph(said("screen.published.rule-teams_word"), called(" "), said("screen.published.rule-teams_word-handed")),
  );
}

/** That a release corrected a list since the edition was signed, which the page tells and the case doesn't. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
const correctedNote = ({ by, why }: ListCorrected): View =>
  layout(
    "note",
    said({ key: "screen.published.list-corrected", values: { version: by, why: why.join(" ") } }),
    called(" "),
    said("screen.published.list-corrected-page"),
  );

/** The part of a rule that its outcome speaks of, and what wasn't looked at; for where Civicsmith's own sentences, which
 *  say it too, don't stand. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partSaid = (part: ListPart | null): View =>
  part === null
    ? said("screen.published.rule-whole")
    : said({
        key: "screen.published.rule-part",
        values: { speaks_of: part.speaksOf, not_looked_at: part.notLookedAt.join("; ") },
      });

/** What Civicsmith states of a rule; or that it states nothing, by the fixed word of its reason and no more. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
const saysOf = (says: string): View => ending("screen.published.rule-states", {}, "says", called(says));
const noneOf = (rule: Extract<CaseRule, { readonly none: unknown }>): View =>
  rule.none === "overridden"
    ? // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
      said({ key: "screen.published.rule-none-overridden", values: { by: rule.overriddenBy.join("; ") } })
    : said(`screen.published.rule-none-${rule.none}`);

/** In which order they are told, as in the signed text: what the office did stands beside how it reads the words. */
const OPEN_TELLS: Readonly<Record<OpenTells, number>> = {
  ...{ can_be_read: 0, written_by: 1, did: 2, office_reads: 3, gained: 4, bore: 5 },
};
/** What the team says of words that the rule leaves open, set apart from what Civicsmith states: each statement with what
 *  shows it, and that the case doesn't tell how the office reads them, where it doesn't. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export function openShown(facts: Cited, { words, says, unsettledOn }: OpenWords): View {
  return layout(
    "box",
    paragraph(ending("screen.published.rule-open", {}, "words", written(words.map((one) => `“${one}”`).join("; ")))),
    layout("small", said("screen.published.rule-open-whose")),
    list([
      ...[...says]
        .sort((a, b) => OPEN_TELLS[a.is] - OPEN_TELLS[b.is])
        .map((one) => ending(`screen.published.rule-open-${one.is}`, {}, "says", shown(facts, one))),
      ...(says.some(({ is }) => is === "office_reads") ? [] : [said("screen.published.rule-open-no_reading")]),
      ...(unsettledOn === null
        ? []
        : [said({ key: "screen.published.rule-open-unsettled", values: { day: dayWithin(unsettledOn) } })]),
    ]),
  );
}

/** One rule of an act. Whatever it reads, it is drawn alike. */
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
function ruleShown(stated: Stated, rule: CaseRule, at: JudgedRef): View {
  const { facts, corrected } = stated;
  const { title, citedAs, portion, words, heldIn, inForce, binding, rows, before, open } = rule;
  const key = `rule-${at.determination}-${at.norm}`;
  const { shown: lastShown } = stated;
  const isShown =
    lastShown !== null &&
    "norm" in lastShown &&
    lastShown.determination === at.determination &&
    lastShown.norm === at.norm;
  const head = row({
    key,
    words: strong(called(title)),
    beneath: [
      called(citedAs),
      portion === null ? null : said({ key: "screen.published.against-portion", values: { portion } }),
    ],
  });
  // The statement is lit, and not the title above it, so that both are brought into view; under a new key each time, or
  // it would be brought there once alone.
  const says = row({
    key: isShown ? `${key}-says-${lastShown.times}` : `${key}-says`,
    words: "none" in rule ? noneOf(rule) : saysOf(rule.says),
  });
  const told = "none" in rule ? null : rule;
  const held = [...new Set<string>(heldIn.map((one) => one.document))];
  // Under a heading, by which a reader who hears the page goes from rule to rule.
  return subsection(
    { key: "screen.published.rule", values: { n: at.norm + 1 } },
    layout("sheet", head, isShown ? lit(says, { brings: "keyboard" }) : says),
    // canon:kjhgd2 — Every edition after the first states what changed in it, and why
    before === undefined
      ? null
      : paragraph(said({ key: `screen.published.rule-before-${before.reads}`, values: { edition: before.edition } })),
    paragraph(
      words === null
        ? said("screen.published.rule-words_not_given")
        : quoting("screen.published.rule-words", {}, "words", words),
    ),
    held.length === 0
      ? null
      : paragraph(
          ending(
            "screen.published.rule-held_in",
            {},
            "documents",
            joined(
              held.map((one) => sentences(documentCalled(facts, one), toFile(stated, one))),
              "; ",
            ),
          ),
        ),
    // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
    paragraph(said({ key: `screen.published.rule-force-${inForce.answer}`, values: { because: inForce.because } })),
    paragraph(
      said({
        key: `screen.published.rule-binding-${binding.answer}`,
        values: { body: binding.body, because: binding.because },
      }),
    ),
    rows.length === 0
      ? null
      : list(
          rows.map(({ requires, did }) =>
            together(
              quoting("screen.published.rule-requires", {}, "requires", requires),
              paragraph(
                did === null
                  ? said("screen.published.rule-done_not_shown")
                  : ending("screen.published.rule-done", {}, "says", shown(facts, did)),
              ),
            ),
          ),
        ),
    open === undefined ? null : openShown(facts, open),
    told === null
      ? null
      : together(
          ...told.questions.map((question) => questionShown(stated, told, question, key)),
          sumsAndLeftOut(stated, told, key),
          workedOutBy(stated, told, key),
          ...corrected.filter((one) => isOf(one, told)).map(correctedNote),
        ),
  );
}
const isOf = ({ list: named_, version }: ListCorrected, { list: by }: OutcomeTold): boolean =>
  by.list === named_ && by.version === version;

/** What an act rests on: a finding of this case, or one published elsewhere, another team's with that team and its
 *  stake. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function restsOn(facts: Cited, on: DeterminedOn): View {
  if (on.from === "this_case") return findingCalled(facts, on.finding);
  const claim = ending("screen.published.rule-its_claim", {}, "claim", written(on.claim));
  if (on.from === "published")
    return line(
      called(on.case),
      said({ key: "screen.published.edition", values: { edition: on.edition } }),
      claim,
      identifier(on.published.address),
    );
  const { stake, publishedOn, accepted } = on;
  return theirWork(
    accepted,
    paragraph(claim),
    publishedOn === null
      ? null
      : layout("small", said("screen.published.published-on"), called(" "), when(publishedOn)),
    layout(
      "small",
      typeof stake === "string"
        ? said(`screen.published.rule-their_stake_${stake}`)
        : quoting("screen.published.rule-their_stake", {}, "says", stake.says),
    ),
  );
}

const notFollowed = (rule: CaseRule): boolean => !("none" in rule) && rule.worked.states.is === "not_followed";

/** Whether the dates that the case gives show the act that cured to be the later one, as `cureStands` of
 *  `slice/case-document` has it. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function isCuredAfter(
  { determinations }: { readonly determinations?: Facts["determinations"] | null },
  { breach, curedBy }: Extract<CaseOutcome, { readonly is: "cure" }>,
): boolean {
  const [first, later] = [breach, curedBy].map(({ determination }) => determinations?.[determination]?.act.when);
  return first != null && later != null && compare(later, first) === "after";
}

/** What the case states that came of an act, or of a rule of it that was not followed, as the signed text says it there:
 *  each outcome that is of it, an undoing with the words of the office's document and the way to it, and the way to where
 *  the outcome stands. `null` where a draft has no outcomes drawn, so that nothing is said to be missing. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function cameShown(
  stated: Stated,
  at: { readonly determination: number; readonly norm: number | null },
): readonly View[] | null {
  const { facts, toRule } = stated;
  if (facts.outcomes == null) return null;
  return cameOf(facts.outcomes, at, facts.determinations ?? []).map(({ place, outcome, isAlike }) => {
    const { determination, norm } = outcome.breach;
    const values = {
      on: dayWithin(outcome.on),
      cited_as: ruleAt(facts, outcome.breach)?.by.citedAs ?? said(codeWord("case-facts", "not_stated")),
      outcome: { key: "screen.published.outcome", values: { item: place + 1 } } as const,
    };
    const isUnordered = outcome.is === "cure" && !isCuredAfter(facts, outcome);
    const is = isAlike ? "alike" : isUnordered ? "cure_order_not_shown" : outcome.is;
    return together(
      said({ key: `screen.published.rule-came_of-${is}`, values: values as Filling }),
      outcome.is === "undone" && !isAlike ? layout("small", readAlone(stated, outcome.shows)) : null,
      toRule === null || toRule === "named"
        ? null
        : layout(
            "acts",
            press({
              key: `outcome-${at.determination}-${at.norm ?? "act"}-${determination}-${norm}-${place}`,
              label: "screen.published.outcome-see",
              means: "screen.published.outcome-see-means",
              tone: "quiet",
              does: () => toRule({ outcome: place }),
            }),
          ),
    );
  });
}

/** Why it happened and what came of it, each in a member's words, or that it isn't established or stated, with each
 *  outcome of the case that is of it. Neither is told of an act that followed every rule it stands beside. */
// canon:nh6ewp — The published form of an obligation-against-act finding
function causeAndEffect(
  stated: Stated,
  { rules = [], cause, effect = null }: CaseDetermination,
  determination: number,
): readonly ViewPart[] {
  const { facts } = stated;
  const came = cameShown(stated, { determination, norm: null });
  const isShort = rules.some(notFollowed);
  return [
    cause !== "not_established"
      ? paragraph(ending("screen.published.rule-cause", {}, "says", shown(facts, cause)))
      : isShort
        ? paragraph(said("screen.published.rule-cause_not_established"))
        : null,
    effect !== null
      ? paragraph(ending("screen.published.rule-effect", {}, "says", shown(facts, effect)))
      : isShort && came?.length === 0
        ? paragraph(said("screen.published.rule-effect_not_stated"))
        : null,
    ...(came ?? []),
  ];
}

/** What Civicsmith states of an act that the case's owners left out though it points the other way, by each rule. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
const leftOutOfAct = ({ leftOut }: Stated["facts"], act: number): readonly View[] =>
  (leftOut?.rules ?? [])
    .filter(({ at }) => at === act)
    .map(({ title, citedAs, portion, part }) =>
      together(
        paragraph(said({ key: "screen.published.rule-left_out_against", values: { cited_as: citedAs } })),
        layout(
          "small",
          line(
            called(title),
            portion === null ? null : said({ key: "screen.published.against-portion", values: { portion } }),
          ),
        ),
        layout("small", partSaid(part)),
      ),
    );
/** The same among what the case leaves out (`left-out.ts`), each beneath its act. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function rulesLeftOutOf(facts: Stated["facts"]): ViewPart {
  const { leftOut, determinations } = facts;
  if (leftOut == null) return null;
  const acts = [...new Set(leftOut.rules.map(({ at }) => at))];
  return together(
    ...acts.map((at) => {
      const act = determinations?.[at]?.act;
      return together(
        paragraph(
          strong(
            line(
              said({ key: "screen.published.act", values: { n: at + 1 } }),
              act === undefined ? null : called(act.what),
            ),
          ),
        ),
        ...leftOutOfAct(facts, at),
      );
    }),
  );
}

/** Whether a determination is of the earlier form, in which a member found an outcome (`restOf`). */
export const isEarlier = ({ norms, rules }: CaseDetermination): boolean => rules === undefined && norms.length > 0;

/** The office of an act by its name and its published numbers, by which it is no other of that name. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const officeOf = ({ office, named }: CaseDetermination["act"]): string =>
  thingCalled({ name: office, numbers: named.office.numbers });

// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
function actShown(stated: Stated, one: CaseDetermination, determination: number): View {
  const { facts } = stated;
  const { act, rests, rules, by, at } = one;
  const more = thingsUnnamed(act.named);
  return article({
    key: `act-${determination}`,
    over: { key: "screen.published.act", values: { n: determination + 1 } },
    finds: called(act.what),
    body: together(
      paragraph(
        line(strong(called(officeOf(act))), act.when === null ? said("screen.published.no-date") : worldTime(act.when)),
      ),
      more.length === 0
        ? null
        : paragraph(said({ key: "screen.published.act-more", values: { names: more.join("; ") } })),
      // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
      ...(act.numbersFrom ?? []).map(({ value: number, paper }) =>
        paper === null
          ? paragraph(said({ key: "screen.published.act-number_unnamed", values: { number } }))
          : paragraph(
              said({ key: "screen.published.act-number_from", values: { number } }),
              called(" "),
              paperCalled(paper),
            ),
      ),
      act.actedBy.length === 0
        ? null
        : paragraph(said({ key: "screen.published.rule-acted_by", values: { names: act.actedBy.join("; ") } })),
      rests.length === 0
        ? null
        : together(paragraph(strong(said("screen.published.rests-on"))), list(rests.map((on) => restsOn(facts, on)))),
      rules === undefined
        ? layout("note", said("screen.published.rule-not-drawn"))
        : together(...rules.map((rule, norm) => ruleShown(stated, rule, { determination, norm }))),
      ...causeAndEffect(stated, one, determination),
      ...leftOutOfAct(facts, determination),
      layout("small", sentences(credited(by), said("screen.published.rule-set_by"), when(at))),
    ),
  });
}

/** The acts of a case and what each rule beside them comes to, or nothing where it has none. Of a draft whose evidence
 *  doesn't hold them yet the page says that they aren't drawn. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export function actsOf(stated: Stated): ViewPart {
  const { determinations = null } = stated.facts;
  if (determinations === null)
    return section("screen.published.acts", layout("note", said("screen.published.rule-not-drawn")));
  const acts = determinations.flatMap((one, at) => (isEarlier(one) ? [] : [actShown(stated, one, at)]));
  return acts.length === 0
    ? null
    : together(section("screen.published.acts", layout("note", said("screen.published.rule-of_rules"))), ...acts);
}

// ---- the same, from elsewhere on the page ----

const ruleAt = ({ determinations }: Stated["facts"], { determination, norm }: JudgedRef) => {
  const one = determinations?.[determination];
  const by = (one?.rules ?? one?.norms)?.[norm];
  return one === undefined || by === undefined ? null : { one, by };
};
/** A rule where another part of the page speaks of it: by the act's number and its own, and its title. */
export const ruleCalled = (facts: Stated["facts"], at: JudgedRef): View => {
  const values = { act: at.determination + 1, rule: at.norm + 1 };
  const title = ruleAt(facts, at)?.by.title ?? null;
  return line(said({ key: "screen.published.rule-at", values }), title === null ? null : called(title));
};

/** What is stated against an office in the finding of a key: what the office had to do, or is only compared with; what
 *  was done; Civicsmith's sentences, whole; the cause and the effect; and the way to the rule, where it stands on the
 *  page. Every word of it is that of the rule and its act. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
export const againstIn = (stated: Stated, places: readonly AgainstOfficePlace[], finding: string): readonly View[] =>
  places.flatMap(({ finding: of, at, as }, i) => {
    const { facts, toRule } = stated;
    const one = facts.determinations?.[at.determination];
    const rule = one?.rules?.[at.norm];
    if (of !== finding || one === undefined || rule === undefined || "none" in rule) return [];
    const { act, cause, effect = null } = one;
    const { citedAs, portion, words, says } = rule;
    const came = cameShown(stated, at);
    return [
      layout(
        "stack",
        paragraph(
          ending(
            `screen.published.against-${as}`,
            { office: officeOf(act), cited_as: citedAs },
            "words",
            words === null ? said(codeWord("case-facts", "not_stated")) : written(words),
          ),
        ),
        list(
          [
            portion === null ? null : said({ key: "screen.published.against-portion", values: { portion } }),
            ending("screen.published.against-condition", {}, "what", called(act.what)),
            saysOf(says),
            cause === "not_established"
              ? said("screen.published.against-cause_not_established")
              : ending("screen.published.against-cause", {}, "says", shown(facts, cause)),
            effect === null
              ? came?.length === 0
                ? ending("screen.published.against-effect", {}, "says", said(codeWord("case-facts", "not_stated")))
                : null
              : ending("screen.published.against-effect", {}, "says", shown(facts, effect)),
            ...(came ?? []),
          ].filter((part) => part !== null),
        ),
        toRule === null ? null : layout("small", ruleCalled(facts, at)),
        toRule === null || toRule === "named"
          ? null
          : layout(
              "acts",
              press({
                key: `see-${finding}-${i}`,
                label: "screen.published.rule-see",
                means: "screen.published.rule-see-means",
                tone: "quiet",
                does: () => toRule(at),
              }),
            ),
      ),
    ];
  });

/** Every document by whose fingerprint what a rule states was worked out, those that hold the rule's words among them;
 *  none for one of which nothing is stated. */
function documentsOf(rule: CaseRule): ReadonlySet<string> {
  const found = new Set<string>();
  const gather = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    for (const [name, one] of Object.entries(value))
      if (name === "document" && typeof one === "string") found.add(one);
      else gather(one);
  };
  if (!("none" in rule)) gather([rule.answers, rule.by, rule.heldIn]);
  return found;
}
/** Takes what a case states, and returns what names, for a document, each rule of which what Civicsmith states rests on
 *  it, and nothing for one that none does. */
export function restingOn(facts: Stated["facts"]): (sha256: string) => ViewPart {
  const rules = (facts.determinations ?? []).flatMap(({ rules: all = [] }, determination) =>
    all.map((rule, norm) => ({ at: { determination, norm }, on: documentsOf(rule) })),
  );
  return (sha256) => {
    const its = rules.filter(({ on }) => on.has(sha256));
    return its.length === 0
      ? null
      : joined(
          its.map(({ at }) => ruleCalled(facts, at)),
          "; ",
        );
  };
}

/** Each list of questions corrected since the edition was signed, with the rules worked out by it, told beside the
 *  edition and not as a part of it. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
export const correctionsOf = (facts: Facts, corrected: readonly ListCorrected[]): readonly View[] =>
  corrected.map((one) => {
    const its = facts.determinations.flatMap(({ rules = [] }, determination) =>
      rules.flatMap((rule, norm) =>
        "none" in rule || !isOf(one, rule) ? [] : [ruleCalled(facts, { determination, norm })],
      ),
    );
    return together(correctedNote(one), paragraph(named("screen.published.list-corrected-of", joined(its, "; "))));
  });
