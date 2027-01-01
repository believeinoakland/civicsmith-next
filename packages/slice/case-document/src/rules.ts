// What a case says of one rule set beside an act: Civicsmith's own sentences first, then all that they were worked out
// from, so that a reader follows it with no list at hand; or that none is stated, and nothing of why beyond its kind.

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
import type { OutcomeTold, QuestionAsked, RuleReadBy } from "@civicsmith/slice-case-facts";
import { cameOf, notCountedAs, type Say } from "@civicsmith/slice-case-words";
import type {
  AgainstOfficeStated,
  CaseDocument,
  CaseRule,
  OpenTells,
  OpenWords,
  RulesLeftOut,
  ShownBy,
} from "../contract.ts";
import { type Block, type Item, item, list, listed, paragraph } from "./blocks.ts";
import { cureStands } from "./determinations.ts";

/** What these pieces ask of the case they stand in. `say` puts everything into one line (`sayInOneLine`). */
export type RuleTeller = {
  readonly say: Say;
  readonly titled: (sha256: Sha256Hex) => string;
  readonly document: (sha256: Sha256Hex) => string;
  readonly unnamed: (sha256: Sha256Hex) => boolean;
  /** A place as a sentence names it, and whole where that says more. */
  readonly place: (extent: Extent) => { readonly at: string; readonly exact: string | null };
  readonly shown: (by: readonly ShownBy[]) => string;
};
/** Somebody else's words in one line, after what says whose they are: a line break in them would begin one that reads as
 *  Civicsmith's. The case's facts hold them as they were written. */
const inOneLine = (words: string): string => words.replace(/[\s\u0085]+/gu, " ").trim();
/** The fixed words with all that is put into them in one line, so that no text of a rule's part can be passed over. Facts
 *  from outside may name one text of nothing but blanks in any number of places, and what is said doesn't tell its length
 *  to whoever counts it (`sayIn`): so a text that gets shorter is made into one line once. */
export function sayInOneLine(say: Say): Say {
  const shorter = new Map<string, string>();
  const line = (text: string): string => {
    const known = shorter.get(text);
    if (known !== undefined) return known;
    const made = inOneLine(text);
    if (made.length < text.length) shorter.set(text, made);
    return made;
  };
  return (key, fills = {}) =>
    say(
      key,
      Object.fromEntries(
        Object.entries(fills).map(([name, fill]) => [name, typeof fill === "string" ? line(fill) : fill]),
      ),
    );
}
type Read = WordsRead<Sha256Hex>;
type Document = DocumentLaid<Sha256Hex>;

/** Words of a document, with where they stand; and beneath them the exact place, for whoever looks there. */
const readAt = ({ say, document, place }: RuleTeller, { passage, words, text }: Read): Item => {
  const { at, exact } = place(passage.extent);
  return item(
    say(text === "machine" ? "rule.read_by_machine" : "rule.read_at", {
      document: document(passage.document),
      place: at,
      label: passage.extent.ref,
      quoted: words,
    }),
    exact === null ? [] : [paragraph(say("rule.exact_place", { place: exact }))],
  );
};
/** Words that stand by themselves, and not beneath a document laid, with whether its source is named. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
export const readAlone = (teller: RuleTeller, read: Read): Item => {
  const { text, under } = readAt(teller, read);
  const isUnnamed = teller.unnamed(read.passage.document);
  return item(text, [...under, ...(isUnnamed ? [paragraph(teller.say("rule.source_unnamed"))] : [])]);
};
const readItem = (teller: RuleTeller, text: string, all: readonly Read[]): readonly Item[] =>
  all.length === 0 ? [] : [item(text, [list(all.map((one) => readAt(teller, one)))])];

/** One question's telling: what the list calls each kind of document, and the days that documents give themselves. */
type Asked = { readonly calls: ReadonlyMap<string, string>; readonly dated: RuleReadBy["dated"] };

const calledIn = ({ titled }: RuleTeller, { calls }: Asked, { as, document }: Document) => ({
  calls: calls.get(as) ?? as,
  document: titled(document),
});
const readThrough = ({ say }: RuleTeller, through: ReadThrough | null): readonly string[] =>
  through === null || through === "whole" ? [] : [say(`rule.through.${through}`)];

/** What is told of a document beside its words: that its source is not named, that its copy was had from the body itself, or
 *  by whom the team says it was given, and its day. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
function documentLines(teller: RuleTeller, { dated }: Asked, of: Document): readonly (string | Item)[] {
  const { say } = teller;
  const own = dated.filter((one) => one.document === of.document).map((one) => one.read);
  const day =
    of.dated === null
      ? [say("rule.undated")]
      : own.length === 0
        ? [say("rule.copy_taken", { day: of.dated })]
        : readItem(teller, say("rule.dated", { day: of.dated }), own);
  return [
    ...(teller.unnamed(of.document) ? [say("rule.source_unnamed")] : []),
    ...(of.had === "from_body" ? [say("rule.had_from_body")] : []),
    // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
    ...(typeof of.had === "string"
      ? []
      : [say("rule.had_handed", { from: of.had.handed.from, day: of.had.handed.on })]),
    ...readItem(teller, say("rule.laid_marks"), of.marks),
    ...day,
  ];
}

/** Why what was laid isn't counted, or that it counts after something else. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
const countedLines = ({ say }: RuleTeller, read: QuestionRead | undefined, id: string): readonly string[] => {
  const none = read?.gave.find(({ by }) => by === id);
  return [
    ...(none === undefined ? [] : [say(`rule.not_counted.${notCountedAs[none.why]}`)]),
    ...(read?.outranked.includes(id) ? [say("rule.outranked")] : []),
  ];
};

function laidLines(
  teller: RuleTeller,
  asked: Asked,
  read: QuestionRead | undefined,
  one: Laid<Sha256Hex>,
): readonly Block[] {
  const { say } = teller;
  const { votes, day, sums } = one;
  const counts =
    votes === null ? [] : [votes.inFavor, votes.against, ...(votes.present === null ? [] : [votes.present])];
  return [
    list([
      readAt(teller, one.shows),
      ...readItem(teller, say("rule.laid_day"), day === null ? [] : [day]),
      ...readItem(teller, say("rule.laid_votes"), counts),
      ...readItem(teller, say("rule.laid_elsewhere"), one.elsewhere),
      ...(sums === null || sums.each.length === 0
        ? []
        : [
            item(say("rule.laid_sums"), [
              list(
                sums.each.flatMap(({ read, said }) => [
                  readAt(teller, read),
                  ...(said === null ? [] : [say("rule.sum_said", { says: said })]),
                ]),
              ),
            ]),
          ]),
      ...documentLines(teller, asked, one.of),
      ...readThrough(teller, one.through ?? sums?.through ?? null),
      ...countedLines(teller, read, one.laid),
    ]),
  ];
}

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function lookLines(
  teller: RuleTeller,
  asked: Asked,
  read: QuestionRead | undefined,
  { looked, listed: lists, held, terms }: RecordLooked<Sha256Hex>,
): readonly Block[] {
  const { say } = teller;
  const days = new Set(held.map((one) => one.day));
  const missing = [...new Set(lists.flatMap((one) => one.days.map(({ day }) => day)))].filter((day) => !days.has(day));
  return listed([
    ...countedLines(teller, read, looked),
    ...terms.map(({ read }) => item(say("rule.looked_for", { term: read.words }), [list([readAlone(teller, read)])])),
    ...lists.map((one) =>
      item(say("rule.looked_listed", { ...calledIn(teller, asked, one.of), from: one.begins, to: one.reaches }), [
        list([
          ...readItem(teller, say("rule.looked_year"), one.year === null ? [] : [one.year]),
          ...one.days.map(({ read }) => readAt(teller, read)),
          ...documentLines(teller, asked, one.of),
          ...readThrough(teller, one.through),
        ]),
      ]),
    ),
    ...held.map(({ day, of, through, named }) =>
      item(say("rule.looked_day", { day, ...calledIn(teller, asked, of) }), [
        list([
          ...readItem(teller, say("rule.looked_named"), named),
          ...documentLines(teller, asked, of),
          ...readThrough(teller, through),
        ]),
      ]),
    ),
    ...(missing.length === 0 ? [] : [say("rule.looked_not_held", { days: missing.sort().join("; ") })]),
  ]);
}

// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
function questionItem(teller: RuleTeller, told: OutcomeTold, question: QuestionAsked): Item {
  const { say } = teller;
  const asked: Asked = { calls: new Map(question.kinds.map((one) => [one.document, one.calls])), dated: told.by.dated };
  const read = told.worked.reads.find((one) => one.question === question.question);
  const { laid = [], looks = [], keeper = [] } = told.answers.find((one) => one.question === question.question) ?? {};
  const open = question.ways.length > 0 || question.kinds.length === 0;
  return item(say("rule.question", { asks: question.asks }), [
    list([
      say(`rule.reads.${read?.reads ?? "not_known"}`),
      ...question.quotes.map((quoted) => say("rule.quote", { quoted })),
      ...question.ways.map((way) => say("rule.open_way", { way })),
      ...laid.map((one) =>
        item(say("rule.laid", calledIn(teller, asked, one.of)), laidLines(teller, asked, read, one)),
      ),
      ...looks.map((one) =>
        item(
          say("rule.looked", { record: question.record ?? say("label.not_stated") }),
          lookLines(teller, asked, read, one),
        ),
      ),
      ...keeper.map((one) =>
        item(say("rule.keeper", calledIn(teller, asked, one.of)), laidLines(teller, asked, read, one)),
      ),
      ...(laid.length + looks.length + keeper.length === 0 && !open ? [say("rule.nothing_laid")] : []),
      // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
      ...told.leftOut
        .filter((one) => one.question === question.question)
        .map((one) =>
          item(
            say(`rule.left_out.${one.why}`, { document: teller.titled(one.document), says: one.says }),
            teller.unnamed(one.document) ? [paragraph(say("rule.source_unnamed"))] : [],
          ),
        ),
    ]),
  ]);
}

function outcomeLines(teller: RuleTeller, told: OutcomeTold): readonly (string | Item)[] {
  const { say } = teller;
  const { act, actShownBy, corrected, place } = told.by;
  const day =
    act === null
      ? say("rule.act_undated")
      : act.first === act.last
        ? say("rule.act_day", { first: act.first })
        : say("rule.act_days", act);
  return [
    ...told.questions.map((question) => questionItem(teller, told, question)),
    item(day, listed(actShownBy.map((one) => readAlone(teller, one)))),
    ...(corrected.length === 0 ? [] : [say("rule.corrected_days", { days: corrected.join("; ") })]),
    say("rule.by_list", { ...told.list, place: place.profile, place_sha256: place.sha256 }),
    say("rule.teams_word"),
  ];
}

type Named = RulesLeftOut["named"][number];
/** A rule by its title, its id, how it is cited, and its portion. */
export function calledBy(
  say: Say,
  { norm, title, citedAs, portion }: Pick<CaseRule, "norm" | "title" | "citedAs" | "portion">,
) {
  const named = { norm, title, cited_as: citedAs };
  return portion === null ? say("rule.named", named) : say("rule.named_portion", { ...named, portion });
}
/** That the owners left out what Civicsmith states of an act by a rule, though it points the other way; the rule; and the
 *  part of it that the outcome speaks of. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const leftOutItem = (say: Say, rule: Named): Item =>
  item(say("rule.left_out_against", { cited_as: rule.citedAs }), [
    paragraph(calledBy(say, rule)),
    paragraph(partLine(say, rule.part)),
  ]);
/** The part of a rule that its outcome speaks of, with what wasn't looked at, or that it speaks of all of it; for where the
 *  outcome is told of and Civicsmith's own sentences, which say it too, don't stand. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partLine = (say: Say, part: ListPart | null): string =>
  part === null
    ? say("rule.whole")
    : say("rule.part", { speaks_of: part.speaksOf, not_looked_at: part.notLookedAt.join("; ") });

/** In which order the statements on a rule's open words are told: how they can be read and who wrote them, then what the
 *  office did beside how it reads them, so that neither side stands far from the other, and who gained and who bore the cost. */
const OPEN_TELLS: Readonly<Record<OpenTells, number>> = {
  ...{ can_be_read: 0, written_by: 1, did: 2, office_reads: 3, gained: 4, bore: 5 },
};
/** What the team says of the words that a rule leaves open: whose words these are, then each statement with what shows
 *  it, and that how the office reads them isn't told, where it isn't. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
function openItem({ say, shown }: RuleTeller, { words, says, unsettledOn }: OpenWords): Item {
  const isReadingTold = says.some(({ is }) => is === "office_reads");
  return item(say("rule.open", { words: words.map((one) => `“${one}”`).join("; ") }), [
    paragraph(say("rule.open.whose")),
    list([
      ...[...says]
        .sort((a, b) => OPEN_TELLS[a.is] - OPEN_TELLS[b.is])
        .map((one) => item(say(`rule.open.${one.is}`, { says: one.says }), [paragraph(shown(one.shownBy))])),
      ...(isReadingTold ? [] : [say("rule.open.no_reading")]),
      ...(unsettledOn === null ? [] : [say("rule.open.unsettled", { day: unsettledOn })]),
    ]),
  ]);
}

/** One rule of a determination. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export function ruleItem(teller: RuleTeller, rule: CaseRule): Item {
  const { say } = teller;
  const { words, heldIn, inForce, binding, rows, open } = rule;
  const held = [...new Set(heldIn.map((one) => one.document))].map(teller.document);
  return item(calledBy(say, rule), [
    list([
      "none" in rule
        ? rule.none === "overridden"
          ? // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
            say("rule.none.overridden", { by: rule.overriddenBy.join("; ") })
          : say(`rule.none.${rule.none}`)
        : say("rule.states", { says: rule.says }),
      // canon:kjhgd2 — Every edition after the first states what changed in it, and why
      ...(rule.before === undefined ? [] : [say(`rule.before.${rule.before.reads}`, { edition: rule.before.edition })]),
      words === null ? say("rule.words_not_given") : say("rule.words", { words }),
      ...(held.length === 0 ? [] : [say("label.held_in", { documents: held.join("; ") })]),
      // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
      say(`force.${inForce.answer}`, { because: inForce.because }),
      say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
      ...rows.map(({ requires, did }) =>
        item(
          say("rule.requires", { requires }),
          did === null
            ? [paragraph(say("determination.done_not_shown"))]
            : [paragraph(say("determination.done", { says: did.says })), paragraph(teller.shown(did.shownBy))],
        ),
      ),
      ...(open === undefined ? [] : [openItem(teller, open)]),
      ...("none" in rule ? [] : outcomeLines(teller, rule)),
    ]),
  ]);
}

/** What the case states that came of an act, or of a rule of it that was not followed, a sentence for each outcome, by
 *  which it is found. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const cameOfWords = (
  say: Say,
  doc: CaseDocument,
  at: { readonly determination: number; readonly norm: number | null },
): readonly string[] =>
  cameOf(doc.outcomes, at, doc.determinations).map(({ place, outcome, isAlike }) => {
    const { is, on, breach } = outcome;
    const { rules, norms } = doc.determinations[breach.determination] ?? { norms: [] };
    const isUnordered = outcome.is === "cure" && cureStands(doc, outcome) !== "after";
    return say(`determination.came_of.${isAlike ? "alike" : isUnordered ? "cure_order_not_shown" : is}`, {
      on,
      cited_as: (rules ?? norms)[breach.norm]?.citedAs ?? say("label.not_stated"),
      outcome: say("label.cite_outcome", { item: place + 1 }),
    });
  });

/** What Civicsmith states against an office in a finding, in the parts its published form has, with what `came` of it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
export function againstBlocks(teller: RuleTeller, one: AgainstOfficeStated, came: readonly string[]): readonly Block[] {
  const { say, shown } = teller;
  const { office, criteria, condition, says, cause, effect } = one;
  const { as, citedAs, portion, words } = criteria;
  return [
    paragraph(
      say(`against.${as}`, {
        office,
        cited_as: citedAs,
        words: words === null ? say("label.not_stated") : words,
      }),
    ),
    list([
      ...(portion === null ? [] : [say("label.portion", { portion })]),
      say("against.condition", { what: condition }),
      say("rule.states", { says }),
      cause === "not_established"
        ? say("office.cause_not_established")
        : item(say("office.cause", { says: cause.says }), [paragraph(shown(cause.shownBy))]),
      ...(effect === null
        ? []
        : [item(say("office.effect", { says: effect.says }), [paragraph(shown(effect.shownBy))])]),
      ...came,
      ...(effect === null && came.length === 0 ? [say("office.effect", { says: say("label.not_stated") })] : []),
    ]),
  ];
}
