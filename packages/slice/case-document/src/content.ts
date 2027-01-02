// What a published case says, section by section, as the signed page and the complete edition both show it. It is
// composed once, as plain blocks, and each form writes the blocks its own way, so the page an owner signs and the
// edition a stranger opens cannot say different things. Everything said here is the document's own text or a fixed word
// of its format. A paragraph and a heading open with a fixed word, except the title: a text of the case that opened one
// could pass for the format's own voice.

import {
  type Figure,
  type FigureStanding,
  figureStandings,
  type LeftOutCode,
  type PeriodOver,
  type Undetermined,
} from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent, Rect } from "@civicsmith/found-passages";
import { keyLine, type SshPublicKey } from "@civicsmith/found-signatures";
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type AppliedStatement,
  type Axis,
  type FrozenStrength,
  gradeChain,
  gradeFinding,
  type LegFacts,
  type LegReading,
  type LoweredBy,
  type Strength,
} from "@civicsmith/slice-basis";
import {
  type AcceptedWork,
  type Attestation,
  type AttestationByDay,
  type CalculationOutput,
  type CalculationStep,
  type CaseCalculation,
  type CaseDay,
  type CaseLeg,
  type CaseMoment,
  type ChainFinding,
  type CitedEdition,
  type CitedOccurrence,
  type Credit,
  type CustodyHopByDay,
  type FigureLeftOutWhy,
  type FiguresChosen,
  type FigureTold,
  type InputFigures,
  isFigure,
  type LevelSearched,
  lackingVouchers,
  type Material,
  moneyWords,
  type OfficePart,
  type Recipient,
  type RegisterExtract,
  rowQuoted,
  type SearchLevel,
  type TimelineItem,
  thingsUnnamed,
} from "@civicsmith/slice-case-facts";
import { type FixedWordKey, gradingMethodText, type Say } from "@civicsmith/slice-case-words";
import type {
  CarriedSide,
  CaseDetermination,
  CaseDocument,
  CaseFinding,
  CaseLists,
  CaseOutcome,
  Cite,
  DeterminedOn,
  DisclosedContradiction,
  DraftablePart,
  EditionSection,
  JudgedRef,
  LeftOutOfCase,
  LeftOutThing,
  NormJudged,
  PreviousEdition,
  SaidAndShown,
  Sentence,
  ShownBy,
  StatementKind,
} from "../contract.ts";
import { type Block, heading, type Item, item, list, listed, paragraph, quote } from "./blocks.ts";
import { againstOfficeStated, cureStands, fellShort, officeCalled, statesNotFollowed } from "./determinations.ts";
import { capturesOf, chainFacts, isUnnamed, listsOf, rowsOf, withheldAs } from "./facts.ts";
import { heldToWords } from "./held-to.ts";
import { isDayAlone, statesDay } from "./moments.ts";
import {
  againstBlocks,
  calledBy,
  cameOfWords,
  leftOutItem,
  partLine,
  type RuleTeller,
  readAlone,
  ruleItem,
  sayInOneLine,
} from "./rules.ts";

export type Section = { readonly section: EditionSection; readonly heading: string; readonly blocks: readonly Block[] };

const GRADED_AXES: readonly Axis[] = ["capture", "connection", "testimony"];

export const EDITION_SECTIONS: readonly EditionSection[] = Object.freeze([
  "what_changed",
  "claims",
  "account",
  "about",
  "stakes",
  "left_out",
  "findings",
  "accepted_work",
  "determinations",
  "outcomes",
  "materials",
  "calculations",
  "timeline",
  "actions",
  "searched",
  "lens",
  "contradictions",
  "people",
  "ties",
  "strength",
  "thinking",
  "comments",
  "related_work",
  "method",
  "how_to_check",
] as const satisfies readonly EditionSection[]);

export const creditWords = (say: Say, credit: Credit | Recipient): string => {
  if ("recipient" in credit) return say("label.recipient", { recipient: credit.recipient });
  return "name" in credit ? say(`credit.${credit.level}`, { name: credit.name }) : say(`credit.${credit.level}`);
};

/** When something was: its instant, or that it was some time on a day. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const momentWords = (say: Say, at: CaseMoment): string =>
  isDayAlone(at) ? say("label.some_time_on", { day: dayWords(say, at) }) : at;

/** A day as a reader is told it: that it is by UTC, which may be another than the one they would count. */
// canon:bas156 — Published case
const dayWords = (say: Say, day: CaseDay): string => say("label.day", { day });

/** One axis of a strength: its letter, with the mark that it rests on a source the case withholds, or why it has none. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
const gradeWords = (say: Say, on: FrozenStrength[Axis]): string =>
  on.state !== "graded"
    ? say(`strength.${on.state}`)
    : on.sourceWithheld
      ? `${on.letter} (${say("source.marked")})`
      : on.letter;

export const strengthWords = (say: Say, strength: FrozenStrength): string =>
  GRADED_AXES.map((axis) => {
    const on = strength[axis];
    return say("label.grade", { axis: say(`axis.${axis}`), grade: gradeWords(say, on) });
  }).join("; ");

export const appliedWords = (say: Say, { statement, effect }: AppliedStatement): string =>
  effect.did === "lowered"
    ? say("effect.lowered", { statement, axis: say(`axis.${effect.axis}`), letter: effect.to })
    : say(`effect.${effect.did}`, { statement });

export const whenWords = (say: Say, when: DateTime | null): string =>
  when === null ? say("label.undetermined") : say("label.when_in_zone", { when: when.value, zone: when.zone });

/** When a duty is due, before that day and after it; of one whose law or order ended first, that it did and on what day;
 *  and of any other that has no day, both reasons there may be, since the case doesn't state which. What an office may not
 *  do is never due: that its law or order ended is said of it, and else nothing (`null`). */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export function dueWords(
  say: Say,
  { due, ended, forbidden }: Pick<CitedOccurrence, "due" | "ended" | "forbidden">,
): string | null {
  if (ended !== undefined) {
    const over = forbidden ? "label.forbidden_ended" : "label.due_ended";
    return say(ended.exact ? over : `${over}_latest`, { day: ended.lastDay });
  }
  if (forbidden) return null;
  return due === null ? say("label.due_none") : say("label.due", { due: whenWords(say, due) });
}
/** That a member held a duty, or what an office may not do, to be excused by an exception that is held with it; `null` of
 *  any other. */
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
export const excusedWords = (say: Say, { excused }: Pick<CitedOccurrence, "excused">): string | null =>
  excused === undefined
    ? null
    : excused.exception === null
      ? say("label.excused_untold")
      : say("label.excused", { exception: excused.exception });

/** One amount with the unit or the currency it is in, as a reader and a sentence write it. */
function amountWords(signed: string, { unit, currency }: Figure): string {
  if (unit === "percent") return `${signed}%`;
  const amount = currency === undefined ? signed : moneyWords(signed, currency);
  return unit === undefined ? amount : `${amount} ${unit}`;
}

/** A figure's amount, or a range's two, without how exactly it is known. */
export const amountsOf = (figure: Figure): readonly string[] =>
  figure.precision === "range"
    ? [amountWords(figure.low, figure), amountWords(figure.high, figure)]
    : [amountWords(`${figure.sign === "-" ? "-" : ""}${figure.value}`, figure)];

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
export function figureWords(say: Say, figure: Figure | Undetermined): string {
  if ("undetermined" in figure) return `${say("label.undetermined")}: ${say(`uncounted.${figure.why}`)}`;
  const [amount = "", high = ""] = amountsOf(figure);
  if (figure.precision === "range") {
    const range = say("label.figure_range", { low: amount, high });
    return figure.approximate === true ? say("label.figure_approximate", { figure: range }) : range;
  }
  if (figure.precision === "exact") return amount;
  return say(`label.figure_${figure.precision}`, { figure: amount });
}

/** The figure a cell of a table holds, which a step that totals its rows puts there, or `null` for any other cell. */
export const figureIn = (cell: JsonValue): Figure | null => (isFigure(cell) ? cell : null);

/** A cell of a table as it is printed: a text as it stands, a figure as one, nothing for an empty one, and anything else
 *  as data. */
export function cellWords(say: Say, cell: JsonValue): string {
  if (cell === null || typeof cell === "string") return cell ?? "";
  const figure = figureIn(cell);
  return figure === null ? canonicalJson(cell) : figureWords(say, figure);
}

function outputWords(say: Say, output: CalculationOutput | CalculationStep["output"]): string {
  switch (output.is) {
    case "figure":
      return figureWords(say, output.figure);
    case "ratio":
      return say("label.result_ratio", {
        value: figureWords(say, output.value),
        numerator: figureWords(say, output.numerator),
        denominator: figureWords(say, output.denominator),
      });
    case "comparison":
      return say(`comparison.${output.stands}`);
    case "undetermined":
      return figureWords(say, { undetermined: true, why: output.why });
    case "rows":
      return say("label.step_rows", { count: output.rows });
    case "table":
      return say("label.result_table", {
        count: output.rows.length,
        fields: canonicalJson(output.fields as unknown as JsonValue),
      });
  }
}

/** What the pieces of one document say of its own parts: where each stands in the page's numbering, counted from one. */
class Teller {
  readonly doc: CaseDocument;
  readonly say: Say;
  /** The same, with all that is put into the words in one line (`sayInOneLine`). */
  readonly inOneLine: Say;
  readonly #numbers: ReadonlyMap<Sha256Hex, number>;
  readonly lists: CaseLists;
  /** The findings of the chain, by their keys. */
  readonly chain: ReadonlyMap<string, ChainFinding>;

  constructor(doc: CaseDocument, say: Say) {
    this.doc = doc;
    this.say = say;
    this.inOneLine = sayInOneLine(say);
    this.#numbers = new Map(doc.materials.map((material, place) => [material.sha256, place + 1]));
    this.lists = listsOf(doc);
    this.chain = new Map(doc.chain.map((finding) => [finding.key, finding]));
  }

  document(sha256: Sha256Hex): string {
    const number = this.#numbers.get(sha256);
    return number === undefined
      ? this.say("label.document_unlisted", { sha256 })
      : this.say("label.document_ref", { number });
  }

  titled(sha256: Sha256Hex): string {
    const title = this.doc.materials[(this.#numbers.get(sha256) ?? 0) - 1]?.title ?? null;
    const document = this.document(sha256);
    return title === null ? document : this.say("label.document_titled", { document, title });
  }

  /** The document or observation of a digest, where the case lists it. */
  material(sha256: Sha256Hex): Material | undefined {
    return this.doc.materials[(this.#numbers.get(sha256) ?? 0) - 1];
  }

  documents(all: readonly Sha256Hex[]): string {
    return all.length === 0 ? this.say("label.none") : all.map((one) => this.document(one)).join("; ");
  }

  cite(cite: Cite): string {
    const { say } = this;
    switch (cite.to) {
      case "finding":
        return say("part.finding", { finding: cite.finding });
      case "leg":
        return say("label.leg_of", { leg: cite.leg + 1, finding: cite.finding });
      case "material":
        return this.document(cite.material);
      case "calculation":
        return say("label.on_calculation", { calculation: cite.calculation });
      case "timeline":
        return say("label.cite_timeline", { item: cite.item + 1, lane: say(`timeline.${cite.lane}`) });
      case "action":
        return say("label.cite_action", { item: cite.item + 1 });
      case "determination":
        return say("label.cite_determination", { item: cite.item + 1 });
      case "outcome":
        return say("label.cite_outcome", { item: cite.item + 1 });
      case "level":
        return say("label.cite_level", { level: say(`level.${cite.level}`) });
      case "look":
        return say("label.cite_look", { item: cite.item + 1 });
      case "exclusion":
        return say("label.cite_exclusion", { item: cite.item + 1 });
      case "lens":
        return say("label.cite_lens", { statement: cite.statement });
      case "contradiction":
        return say("label.cite_contradiction", { item: cite.item + 1 });
      case "previous_edition":
        return say("label.cite_previous_edition");
    }
  }

  cites(
    cites: readonly Cite[],
    how: "label.rests_on" | "label.speaks_of" | "label.matters_to" = "label.rests_on",
  ): string {
    return this.say(how, { cites: cites.map((cite) => this.cite(cite)).join("; ") });
  }

  /** What shows something: each part of the case that does, and that something the case does not carry does too. */
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  shown(by: readonly ShownBy[]): string {
    const each = by.map((one) => ("notCarried" in one ? this.say("shown.not_carried") : this.cite(one)));
    return this.inOneLine("shown.by", { shown: each.join("; ") || this.say("label.none") });
  }

  /** A sentence, behind how its author states it where that is not as fact, and with what it cites: what a fact rests on,
   *  and what anything else only speaks of. */
  // canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
  sentence({ text, cites, as }: Sentence): string {
    const said = as === "fact" ? text : this.say(`sentence.${as}`, { text });
    return cites.length === 0 ? said : `${said} [${this.cites(cites, as === "fact" ? undefined : "label.speaks_of")}]`;
  }

  sentences(sentences: readonly Sentence[]): readonly Block[] {
    return sentences.length === 0
      ? [paragraph(this.say("section.empty"))]
      : [list(sentences.map((sentence) => this.sentence(sentence)))];
  }

  statement(kind: StatementKind): readonly Block[] {
    return this.sentences(this.doc.statements[kind]);
  }

  part(part: DraftablePart): string {
    if (typeof part === "object") return this.say("part.finding", { finding: part.finding });
    switch (part) {
      case "title":
      case "addressed":
      case "area":
      case "exclusions":
        return this.say(`part.${part}`);
      case "says":
      case "why_this_subject":
      case "scope":
      case "left_out":
      case "acknowledgment":
      case "what_changed":
        return this.say(`statement.${part}`);
      default:
        return this.say(`section.${part}`);
    }
  }
}

/** What stands at the head of a case: who publishes it, which case and edition it is, and what it was judged by. */
// canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
export function headOf(doc: CaseDocument, say: Say): readonly Block[] {
  const teller = new Teller(doc, say);
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  const parts = doc.machineDrafts.map(({ part }) => teller.part(part)).join("; ");
  return [
    paragraph(say("label.published_by", { team: doc.team.slug })),
    list([
      say("label.identity", { case: doc.case, edition: doc.edition, project: doc.project }),
      say("label.prepared", { credit: creditWords(say, doc.publisher), at: momentWords(say, doc.preparedAt) }),
      // canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
      say("point_of_contact", { address: doc.team.address }),
      // canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
      say("label.versions", { grading: doc.method.grading, checks: doc.method.checks }),
    ]),
    ...(doc.machineDrafts.length > 0 ? [paragraph(say("machine_drafts", { parts }))] : []),
    // canon:bas156 — Published case
    ...(statesDay(doc) ? [paragraph(say("day.by_utc"))] : []),
  ];
}

// ---- the sections ----

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
function whatChanged(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  const before = doc.previous;
  return [...teller.statement("what_changed"), ...(before === null ? [] : editionBefore(say, before))];
}

const editionBefore = (say: Say, before: PreviousEdition): readonly Block[] => [
  paragraph(
    say("label.edition_before", {
      edition: before.edition,
      title: before.title,
      at: momentWords(say, before.preparedAt),
      document: before.document,
    }),
  ),
  ...listed(
    before.findings.map(({ inquiry, claim, role, strength }) =>
      item(say("label.claim", { claim }), [list([inquiry, say(`role.${role}`), strengthWords(say, strength)])]),
    ),
  ),
];

/** The account, beneath what tells its two kinds of content apart and whose the opinions are. */
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
const account = (teller: Teller): readonly Block[] => [
  paragraph(teller.say("kinds.two")),
  paragraph(teller.say("kinds.whose", { publisher: creditWords(teller.say, teller.doc.publisher) })),
  ...teller.sentences(teller.doc.account),
];

function claims({ doc, say, chain }: Teller): readonly Block[] {
  return listed(
    doc.findings.map(({ key, role }) =>
      item(chain.get(key)?.claim ?? say("label.not_stated"), [
        list([say("label.finding", { finding: key }), say(`role.${role}`)]),
      ]),
    ),
  );
}

function about(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  return [
    heading(say("statement.says")),
    ...teller.statement("says"),
    list([
      say("label.addressed_to", { to: doc.addressed.to }),
      say("label.addressed_for", { for: doc.addressed.for }),
      say("label.area", { area: doc.area }),
      // canon:11j3g7 — The risk classification is included in the evidence package's metadata
      say(`risk.${doc.risk}`),
    ]),
    heading(say("statement.why_this_subject")),
    ...teller.statement("why_this_subject"),
    heading(say("statement.scope")),
    ...teller.statement("scope"),
  ];
}

// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
const stakes = ({ doc, say }: Teller): readonly Block[] =>
  (["team", "matter"] as const).map((whose) => {
    const stake = doc.stakes[whose];
    return paragraph(
      stake === null
        ? say(`stake.${whose}_none`)
        : say(`stake.${whose}`, { says: stake.says, since: momentWords(say, stake.since) }),
    );
  });

function leftOut(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  const { read, leftOut: count, draft } = doc.acknowledgments;
  const writer = doc.statementWriter;
  return [
    ...teller.statement("left_out"),
    // canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
    // canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
    heading(say("label.writer")),
    paragraph(
      "by" in writer
        ? say(`writer.from_${writer.from}`, { credit: creditWords(say, writer.by) })
        : say("writer.undetermined"),
    ),
    // canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
    heading(say("label.readers")),
    // A reading the record cannot place may be somebody else's, and the publisher may be another than the writer, so
    // with one of either it is not said that nobody did.
    // canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
    // canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
    ...(read.length > 0
      ? [
          list(
            read.map(({ by, at }) => say("label.read_by", { credit: creditWords(say, by), at: momentWords(say, at) })),
          ),
        ]
      : count.undetermined + count.publisher === 0
        ? [paragraph(say("acknowledgments.only_the_writer"))]
        : []),
    // canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
    ...(["writer", "publisher", "undetermined"] as const)
      .filter((why) => count[why] > 0)
      .map((why) => paragraph(say(`acknowledgments.left_out_${why}`, { count: count[why] }))),
    // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
    ...(draft === null
      ? []
      : [
          paragraph(
            say("acknowledgments.draft_tied", {
              credit: creditWords(say, draft.tiedBy),
              at: momentWords(say, draft.at),
            }),
          ),
        ]),
    heading(say("label.exclusions")),
    ...orEmpty(say, [
      ...listed(doc.exclusions.map(({ what, why }) => say("label.excluded", { what, why }))),
      ...notInIt(teller),
    ]),
  ];
}

/** A thing that a case names and doesn't carry. */
function thingWords(say: Say, thing: LeftOutThing): string {
  if (thing.is === "rule") return calledBy(say, thing);
  if (thing.is === "published_finding")
    return say("left_out.published", { case: thing.case, edition: thing.edition, address: thing.address });
  return thing.place === null ? thing.title : `${thing.title}, ${placeWords(say, thing.place)}`;
}
/** One suggestion against a finding that was set aside: whose, what it claims, what it names and the reason given. */
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
const asideItem = (say: Say, { finding, by, claim, things, reason }: LeftOutOfCase["suggestions"][number]): Item =>
  item(say(`left_out.by_${by}`, { finding }), [
    list([
      ...(claim === null ? [] : [say("left_out.claims", { claim })]),
      ...things.map(({ thing, says }) =>
        says === null ? thingWords(say, thing) : say("left_out.says", { thing: thingWords(say, thing), says }),
      ),
      reason === null ? say("left_out.no_reason") : say("left_out.reason", { reason }),
    ]),
  ]);
/** What points the other way and isn't in the case: the evidence against each finding; what Civicsmith states of the acts
 *  of the case, each beneath its act; what shows that a duty's law ended; that something more was left out, where no more
 *  can be told of it; and apart from these, each event left out of the timeline, whichever way it points, and, never as
 *  evidence, each suggestion that was set aside. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function notInIt(teller: Teller): readonly Block[] {
  const { doc, inOneLine: say } = teller;
  if (doc.leftOut === undefined) return [];
  const { rules: named, evidence, suggestions, events, ends, others, othersAside } = doc.leftOut;
  const acts = [...new Set(named.map(({ at }) => at))];
  return [
    ...listed(
      evidence.map(({ finding, thing }) => say("left_out.evidence", { finding, thing: thingWords(say, thing) })),
    ),
    ...listed(
      acts.map((at) => {
        const act = doc.determinations[at]?.act;
        const unknown = say("label.not_stated");
        return item(
          say("determination.act", {
            office: act === undefined ? unknown : officeCalled(act),
            what: act?.what ?? unknown,
            when: act === undefined ? unknown : whenWords(say, act.when),
          }),
          [list(named.filter((one) => one.at === at).map((one) => leftOutItem(say, one)))],
        );
      }),
    ),
    ...listed(
      ends.map(({ finding, leg, thing }) =>
        say("left_out.end", { finding, leg: leg + 1, thing: thingWords(say, thing) }),
      ),
    ),
    ...(others ? [paragraph(say("rule.left_out_others"))] : []),
    ...listed(
      events.map(({ when, what, source }) =>
        item(say("left_out.event", { when: whenWords(say, when), what }), [
          list([say("label.item_source", { source: teller.document(source.material) })]),
        ]),
      ),
    ),
    ...listed(suggestions.map((one) => asideItem(say, one))),
    ...(othersAside ? [paragraph(say("left_out.others_aside"))] : []),
  ];
}

const orEmpty = (say: Say, blocks: readonly Block[]): readonly Block[] =>
  blocks.length > 0 ? blocks : [paragraph(say("section.empty"))];

/** The project's bar, on each axis it may be set on, and never as a bare "meets". */
// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
function barBlocks({ doc, say }: Teller): readonly string[] {
  const { bar } = doc;
  if (bar === null) return [say("bar.none")];
  const axes = ["capture", "connection"] as const;
  const set = axes.flatMap((axis) =>
    bar[axis] === null ? [] : [say("label.grade", { axis: say(`axis.${axis}`), grade: bar[axis] })],
  );
  return [
    say("label.bar", { at: momentWords(say, bar.declaredAt), bar: set.join("; ") }),
    ...axes.filter((axis) => bar[axis] === null).map((axis) => say("bar.none_on_axis", { axis: say(`axis.${axis}`) })),
    say("label.bar_reason", { reason: bar.reason }),
  ];
}

function gradesAgainstBar({ doc, say }: Teller, strength: FrozenStrength): readonly string[] {
  return GRADED_AXES.map((axis) => {
    const grade = gradeWords(say, strength[axis]);
    const asked = axis === "testimony" ? null : (doc.bar?.[axis] ?? null);
    const name = say(`axis.${axis}`);
    return asked === null
      ? say("label.grade", { axis: name, grade })
      : say("label.grade_against_bar", { axis: name, grade, bar: asked });
  });
}

const editionLines = (say: Say, edition: CitedEdition): readonly string[] => [
  say("label.read_at", { address: edition.address, manifest: edition.manifest }),
  say("label.its_strength", { strength: strengthWords(say, edition.strength) }),
];

/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** The place an extent addresses, from the fields its address is made of and a checker looks in, each counted as a
 *  reader counts. Its label, which another wrote, stands beside this and never in its place. `isShort`: as a sentence
 *  names it, by its page alone, without the numbers that only a program finds it by. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
function placeWords(say: Say, extent: Extent, isShort = false): string {
  const page = (index: number): string =>
    say(isShort ? "label.place_page_alone" : "label.place_page", { number: index + 1 });
  const area = (rect: Rect | undefined): readonly string[] =>
    rect === undefined || isShort
      ? []
      : [say("label.place_area", { x0: rect[0], y0: rect[1], x1: rect[2], y1: rect[3] })];
  const run = (number: number | undefined): readonly string[] =>
    number === undefined || isShort ? [] : [say("label.place_run", { number })];
  const parts = (): readonly string[] => {
    switch (extent.kind) {
      case "document":
        return [say("label.place_document")];
      case "pdf-page":
        return [page(extent.page), ...area(extent.rect), ...run(extent.run)];
      case "sheet-cell":
        return [
          extent.sheet === NO_SHEET
            ? say("label.place_cell_alone", { cell: extent.cell })
            : say("label.place_cell", { cell: extent.cell, sheet: extent.sheet }),
        ];
      case "sheet-range":
        return [
          extent.sheet === NO_SHEET
            ? say("label.place_cells_alone", { range: extent.range })
            : say("label.place_range", { range: extent.range, sheet: extent.sheet }),
          ...run(extent.run),
        ];
      case "slide-shape":
        return [
          say("label.place_slide", { number: extent.slide }),
          ...(extent.shape === undefined ? [] : [say("label.place_shape", { number: extent.shape })]),
          ...run(extent.run),
        ];
      case "doc-para":
        return [say("label.place_paragraph", { number: extent.para + 1 }), ...run(extent.run)];
      case "doc-table":
        return [
          say("label.place_table", { number: extent.table + 1 }),
          ...(extent.cell === undefined ? [] : [say("label.place_table_cell", { cell: extent.cell })]),
        ];
      case "image":
        return [
          ...(extent.part === undefined
            ? [page(extent.page), ...area(extent.rect), say("label.place_painted")]
            : [say("label.place_image", { part: extent.part })]),
          ...(extent.citedAs === "text" ? [say("label.place_image_text")] : []),
        ];
      case "doc-part":
        return [say("label.place_element", { element: extent.element, part: extent.part })];
      case "envelope":
        return [
          say(`label.place_${extent.item}`),
          ...(extent.name === null ? [] : [say("label.place_named", { name: extent.name })]),
          say("label.place_ordinal", { number: extent.n + 1, part: extent.part }),
          ...(extent.at === null ? [] : [placeWords(say, extent.at, isShort)]),
        ];
    }
  };
  return parts().join(", ");
}

type StepKey = Extract<FixedWordKey, `step.${string}`>;
/** The words of each kind of step; a kind added without its words here doesn't compile. */
const STEPS: Readonly<Record<StepKey, true>> = {
  "step.layer": true,
  "step.pixels": true,
  "step.ocr": true,
  "step.ai": true,
  "step.ai_transcription": true,
  "step.convert": true,
  "step.typed": true,
  "step.attested": true,
  "step.unnamed": true,
};
const isStepKey = (key: string): key is StepKey => Object.hasOwn(STEPS, key);
/** How a passage's words were read, a phrase for each step of its chain and each phrase once. The chain itself stands in
 *  the case's data, where a checker reads it: from outside it may be any text, and then it is a step without a name. */
// canon:e9kdw0 — A chain, never a token
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
function stepsWords(say: Say, chain: string): string {
  let steps: unknown;
  try {
    steps = JSON.parse(chain);
  } catch {
    steps = null;
  }
  const kinds = (Array.isArray(steps) && steps.length > 0 ? steps : [null]).map((one: unknown): StepKey => {
    const kind = typeof one === "object" && one !== null && "step" in one ? one.step : null;
    const key = `step.${typeof kind === "string" ? kind : "unnamed"}`;
    return isStepKey(key) ? key : "step.unnamed";
  });
  return [...new Set(kinds)].map((key) => say(key)).join("; ");
}

/** What a leg rests on, in one phrase and what is stated beneath it. */
// canon:sxt8qr — What a leg may rest on, and nothing else
function restsOn(teller: Teller, leg: CaseLeg): { readonly target: string; readonly under: readonly Block[] } {
  const { say } = teller;
  const heldIn = (documents: readonly Sha256Hex[]): string =>
    say("label.held_in", { documents: teller.documents(documents) });
  // The union is told apart by the target's kind, which stands one level down, so each arm names its own field.
  if ("version" in leg) {
    // canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
    const pinned = leg.version === "undetermined" ? null : leg.version.capture;
    const passages = leg.passages.flatMap((passage) => {
      const place = {
        document: teller.document(passage.capture),
        place: placeWords(say, passage.extent),
        label: passage.extent.ref,
        address: passage.address,
      };
      const where =
        passage.chain === null
          ? say("label.passage_no_chain", place)
          : say("label.passage", { ...place, how: stepsWords(say, passage.chain) });
      // An image cited as itself has no words to quote.
      const limit = rowQuoted(teller.material(passage.capture), passage)?.useLimit ?? null;
      return [
        ...(passage.quoted === "" ? [] : [quote(passage.quoted)]),
        paragraph(where),
        // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
        ...(limit === null ? [] : [paragraph(say("register.use_limit", limit))]),
      ];
    });
    return {
      target: pinned === null ? leg.target.document : teller.titled(pinned),
      under: [...(pinned === null ? [paragraph(say("version.undetermined"))] : []), ...passages],
    };
  }
  if ("published" in leg) {
    const { finding, case: published, edition } = leg.target;
    return {
      target: say("label.on_published", { finding, case: published, edition }),
      under: [list(editionLines(say, leg.published))],
    };
  }
  if ("accepted" in leg) {
    const { accepted, target } = leg;
    return {
      target: say("label.on_imported", {
        finding: target.finding,
        case: accepted.case,
        edition: accepted.edition,
        team: accepted.team,
        imported: target.imported,
      }),
      under: [],
    };
  }
  if ("standard" in leg) {
    const { standard, target } = leg;
    return {
      target: say("label.on_standard", {
        norm: target.norm,
        title: standard.title,
        made_by: standard.madeBy,
        cited_as: standard.citedAs,
      }),
      under: [
        list([
          say(`access.${standard.access}`),
          // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
          // canon:1ghqrf — Benchmark
          say(`binding.${standard.binding.answer}`, { body: standard.binding.body, because: standard.binding.because }),
        ]),
        ...(target.portion === null ? [] : [paragraph(say("label.portion", { portion: target.portion }))]),
        ...(standard.text === null ? [] : [paragraph(say("label.standard_text")), quote(standard.text)]),
        paragraph(heldIn(standard.heldIn)),
      ],
    };
  }
  if ("occurrence" in leg) {
    const { occurrence, target } = leg;
    const { duty, owedBy: by, owedTo: to, forbidden } = occurrence;
    const shown = occurrence.ended?.shownIn ?? [];
    const [due, excused] = [dueWords(say, occurrence), excusedWords(say, occurrence)];
    const cited = occurrence.excused?.shownIn ?? [];
    return {
      target: say("label.on_occurrence", {
        occurrence: target.occurrence,
        obligation: target.obligation,
        duty: forbidden ? say("label.forbidden", { by, duty }) : duty,
      }),
      under: [
        list([
          ...(forbidden ? [] : [say("label.owed", { by, to: to ?? say("label.not_stated") })]),
          ...(forbidden && to !== null ? [say("label.forbidden_toward", { to })] : []),
          ...(forbidden ? [say("label.forbidden_set_off", { what: forbidden.setOff })] : []),
          ...(due === null ? [] : [due]),
          ...(shown.length === 0 ? [] : [say("label.ended_shown", { documents: teller.documents(shown) })]),
          ...(excused === null ? [] : [excused]),
          ...(cited.length === 0 ? [] : [say("label.excused_shown", { documents: teller.documents(cited) })]),
          heldIn(occurrence.heldIn),
        ]),
      ],
    };
  }
  if ("connection" in leg) {
    const { connection, target } = leg;
    return {
      target: say("label.on_connection", {
        id: target.id,
        from: connection.from,
        relationship: connection.relationship,
        to: connection.to,
      }),
      under: [
        list([
          say("label.connection_ids", { from: target.from, to: target.to, as_of: target.asOf, method: target.method }),
          say("label.asserted", { by: connection.asserted.by, says: connection.asserted.says }),
          heldIn(connection.heldIn),
        ]),
      ],
    };
  }
  if (leg.target.kind === "calculation")
    return { target: say("label.on_calculation", { calculation: leg.target.calculation }), under: [] };
  const { inquiry } = leg.target;
  const answering = teller.lists.answering.get(inquiry);
  return {
    target:
      answering === undefined
        ? say("label.on_question_unlisted", { inquiry })
        : say("label.on_question", { inquiry, finding: answering.key }),
    under: [],
  };
}

/** A finding's legs, each with what it rests on, the facts of its grade and how it was read on each axis, so that a
 *  grade is worked out again by hand from the page alone. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:bxd3z6 — Every ungraded leg is named
function legs(teller: Teller, finding: ChainFinding, strength: Strength | null): readonly Block[] {
  const { say } = teller;
  if (finding.legs.length === 0) return [paragraph(say("label.no_legs"))];
  return [
    list(
      finding.legs.map((leg, place) => {
        const { target, under } = restsOn(teller, leg);
        const { own, hunch, independentOf, applied } = leg.facts;
        const facts = [
          ...(hunch ? [say("label.hunch")] : []),
          ...(["capture", "connection"] as const).flatMap((axis) =>
            own[axis].length === 0
              ? []
              : [
                  say("label.bounds", {
                    axis: say(`axis.${axis}`),
                    bounds: own[axis]
                      .map(({ kind, letter }) =>
                        say("label.bound", {
                          bound: say(`label.bound_${kind}`),
                          letter: letter ?? say("label.undetermined"),
                        }),
                      )
                      .join("; "),
                  }),
                ],
          ),
          ...(independentOf.length === 0
            ? []
            : [
                say("label.independent_of", {
                  legs: independentOf.map((other) => say("label.leg_number", { leg: other + 1 })).join("; "),
                }),
              ]),
          // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
          ...applied.map((one) => appliedWords(say, one)),
          ...(strength === null ? [] : GRADED_AXES.map((axis) => reading(say, axis, strength.axes[axis].legs[place]))),
        ];
        return item(
          say("label.leg", {
            leg: place + 1,
            // A leg that cuts against is part of no set and is not needed, so of it neither is said.
            role: [
              say(`leg.${leg.role}`),
              ...(leg.ground !== null
                ? [say("label.in_ground", { ground: leg.ground })]
                : leg.role === "supports"
                  ? [say("leg.needed")]
                  : []),
            ].join(", "),
            target,
          }),
          [...under, ...listed(facts)],
        );
      }),
    ),
  ];
}

const LOWERED: Readonly<
  Record<LoweredBy, "source.lowered" | "label.lowered_as_account" | "label.lowered_by_statement">
> = {
  source_withheld: "source.lowered",
  account: "label.lowered_as_account",
  bias_statement: "label.lowered_by_statement",
};

function reading(say: Say, axis: Axis, leg: LegReading | undefined): string {
  const name = say(`axis.${axis}`);
  if (leg === undefined) return say("label.grade", { axis: name, grade: say("label.undetermined") });
  if (leg.state === "inert") return say("label.not_counted", { axis: name, why: say(`inert.${leg.why}`) });
  if (leg.state === "undetermined")
    return say("label.not_counted", { axis: name, why: say(`undetermined.${leg.why}`) });
  const beside = [
    // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
    ...(leg.sourceWithheld ? [say("source.marked")] : []),
    ...leg.loweredBy.map((by) => say(LOWERED[by])),
    ...(leg.beneath.length === 0
      ? []
      : [
          say("label.sets_beneath", {
            path: leg.beneath
              .map((step) => say("label.leg_of", { leg: step.leg + 1, finding: step.finding }))
              .join(", "),
          }),
        ]),
  ];
  return [say("label.counted", { axis: name, letter: leg.letter }), ...beside].join("; ");
}

const ruleTeller = (teller: Teller): RuleTeller => ({
  say: teller.inOneLine,
  titled: (sha256) => teller.titled(sha256),
  document: (sha256) => teller.document(sha256),
  unnamed: (sha256) => {
    const material = teller.material(sha256);
    return material !== undefined && isUnnamed(material);
  },
  place: (extent) => {
    const [at, exact] = [placeWords(teller.say, extent, true), placeWords(teller.say, extent)];
    return { at, exact: exact === at ? null : exact };
  },
  shown: (by) => teller.shown(by),
});

/** A finding against an office, in the parts its published form has. */
// canon:nh6ewp — The published form of an obligation-against-act finding
function officeForm({ say }: Teller, { againstOffice: against }: ChainFinding): readonly Block[] {
  if (against === null) return [];
  const taken = (is: "criteria" | "condition" | "cause" | "effect", { says, legs }: OfficePart): Item =>
    item(say(`office.${is}`, { says }), [list(legs.map((leg) => say("label.leg_number", { leg: leg + 1 })))]);
  const { office, criteria, condition, cause, effect, recommendation } = against;
  return [
    paragraph(say("office.office", { office })),
    list([
      taken("criteria", criteria),
      taken("condition", condition),
      cause === "not_established" ? say("office.cause_not_established") : taken("cause", cause),
      effect === null ? say("office.effect", { says: say("label.not_stated") }) : taken("effect", effect),
      say("office.recommendation", { says: recommendation ?? say("label.none") }),
    ]),
  ];
}

function finding(
  teller: Teller,
  key: string,
  found: ChainFinding | undefined,
  inCase: CaseFinding | undefined,
  strength: Strength | null,
): readonly Block[] {
  const { say } = teller;
  // canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
  const opening: readonly Block[] =
    inCase === undefined
      ? []
      : [
          paragraph([`${say(`role.${inCase.role}`)}.`, ...barBlocks(teller)].join(" ")),
          list(gradesAgainstBar(teller, inCase.strength)),
        ];
  if (found === undefined) return [heading(say("label.finding", { finding: key })), ...opening];
  const { falsifier, dividedFrom, independence } = found;
  return [
    heading(say("label.finding", { finding: key })),
    ...opening,
    list([
      say("label.claim", { claim: found.claim }),
      say("label.question", { inquiry: found.inquiry, question: found.question }),
      say("label.version_name", { version: found.version }),
      // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
      "stated" in falsifier
        ? say("label.falsifier", { falsifier: falsifier.stated })
        : say("falsifier.none_stated", {
            credit: creditWords(say, falsifier.acceptedBy),
            at: momentWords(say, falsifier.acceptedAt),
          }),
      ...(inCase === undefined ? [] : [say("label.finding_text", { edition: inCase.edition, sha256: inCase.sha256 })]),
      // canon:7xjzw9 — A published child names its parent and its siblings
      // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
      ...(dividedFrom === null
        ? []
        : [
            say("divided.from", {
              parent: dividedFrom.parent === "not_published" ? say("divided.not_published") : dividedFrom.parent,
              siblings:
                [
                  ...dividedFrom.siblings,
                  ...(dividedFrom.othersNotPublished ? [say("divided.not_published")] : []),
                ].join("; ") || say("label.none"),
            }),
          ]),
      ...found.appliedToClaim.map((statement) => say("label.applied_to_claim", { statement })),
      // canon:vdjs5z — Bias debt marks the work and never blocks it
      ...(found.concludedUnder === "in_force" ? [] : [say(`concluded.${found.concludedUnder}`)]),
    ]),
    ...officeForm(teller, found),
    ...againstOfficeStated(teller.doc, key).flatMap((one) =>
      againstBlocks(ruleTeller(teller), one, cameOfWords(teller.inOneLine, teller.doc, one.at)),
    ),
    // canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
    ...listed(
      found.grounds.map((ground) =>
        item(
          say("grounds.asserted_enough", {
            ground: ground.label,
            credit: creditWords(say, ground.assertedBy),
            at: momentWords(say, ground.at),
          }),
          ground.statement === null ? [] : [list([say("label.ground_statement", { statement: ground.statement })])],
        ),
      ),
    ),
    // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
    paragraph(say(`grounds.${independence.state}`)),
    ...listed(
      independence.shared.map(({ first, second, through }) =>
        say("label.shared_origin", {
          first,
          second,
          through: through.map((kind) => say(`origin.${kind}`)).join("; "),
        }),
      ),
    ),
    ...legs(teller, found, strength),
  ];
}

/** The findings of the chain that the case doesn't put forward: they stand beneath those it does. */
function findingsBeneath(doc: CaseDocument): readonly ChainFinding[] {
  const own = new Set(doc.findings.map((one) => one.key));
  return doc.chain.filter((one) => !own.has(one.key));
}

/** Each finding beneath those the case puts forward, named once: those of the chain, then those that a leg names and the
 *  chain doesn't hold, of a published edition or of another team, or the answer to a question the case doesn't hold. */
function beneathNames(teller: Teller): readonly string[] {
  const { doc, say, lists } = teller;
  const elsewhere = doc.chain
    .flatMap(({ legs: all }) => all)
    .filter(
      (leg) =>
        "published" in leg ||
        "accepted" in leg ||
        (leg.target.kind === "inquiry" && !lists.answering.has(leg.target.inquiry)),
    );
  return [
    ...new Set([
      ...findingsBeneath(doc).map(({ key }) => say("part.finding", { finding: key })),
      ...elsewhere.map((leg) => restsOn(teller, leg).target),
    ]),
  ];
}

/** Every finding of the case, then every other its chain reaches, each once and each with its chain: a leg on another
 *  finding names it, so the page grows with the case and not with the ways through it. */
function findings(teller: Teller): readonly Block[] {
  const { doc, say, chain } = teller;
  const facts = chainFacts(doc);
  const strengths = gradeChain(doc.method.grading, facts);
  const read = (key: string): Strength | null => (strengths.ok ? (strengths.value.get(key) ?? null) : null);
  const further = findingsBeneath(doc);
  return [
    ...doc.findings.flatMap((one) => finding(teller, one.key, chain.get(one.key), one, read(one.key))),
    ...(further.length === 0
      ? []
      : [
          paragraph(say("label.further_findings")),
          ...further.flatMap((one) => finding(teller, one.key, one, undefined, read(one.key))),
        ]),
  ];
}

/** What is said of another team's work, wherever something rests on it. */
const acceptedLines = (say: Say, accepted: AcceptedWork): readonly string[] => [
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  say(accepted.shownTheirs ? "accepted.shown_theirs" : "accepted.not_shown_theirs"),
  say(`accepted.${accepted.recreated}`),
  ...accepted.missing.map((missing) => say("accepted.missing", { missing })),
  ...accepted.unconfirmed.map((what) => say("accepted.unconfirmed", { what })),
  say("label.accepted_by", {
    credit: creditWords(say, accepted.accepted.by),
    at: momentWords(say, accepted.accepted.at),
    reason: accepted.accepted.reason,
  }),
  ...accepted.openIssues.map((issue) => say("accepted.open_issues", { issue })),
  ...editionLines(say, accepted),
];

// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
function acceptedWork({ doc, say }: Teller): readonly Block[] {
  return listed(
    doc.chain.flatMap(({ key, legs: all }) =>
      all.flatMap((leg, place) => {
        if (!("accepted" in leg)) return [];
        const { accepted, target } = leg;
        return [
          item(
            say("label.on_imported", {
              finding: target.finding,
              case: accepted.case,
              edition: accepted.edition,
              team: accepted.team,
              imported: target.imported,
            }),
            [list([say("label.leg_of", { leg: place + 1, finding: key }), ...acceptedLines(say, accepted)])],
          ),
        ];
      }),
    ),
  );
}

// ---- what the team determined, and what came of it ----

const outcomeOf = (say: Say, { norm, title, citedAs, portion, outcome }: NormJudged): string => {
  const said = { norm, title, cited_as: citedAs, outcome: say(`determination.${outcome}`) };
  return portion === null ? say("determination.norm", said) : say("determination.norm_portion", { ...said, portion });
};

/** One finding a determination rests on, with its claim; and of another team's, whose it is and what is not shown of
 *  it. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:baeeyv — Accepted findings are read-only, marked as another team's, and never stronger than their edition
function determinedOn({ chain, inOneLine: say }: Teller, on: DeterminedOn): Item {
  if (on.from === "this_case") {
    const claim = chain.get(on.finding)?.claim ?? say("label.not_stated");
    return item(
      say("determination.on.this_case", { finding: say("part.finding", { finding: on.finding }) }),
      listed([say("determination.its_claim", { claim })]),
    );
  }
  const claim = say("determination.its_claim", { claim: on.claim });
  if (on.from === "published")
    return item(
      say("determination.on.published", { finding: on.finding, case: on.case, edition: on.edition }),
      listed([claim, ...editionLines(say, on.published)]),
    );
  const { accepted, stake, publishedOn } = on;
  return item(
    say("determination.on.accepted", {
      finding: on.finding,
      case: accepted.case,
      team: accepted.team,
      edition: accepted.edition,
      published: publishedOn === null ? say("label.undetermined") : dayWords(say, publishedOn),
    }),
    listed([
      claim,
      typeof stake === "string"
        ? say(`determination.their_stake_${stake}`)
        : say("determination.their_stake", { says: stake.says }),
      ...acceptedLines(say, accepted),
    ]),
  );
}

function normLines(teller: Teller, norm: NormJudged): Item {
  const { say } = teller;
  const { inForce, binding, asked, done, questions } = norm;
  return item(outcomeOf(say, norm), [
    list([
      // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
      say(`force.${inForce.answer}`, { because: inForce.because }),
      say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
      item(say("determination.asked", { says: asked.says }), [paragraph(teller.shown(asked.shownBy))]),
      done === null
        ? say("determination.done_not_shown")
        : item(say("determination.done", { says: done.says }), [paragraph(teller.shown(done.shownBy))]),
      // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
      ...questions.map((question) => say("determination.question", { question })),
    ]),
  ]);
}

/** Why an act fell short and what came of it, each stated only where it did; and each outcome of the case that is of it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
function causeAndEffect(teller: Teller, one: CaseDetermination, place: number): readonly (string | Item)[] {
  const { inOneLine: say } = teller;
  const { norms, rules, cause, effect } = one;
  const short = rules === undefined ? fellShort(norms) : statesNotFollowed(rules);
  const came = cameOfWords(say, teller.doc, { determination: place, norm: null });
  const said = (key: "determination.cause" | "determination.effect", { says, shownBy }: SaidAndShown): Item =>
    item(say(key, { says }), [paragraph(teller.shown(shownBy))]);
  return [
    ...(cause !== "not_established"
      ? [said("determination.cause", cause)]
      : short
        ? [say("determination.cause_not_established")]
        : []),
    ...(effect ? [said("determination.effect", effect)] : []),
    ...came,
    ...(effect === null && short && came.length === 0 ? [say("determination.effect_not_stated")] : []),
  ];
}

// canon:16nmcn — Determination
// canon:nh6ewp — The published form of an obligation-against-act finding
function determinations(teller: Teller): readonly Block[] {
  const { doc, inOneLine: say } = teller;
  return [
    ...(doc.determinations.some(({ rules }) => rules === undefined)
      ? [paragraph(say("determination.no_strength"))]
      : []),
    ...(doc.determinations.some(({ rules }) => rules !== undefined) ? [paragraph(say("determination.of_rules"))] : []),
    ...doc.determinations.flatMap((one, place) => {
      const { determination, act, rests, norms, rules, by, at } = one;
      const who = { credit: creditWords(say, by), at: momentWords(say, at) };
      const more = thingsUnnamed(act.named);
      return [
        heading(say("label.cite_determination", { item: place + 1 })),
        list([
          say("determination.act", {
            office: officeCalled(act),
            what: act.what,
            when: whenWords(say, act.when),
          }),
          ...(more.length === 0 ? [] : [say("determination.act_more", { names: more.join("; ") })]),
          ...(act.numbersFrom ?? []).map(({ value: number, paper }) =>
            paper === null
              ? say("determination.number_unnamed", { number })
              : say("determination.number_from", { number, paper: thingWords(say, paper) }),
          ),
          say("label.record_id", { document: determination }),
          ...(act.actedBy.length === 0 ? [] : [say("determination.acted_by", { names: act.actedBy.join("; ") })]),
          ...rests.map((on) => determinedOn(teller, on)),
          ...norms.map((norm) => normLines(teller, norm)),
          ...(rules ?? []).map((rule) => ruleItem(ruleTeller(teller), rule)),
          ...causeAndEffect(teller, one, place),
          ...(doc.leftOut?.rules ?? []).filter((left) => left.at === place).map((left) => leftOutItem(say, left)),
          say(rules === undefined ? "determination.made_by" : "determination.set_by", who),
        ]),
      ];
    }),
  ];
}

function judgedWords({ doc, inOneLine: say }: Teller, { determination, norm }: JudgedRef): string {
  const judged = doc.determinations[determination];
  const by = (judged?.rules ?? judged?.norms)?.[norm];
  // One norm may stand twice in a determination, by different portions, so the norm and the portion are both said.
  const said = {
    item: determination + 1,
    office: judged === undefined ? say("label.not_stated") : officeCalled(judged.act),
    what: judged === undefined ? say("label.not_stated") : judged.act.what,
    title: by?.title ?? say("label.not_stated"),
    norm: by?.norm ?? say("label.not_stated"),
  };
  const portion = by?.portion ?? null;
  return portion === null ? say("outcome.judged", said) : say("outcome.judged_portion", { ...said, portion });
}

/** A rule that an outcome is of, with the part of it that was not followed, or was. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function judgedLine(teller: Teller, key: "outcome.breach" | "outcome.cured_by", at: JudgedRef): string | Item {
  const said = teller.say(key, { judged: judgedWords(teller, at) });
  const rule = teller.doc.determinations[at.determination]?.rules?.[at.norm];
  const part = rule === undefined || "none" in rule ? null : partLine(teller.inOneLine, rule.part);
  return part === null ? said : item(said, [paragraph(part)]);
}

function outcomeLines(teller: Teller, one: CaseOutcome): readonly (string | Item)[] {
  const { say } = teller;
  switch (one.is) {
    case "success":
      return [];
    case "harm_addressed":
      return [
        judgedLine(teller, "outcome.breach", one.breach),
        ...(one.how === null ? [] : [say(`outcome.how.${one.how}`)]),
        say("outcome.recorded", { on: one.on }),
      ];
    case "cure":
      return [
        judgedLine(teller, "outcome.breach", one.breach),
        judgedLine(teller, "outcome.cured_by", one.curedBy),
        ...(cureStands(teller.doc, one) === "after" ? [] : [say("outcome.order_not_shown")]),
        say("outcome.recorded", { on: one.on }),
      ];
    case "undone": {
      const rules = ruleTeller(teller);
      const isOnePlace =
        canonicalJson(one.shows as unknown as JsonValue) === canonicalJson(one.dated as unknown as JsonValue);
      return [
        judgedLine(teller, "outcome.breach", one.breach),
        item(say("outcome.undone_by", { on: one.on }), [list([readAlone(rules, one.shows)])]),
        ...(isOnePlace ? [] : [item(say("outcome.undone_dated"), [list([readAlone(rules, one.dated)])])]),
        say("outcome.undone_is_not"),
      ];
    }
  }
}

/** The id of the record an outcome is of; a cure of either kind has none of its own. */
const recordOf = (one: CaseOutcome): readonly string[] =>
  one.is === "success" ? [one.success] : one.is === "harm_addressed" ? [one.consequence] : [];

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
function outcomes(teller: Teller): readonly Block[] {
  const { say } = teller;
  return teller.doc.outcomes.flatMap((one, place) => [
    heading(say("label.cite_outcome", { item: place + 1 })),
    list([
      item(say(`outcome.${one.is}`, { on: one.on, says: one.says }), [paragraph(teller.shown(one.shownBy))]),
      ...recordOf(one).map((document) => say("label.record_id", { document })),
      ...outcomeLines(teller, one),
      say("outcome.carried_by", { credit: creditWords(say, one.carriedBy), at: momentWords(say, one.carriedAt) }),
    ]),
  ]);
}

function hopWords(say: Say, who: CustodyHopByDay["who"]): string {
  if (who === "unrecorded") return say("label.unrecorded");
  if ("named" in who) return who.named;
  if ("member" in who) return creditWords(say, who.member);
  return say("source.withheld", { reason: who.reason });
}

function attestation(say: Say, one: Attestation | AttestationByDay): string | Item {
  switch (one.by) {
    case "member": {
      const credit = creditWords(say, one.credit);
      const words =
        "day" in one
          ? say("label.attested_member_day", { credit, day: dayWords(say, one.day) })
          : say("label.attested_member", { credit, at: momentWords(say, one.at) });
      if (one.signed === null) return words;
      const { statement, signature } = one.signed;
      return item(words, [list([say("label.attested_signed", { statement }), say("label.signature", { signature })])]);
    }
    case "timestamp":
      return "day" in one
        ? say("label.attested_timestamp_day", {
            authority: one.authority,
            day: dayWords(say, one.day),
            token: one.token,
          })
        : say("over" in one ? "label.attested_timestamp_container" : "label.attested_timestamp", {
            authority: one.authority,
            at: momentWords(say, one.at),
            token: one.token,
          });
    case "archive":
      return say("label.attested_archive", { locator: one.locator, at: momentWords(say, one.at) });
    case "project":
      return say("label.attested_project", { at: "day" in one ? dayWords(say, one.day) : momentWords(say, one.at) });
    case "team":
      return say("label.attested_team");
  }
}

type LegOf = { readonly finding: string; readonly leg: number };
/** Legs of the chain, each once, in the order they are added. */
class LegsOnce {
  readonly #legs = new Map<string, Map<number, LegOf>>();

  add({ finding, leg }: LegOf): void {
    const held = this.#legs.get(finding) ?? new Map<number, LegOf>();
    if (!held.has(leg)) held.set(leg, { finding, leg });
    this.#legs.set(finding, held);
  }

  all(): readonly LegOf[] {
    return [...this.#legs.values()].flatMap((held) => [...held.values()]);
  }
}

/** For each document and account of an unnamed source, the legs that support it: those stated to be independent
 *  evidence beside a leg taken from it, in the same finding, that bear on the claim the same way and count on some axis.
 *  Evidence for a claim that the source's own words cut against speaks against the source. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function supported({ doc, lists }: Teller): (material: Material) => readonly LegOf[] {
  if (!doc.materials.some(isUnnamed)) return () => [];
  const strengths = gradeChain(doc.method.grading, chainFacts(doc));
  // Any number of legs may rest on one calculation, so what supports it is gathered once for all it was read from.
  const byCapture = new Map<Sha256Hex, LegsOnce[]>();
  const byCalculation = new Map<string, LegsOnce>();
  const restingOn = (captures: readonly Sha256Hex[]): LegsOnce => {
    const made = new LegsOnce();
    for (const capture of new Set(captures)) {
      const held = byCapture.get(capture);
      if (held === undefined) byCapture.set(capture, [made]);
      else held.push(made);
    }
    return made;
  };
  for (const { key: finding, legs: all } of doc.chain) {
    const read = strengths.ok ? strengths.value.get(finding) : undefined;
    const counts = (place: number): boolean =>
      GRADED_AXES.some((axis) => read?.axes[axis].legs[place]?.state === "counted");
    for (const [place, one] of all.entries()) {
      const beside = one.facts.independentOf.filter(
        (other) => other !== place && all[other]?.role === one.role && counts(other),
      );
      if (beside.length === 0) continue;
      const calculation = one.target.kind === "calculation" ? one.target.calculation : null;
      const held =
        (calculation === null ? undefined : byCalculation.get(calculation)) ?? restingOn(capturesOf(lists, one));
      if (calculation !== null) byCalculation.set(calculation, held);
      for (const leg of beside) held.add({ finding, leg });
    }
  }
  return ({ sha256 }) => {
    const [first, ...others] = byCapture.get(sha256) ?? [];
    if (first === undefined || others.length === 0) return first?.all() ?? [];
    const every = new LegsOnce();
    for (const held of [first, ...others]) for (const one of held.all()) every.add(one);
    return every.all();
  };
}

/** What a reader who cannot know an unnamed source is told in place of the name: how they know, who vouches for them,
 *  and what supports them. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function unnamedLines(
  say: Say,
  material: Material,
  support: readonly { readonly finding: string; readonly leg: number }[],
): readonly string[] {
  if (!isUnnamed(material)) return [];
  const { knows } = material.source;
  const vouching = material.attestations.flatMap((one) => (one.by === "member" && one.knowsSource ? [one.credit] : []));
  return [
    "words" in knows ? say("source.knows", { words: knows.words }) : say("source.knows_not_safe_to_say"),
    ...(vouching.length === 0
      ? [say("source.vouched_by_nobody")]
      : vouching.map((credit) => say("source.vouched", { credit: creditWords(say, credit) }))),
    support.length === 0
      ? // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
        say(withheldAs(material) === "shown_genuine" ? "source.supported_by_genuine" : "source.supported_by_nothing")
      : say("source.supported", {
          legs: support.map(({ finding, leg }) => say("label.leg_of", { leg: leg + 1, finding })).join("; "),
        }),
  ];
}

/** How faithfully a document's copy was obtained, as the grading method counts it: a withheld source's is said with its
 *  mark and, where nothing shows it genuine, one lower. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
function captureGrade(say: Say, version: CaseDocument["method"]["grading"], material: Material): string {
  if (material.is === "observation" || material.captureGrade === null)
    return say("capture.grade", { grade: say("label.undetermined") });
  const leg: LegFacts = {
    kind: "content",
    role: "supports",
    ground: null,
    hunch: false,
    own: { capture: [{ kind: "document_capture", letter: material.captureGrade }], connection: [] },
    testimony: false,
    inherits: null,
    credit: null,
    sourceWithheld: withheldAs(material),
    independentOf: [],
    applied: [],
  };
  const read = gradeFinding(version, new Map([["it", [leg]]]), "it");
  const on = read.ok ? read.value.axes.capture.legs[0] : undefined;
  if (on?.state !== "counted") return say("capture.grade", { grade: material.captureGrade });
  return [
    say("capture.grade", { grade: on.letter }),
    ...(on.sourceWithheld ? [say("source.marked")] : []),
    ...on.loweredBy.map((by) => say(LOWERED[by])),
  ].join("; ");
}

/** What outside the team vouches for its copy of a document, and no more than that shows; which of it is lacking; and
 *  who relied on the document all the same. */
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
function captureLines(say: Say, version: CaseDocument["method"]["grading"], material: Material): readonly string[] {
  if (material.is === "observation") return [];
  const { selfAttested, attestations } = material;
  const lacking = lackingVouchers(material);
  return [
    captureGrade(say, version, material),
    // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
    ...("cutFromServed" in material && material.cutFromServed ? [say("capture.cut_from_served")] : []),
    ...(["timestamp", "timestamp_container", "archive"] as const)
      .filter((as) => attestations.some((one) => ("over" in one ? "timestamp_container" : one.by) === as))
      .map((as) => say(`capture.co_attested_${as}`)),
    ...(lacking[0] === undefined
      ? []
      : [say(lacking.length > 1 ? "capture.self_attested_neither" : `capture.self_attested_no_${lacking[0]}`)]),
    ...(selfAttested === null
      ? []
      : [
          say("capture.self_attested_relied_on", {
            credit: creditWords(say, selfAttested.by),
            at: momentWords(say, "day" in selfAttested ? selfAttested.day : selfAttested.at),
            reason: selfAttested.reason,
          }),
        ]),
  ];
}

/** Each scan hold a document's file was released from. */
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
const releaseLines = (say: Say, material: Material): readonly Item[] =>
  material.is === "observation"
    ? []
    : material.releases.map((one) =>
        item(
          one.how === "members"
            ? say("release.members", { day: dayWords(say, one.day), first: one.reasons[0], second: one.reasons[1] })
            : say("release.second_engine", { day: dayWords(say, one.day), engine: one.engine }),
          listed(one.found.map(({ engine, is, name }) => say(`release.${is}`, { engine, name }))),
        ),
      );

/** What is said of the timestamps of an unnamed source's material that the case doesn't carry. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
function timestampLines(say: Say, material: Material): readonly string[] {
  if (!isUnnamed(material)) return [];
  const hasOne = material.attestations.some(({ by }) => by === "timestamp");
  return [
    ...(material.earlierTimestamp === "left_out" ? [say("timestamp.left_out")] : []),
    ...(hasOne ? [] : [say("timestamp.none_shown")]),
  ];
}

function sourceLines(say: Say, material: Material): readonly string[] {
  // canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
  const archived = say("label.archived_copy", { archived: material.archivedCopy ?? say("label.none") });
  if (material.is === "observation")
    return material.source === null
      ? // A member's own account came from no address.
        [say("label.origin", { origin: say("label.none") }), archived]
      : [say("source.relayed", { reason: material.source.reason }), say("source.address_untold")];
  const { author, source } = material;
  const written =
    "named" in author
      ? say("label.author", { author: author.named })
      : "undetermined" in author
        ? // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
          say("author.undetermined", {
            as_of: "day" in author ? dayWords(say, author.day) : momentWords(say, author.asOf),
            basis: author.basis,
          })
        : say("label.author", { author: say("source.withheld", { reason: author.reason }) });
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  // canon:bas156 — Published case
  if ("withheld" in source)
    return [
      written,
      say("label.source", { source: say("source.unnamed", { reason: source.reason }) }),
      // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
      source.genuine === null
        ? say("source.genuine_not_shown")
        : say(`source.genuine_${source.genuine.by}`, { who: source.genuine.who, how: source.genuine.how }),
      ...source.receipts.map(({ fingerprint, day }) => say("label.receipt", { day: dayWords(say, day), fingerprint })),
      // canon:yt47r5 — A detail about a source is shown only by consent or if already public
      say("source.address_untold"),
    ];
  const basis =
    source.basis === "already_public"
      ? say("source.already_public", { citation: source.citation })
      : say(`source.${source.basis}`);
  return [
    written,
    say("label.source", { source: say("label.named_source", { name: source.named, basis }) }),
    say("label.origin", { origin: material.origin ?? say("label.not_stated") }),
    archived,
  ];
}

/** How a material's fingerprint is told, which of a sealed one goes by whether the case carries the copy it is sealed
 *  for. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function fingerprintLabel(material: Material) {
  if (material.is === "observation" || !material.sealed) return "label.fingerprint";
  return "copy" in material.travels ? "label.fingerprint_sealed" : "label.fingerprint_sealed_alone";
}

function travelLines(say: Say, { travels, text }: Material): readonly string[] {
  if (travels.as === "passages_only")
    return [
      say("travels.passages_only", {
        access: say(`access.${travels.access}`),
        cited_as: travels.citedAs,
        how_to_read: travels.howToRead,
      }),
    ];
  const how = say(`travels.${travels.as}`);
  switch (travels.as) {
    case "whole":
      return travels.container === null ? [how] : [how, say("label.container", { container: travels.container })];
    case "photo_copy":
      return [
        how,
        say(travels.covered ? "label.covered" : "label.not_covered"),
        // canon:fdjans — A published rendering that is an image is verified by its pixels
        travels.pixels === null
          ? say("photo.by_its_file", { copy: travels.copy })
          : say("photo.file_bytes_only", { copy: travels.copy, pixels: travels.pixels }),
      ];
    case "cleaned_copy":
      return [
        travels.nothingToClean ? say("copy.nothing_to_clean") : how,
        say("label.copy_digest", { copy: travels.copy }),
      ];
    // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
    case "covered_copy":
      return [
        how,
        ...travels.covered.map((what) => say(`copy.covered.${what}`)),
        ...(travels.leftOut.length === 0
          ? []
          : [say("copy.left_out", { parts: travels.leftOut.map((one) => say(`copy.left_out.${one}`)).join("; ") })]),
        say(text === null ? "copy.no_text" : "copy.own_text"),
        say("label.copy_digest", { copy: travels.copy }),
      ];
    case "fingerprint":
    case "private_list":
    case "register_extract":
      return [how];
  }
}

/** A row of a public register as an extract: where it stood, its cells, the file it was read from, and the limit on its
 *  use. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
function extractLines(say: Say, row: RegisterExtract): Item {
  const { register, cells, leftOut, file, line, standing, laterVersion, useLimit } = row;
  const { origin } = file;
  const at = momentWords(say, origin.at);
  const unknown = say("label.not_stated");
  return item(say("register.row", { line, ...register }), [
    list([
      ...cells.map(({ heading: under, written }) =>
        written === null
          ? say("register.cell_emptied", { heading: under })
          : say("register.cell", { heading: under, written }),
      ),
      ...(leftOut.length === 0 ? [] : [say("register.left_out", { headings: leftOut.join("; ") })]),
      origin.came === "served"
        ? say("register.came.served", {
            address: origin.address ?? say("register.address_removed"),
            at,
            changed: origin.changed ?? unknown,
          })
        : say("register.came.given", { at, published: origin.published ?? unknown }),
      ...(file.inside === null ? [] : [say("register.inside", { inside: file.inside })]),
      file.sha256 === null || file.bytes === null
        ? say(file.of === "answer" ? "register.digest.not_stated" : "register.digest.removed")
        : say(`register.digest.${file.of}`, { bytes: file.bytes, sha256: file.sha256 }),
      say(
        `register.standing.${standing.standing}`,
        "since" in standing ? { since: momentWords(say, standing.since) } : {},
      ),
      ...(laterVersion ? [say("register.later_version")] : []),
      ...(useLimit === null ? [] : [say("register.use_limit", useLimit)]),
    ]),
  ]);
}

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
function materials(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  const supportOf = supported(teller);
  return doc.materials.flatMap((material, place) => [
    heading(say("label.document", { number: place + 1 })),
    list([
      say(`label.is_${material.is}`),
      say("label.title", { title: material.title ?? say("label.not_stated") }),
      say("label.record_id", { document: material.document }),
      say(fingerprintLabel(material), { sha256: material.sha256 }),
      ...(material.text === null ? [] : [say("label.text_fingerprint", { sha256: material.text })]),
      ...sourceLines(say, material),
      ...unnamedLines(say, material, supportOf(material)),
      ...travelLines(say, material),
      ...rowsOf(material).map((row) => extractLines(say, row)),
      item(
        say("label.custody"),
        orEmpty(
          say,
          listed(
            material.custody.map((hop) =>
              "day" in hop
                ? say("label.hop_day", {
                    who: hopWords(say, hop.who),
                    did: hop.did,
                    day: hop.day === null ? say("label.undetermined") : dayWords(say, hop.day),
                  })
                : say("label.hop", {
                    who: hopWords(say, hop.who),
                    did: hop.did,
                    at: hop.at === null ? say("label.undetermined") : momentWords(say, hop.at),
                  }),
            ),
          ),
        ),
      ),
      ...material.attestations.map((one) => attestation(say, one)),
      ...timestampLines(say, material),
      ...captureLines(say, doc.method.grading, material),
      ...releaseLines(say, material),
    ]),
  ]);
}

/** What a calculation counts, over what period, and what is said of the money facts it was given. */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
const termsWords = (say: Say, one: CaseCalculation): readonly string[] => {
  const { counts, population, definition } = one.terms;
  return [
    say("label.calculation_counts", { counts }),
    ...(population === null ? [] : [say("label.calculation_population", { population })]),
    ...(definition === null ? [] : [say("label.calculation_definition", { definition })]),
    ...chosenIn(say, one),
  ];
};
/** What was chosen of a calculation, in fixed words: its period, with how what was counted lies to that, the date it
 *  measures and which figures. */
export function chosenIn(say: Say, one: CaseCalculation): readonly string[] {
  const { measuresOn, figures } = one.terms;
  return [
    say("label.calculation_period", { when: whenWords(say, one.period) }),
    ...heldToWords(say, one),
    ...(measuresOn === null ? [] : [say("label.calculation_measures_on", { when: whenWords(say, measuresOn) })]),
    ...(figures === undefined ? [] : chosenWords(say, figures)),
  ];
}

function overWords(say: Say, over: PeriodOver): string {
  if (over.unit === "named") return say("over.named", { start: over.start, end: over.end });
  if (over.unit !== "fiscal_year") return say(`over.${over.unit}`);
  return say("over.fiscal_year", { body: bodyWords(say, over.body) });
}
const bodyWords = (say: Say, body: string): string => (body === "*" ? say("label.every_body") : body);

/** What a member chose of a calculation's figures: their resolution, the way they are combined, and which count. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
const chosenWords = (say: Say, { resolution, combining, states }: FiguresChosen): readonly string[] => [
  resolution.by === "natural"
    ? say("label.figures_natural")
    : say(`label.figures_${resolution.by}`, { over: overWords(say, resolution.over) }),
  ...(combining === null ? [] : [say(`combined.${combining}`)]),
  states === null
    ? say("label.figures_unchosen")
    : states.by === "latest"
      ? say("label.figures_latest")
      : say("label.figures_standing", { standing: standingWords(say, states.standing) }),
];
/** Which were chosen by themselves, by ids and names, whose digits are no amounts for a sentence to rest on. */
const namedWords = (say: Say, figures: FiguresChosen | undefined): readonly string[] =>
  figures === undefined || figures.named.length === 0
    ? []
    : [say("label.figures_named", { named: figures.named.join(", ") })];
const standingWords = (say: Say, standing: FigureStanding): string => say(`figure_standing.${standing}`);

/** How many of an input's figures counted, of what standing and over which days, and how many were left out. With none
 *  there is no amount to state, as of whatever else is set aside. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export const figureCounts = (say: Say, { count, standings, span, unplaced, leftOut }: InputFigures) => ({
  counted: [
    ...(count === 0 ? [] : [say("label.figures_counted", { count })]),
    // In the standings' own order: an object's may be any, and the same facts write the same page.
    ...figureStandings.flatMap((standing) => {
      const { [standing]: of = 0 } = standings;
      return of === 0 ? [] : [`${standingWords(say, standing)}: ${of}`];
    }),
    ...(span === null ? [] : [say("label.figures_span", span)]),
    ...(unplaced === 0 ? [] : [say("label.figures_unplaced", { count: unplaced })]),
  ],
  leftOut: leftOut.count === 0 ? [] : [say("label.figures_left_out", { count: leftOut.count })],
});

function toldWords(say: Say, { of, period, standing }: FigureTold) {
  return {
    figure:
      of === null
        ? say("label.figure_all")
        : "fact" in of
          ? say("label.figure_fact", { fact: of.fact })
          : say("label.figure_row", { row: of.row }),
    period:
      period === null
        ? say("label.undetermined")
        : "written" in period
          ? period.written
          : "start" in period
            ? say("label.figure_days", period)
            : whenWords(say, period),
    standing: standingWords(say, standing),
  };
}
/** What of a figure is a member's word and not its source's, and what can't be told of that: of a money fact by its
 *  marks, and of a figure typed in by what `inText` says of it. */
// canon:8ghvb1 — Undetermined is a first-class answer
const enteredWords = (say: Say, of: EnteredSaid): readonly string[] => [
  ...(of.amount === false ? [say("label.figure_amount_entered")] : []),
  ...(of.amount === null ? [say("label.figure_amount_untold")] : []),
  ...(of.period === false ? [say("label.figure_period_entered")] : []),
  ...(of.period === null ? [say("label.figure_period_untold")] : []),
];
type EnteredSaid = { readonly amount?: boolean | null; readonly period?: boolean | null };
/** Whether the words cited have it, by a money fact's mark; one without a mark is told as one that was found. */
const foundBy = (entered: true | null | undefined): boolean | null => (entered === null ? null : entered !== true);
/** A figure's line, and beneath it what of it is a member's word, or can't be told. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
const figureLine = (say: Say, line: string, { amountEntered, periodEntered }: FigureTold): Item =>
  item(line, listed(enteredWords(say, { amount: foundBy(amountEntered), period: foundBy(periodEntered) })));
const inPeriod = (why: FigureLeftOutWhy): why is LeftOutCode =>
  why === "period_crosses_edge" || why === "period_coarser";

/** The figures a recipe's result was made from, input by input, and apart from them those left out, each with why. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:rwz6hm — A coarser figure is never turned into finer ones
function figureLines(say: Say, { figures = [], inputs }: Extract<CaseCalculation, { workbook: null }>) {
  return figures.map((one): Item => {
    const { input, count, listed: counted, leftOut, chosen } = one;
    const words = figureCounts(say, one);
    const isCarried = !inputs.some(({ name, carried }) => name === input && carried !== true);
    const some = (all: number, lines: readonly Item[]): readonly Block[] =>
      isCarried
        ? listed([
            ...lines,
            ...(lines.length > 0 && lines.length < all ? [say("label.figures_first", { count: lines.length })] : []),
          ])
        : all === 0
          ? []
          : [list([say("label.figures_not_listed")])];
    const [first, ...rest] = words.counted;
    // An input left out whole is among no inputs, so the reader is told that there is nothing to look it up in.
    const isLeftOutWhole = !inputs.some(({ name }) => name === input);
    return item(
      say("label.figures_of", { input }),
      listed([
        ...(isLeftOutWhole ? [say("label.figures_input_left_out")] : []),
        ...(first === undefined
          ? isLeftOutWhole
            ? []
            : [say("label.figures_none_counted")]
          : [
              item(
                first,
                some(
                  count,
                  counted.map((figure) => figureLine(say, say("label.figure_told", toldWords(say, figure)), figure)),
                ),
              ),
              ...rest,
            ]),
        ...words.leftOut.map((line) =>
          item(
            line,
            some(
              leftOut.count,
              leftOut.listed.map((figure) => {
                const why = say(
                  inPeriod(figure.why) ? `left_out_of_period.${figure.why}` : `figure_left_out.${figure.why}`,
                );
                return figureLine(say, say("label.figure_left_out", { ...toldWords(say, figure), why }), figure);
              }),
            ),
          ),
        ),
        ...(chosen === null
          ? []
          : [item(say("label.figures_own_choice"), listed([...chosenWords(say, chosen), ...namedWords(say, chosen)]))]),
      ]),
    );
  });
}

/** A recipe's withdrawn money facts, and that it was given transfers between funds. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
function moneyLines(say: Say, { moneyFacts }: Extract<CaseCalculation, { workbook: null }>): readonly string[] {
  if (moneyFacts === null) return [];
  const { withdrawn, transfers } = moneyFacts;
  return [say("label.money_withdrawn", { count: withdrawn }), ...(transfers ? [say("label.money_transfers")] : [])];
}

/** What a recipe was worked out by and came to, step by step. */
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
function recipeLines(say: Say, one: Extract<CaseCalculation, { workbook: null }>): readonly (string | Item)[] {
  const { recipe, settings, results, resultKey, method } = one;
  const { calendar, identifiers, weekBegins, fiscalYears = [] } = settings;
  const { output } = results;
  const office = calendar?.office ?? null;
  return [
    say("label.recipe", { recipe: canonicalJson(recipe as unknown as JsonValue) }),
    ...(calendar === null
      ? []
      : [
          item(
            say("label.calendar", {
              office: office === null ? say("label.not_stated") : typeof office === "string" ? office : office.venue,
            }),
            listed([
              say("label.calendar_weekend", {
                days: calendar.weekend.map((day) => say(`weekday.${day}`)).join(", ") || say("label.none"),
              }),
              ...calendar.years.map(({ year, closed }) =>
                say("label.calendar_year", { year, days: closed.join(", ") || say("label.none") }),
              ),
            ]),
          ),
        ]),
    ...(weekBegins === undefined
      ? []
      : [
          weekBegins === null
            ? say("label.week_untold")
            : say("label.week_begins", { day: say(`weekday.${weekBegins}`) }),
        ]),
    ...fiscalYears.map(({ body, start }) => {
      const of = bodyWords(say, body);
      return start === null
        ? say("label.fiscal_year_untold", { body: of })
        : say("label.fiscal_year", { body: of, start });
    }),
    ...identifiers.map(({ space, version, sha256 }) =>
      sha256 === null
        ? say("label.identifiers_not_included", { space, version })
        : say("label.identifiers", { space, version, sha256 }),
    ),
    item(
      say("label.results", { results: outputWords(say, output) }),
      output.is === "table"
        ? listed(
            output.rows.map((row, place) =>
              say("label.table_row", { number: place + 1, cells: row.map((cell) => cellWords(say, cell)).join("; ") }),
            ),
          )
        : [],
    ),
    ...figureLines(say, one),
    ...moneyLines(say, one),
    say("label.undetermined_rows", { count: results.undeterminedRows }),
    ...results.steps.map(({ step, op, inputRows, output: made, apart, leftOut = [] }) =>
      item(
        inputRows === null
          ? say("label.step", { step, op, output: outputWords(say, made) })
          : say("label.step_over", { step, op, count: inputRows, output: outputWords(say, made) }),
        listed([
          ...apart.map(({ why, side, rows }) =>
            say(side === null ? "label.step_apart" : "label.step_apart_side", {
              count: rows,
              why: say(`uncounted.${why}`),
              ...(side === null ? {} : { side }),
            }),
          ),
          ...leftOut.map(({ why, rows }) =>
            say("label.step_left_out", { count: rows, why: say(`left_out_of_period.${why}`) }),
          ),
        ]),
      ),
    ),
    say("label.result_key", { key: resultKey, method }),
  ];
}

/** A workbook as it is disclosed: its file, what its cells are tied to, what it holds, and what recomputing it found. */
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
function workbookLines(
  say: Say,
  {
    copy,
    original,
    nothingToClean,
    bindings,
    results,
    recompute,
    checks,
  }: Extract<CaseCalculation, { recipe: null }>["workbook"],
): readonly string[] {
  return [
    ...(nothingToClean
      ? [say("workbook.nothing_to_clean", { copy })]
      : [say("label.workbook", { copy }), say("label.workbook_original", { original })]),
    // canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
    ...bindings.map(({ sheet, range, input, inputRange, agreed }) =>
      [
        inputRange === null
          ? say("binding.figure", { sheet, range, input })
          : say("binding.table", { sheet, range, input, input_range: inputRange }),
        say(agreed ? "binding.agreed" : "binding.differed"),
      ].join(" "),
    ),
    ...results.map((result) => say("label.workbook_result", result)),
    ...("why" in recompute
      ? [
          say("recompute.not_recomputed_here", {
            at: momentWords(say, recompute.at),
            why: say(`recompute.${recompute.why}`),
          }),
        ]
      : [
          say(`recompute.${recompute.outcome}`, {
            at: momentWords(say, recompute.at),
            name: recompute.engine.name,
            version: recompute.engine.version,
          }),
          recompute.engine.agreement === null
            ? say("recompute.not_measured")
            : say("recompute.agreement", {
                cells: recompute.engine.agreement.cells,
                workbooks: recompute.engine.agreement.workbooks,
                measured_on: recompute.engine.agreement.measuredOn,
              }),
        ]),
    say("recompute.open_anywhere"),
    ...(checks.length === 0
      ? [say("second_check.none")]
      : checks.map(({ outcome, at }) => say(`second_check.${outcome}`, { at: momentWords(say, at) }))),
  ];
}

/** What its author wrote of how it was worked out: its own words, which no sentence of the case may rest on. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
function noteLines(say: Say, { methodNote }: CaseCalculation): readonly string[] {
  if (methodNote === null) return [say("label.method_note_none")];
  if (typeof methodNote === "string") return [say("label.method_note", { note: methodNote })];
  const { purpose, sources, steps, limitations } = methodNote;
  return [
    say("label.method_note_purpose", { purpose }),
    say("label.method_note_sources", { sources }),
    say("label.method_note_steps", { steps }),
    say("label.method_note_limitations", { limitations }),
  ];
}

function calculations(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  return doc.calculations.flatMap((one) => [
    heading(say("label.calculation", { calculation: one.calculation })),
    list([
      say("label.calculation_question", { question: one.question }),
      say(`kind.${one.kind ?? "none"}`),
      ...termsWords(say, one),
      ...namedWords(say, one.terms.figures),
      ...noteLines(say, one),
      ...one.inputs.map((given) => {
        const { name, sha256, figure, readFrom, people, carried } = given;
        const inText = (given.is === "figure" && given.carried === true ? given.inText : undefined) ?? {};
        return item(
          sha256 === null ? say("label.input_not_included", { name }) : say("label.input", { name, sha256 }),
          [
            list([
              ...(figure === null ? [] : [say("label.input_figure", { figure: figureWords(say, figure) })]),
              ...(figure?.asRead === undefined ? [] : [say("label.input_as_read", { text: figure.asRead })]),
              ...enteredWords(say, inText),
              say("label.input_read_from", { documents: teller.documents(readFrom) }),
              ...(people ? [say("label.input_people")] : []),
              ...(carried === true
                ? []
                : [say("input.not_carried", { document: teller.document(carried.notCarried) })]),
            ]),
          ],
        );
      }),
      ...(one.recipe === null ? workbookLines(say, one.workbook) : recipeLines(say, one)),
      // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
      ...(one.countsUnfound === true ? [say("label.calculation_counts_unfound")] : []),
      // canon:s6dgdk — Checks other parts assign to publication run with these
      one.recipe === null ? say(`workbook.${one.recomputed}`) : say(`recomputed.${one.recomputed}`),
      ...(one.disclosed === null ? [] : [say("label.disclosed", { disclosure: one.disclosed })]),
    ]),
  ]);
}

/** Each lane under its own heading, one after the other. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
function timeline(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  const lane = (items: readonly TimelineItem[]): readonly Block[] =>
    orEmpty(
      say,
      listed(
        items.map(({ when, what, source }) =>
          item(say("label.when", { when: whenWords(say, when), what }), [
            list([
              say("label.item_source", {
                source: source === "team_record" ? say("label.team_record") : teller.document(source.material),
              }),
            ]),
          ]),
        ),
      ),
    );
  if (doc.timeline.theyDid.length + doc.timeline.weDid.length === 0) return [];
  return [
    heading(say("timeline.they_did")),
    ...lane(doc.timeline.theyDid),
    heading(say("timeline.we_did")),
    ...lane(doc.timeline.weDid),
  ];
}

// canon:mdzrps — A published case's record of actions holds the team's outward acts only
const actions = ({ doc, say }: Teller): readonly Block[] =>
  listed(
    doc.actions.map((act) =>
      item(
        say("label.when", { when: whenWords(say, act.when), what: say(`action.${act.is}`, { what: act.what }) }),
        "reason" in act && act.reason !== null ? [list([say("action.reason", { reason: act.reason })])] : [],
      ),
    ),
  );

export const countsWords = (say: Say, level: LevelSearched): string =>
  say("searched.counts", {
    subjects: level.subjects,
    looked: level.looked,
    never_looked: level.neverLooked,
    undetermined: level.undetermined,
    unidentified: level.unidentified,
    last_looked: level.lastLooked === null ? say("label.undetermined") : momentWords(say, level.lastLooked),
  });

const LEVELS: readonly SearchLevel[] = ["meaning", "content", "documents", "internet"];

// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
function searched({ doc, say }: Teller): readonly Block[] {
  const { at, levels, looks } = doc.searched;
  return [
    paragraph(say("label.searched_at", { at: momentWords(say, at) })),
    list(
      LEVELS.map((level) =>
        say("label.level", {
          level: say(`level.${level}`),
          outcome: say(`searched.${levels[level].outcome}`),
          counts: countsWords(say, levels[level]),
        }),
      ),
    ),
    heading(say("label.looks")),
    ...orEmpty(
      say,
      listed(
        looks.map((look) =>
          say("label.look", {
            level: say(`level.${look.level}`),
            at: momentWords(say, look.at),
            asked: look.asked,
            outcome: look.outcome,
          }),
        ),
      ),
    ),
  ];
}

/** The acknowledgment, then each statement in force with its reasons, then why teams declare bias. */
// canon:4vszy2 — The published page shows "The lens this case was produced under"
// canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
function lens(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  const { sets, statements, fingerprint, pinsNotAdopted } = doc.lens;
  return [
    heading(say("statement.acknowledgment")),
    ...teller.statement("acknowledgment"),
    heading(say("label.sets")),
    // canon:wha162 — A case published with nothing adopted says "no manifest was in force"
    ...(sets.length === 0
      ? [paragraph(say("lens.none_in_force"))]
      : [
          list(
            sets.map(({ set, revision, scope }) =>
              say("label.set", { set, revision, scope: say(`label.scope_${scope}`) }),
            ),
          ),
          ...(statements.length === 0 ? [paragraph(say("lens.no_statement"))] : []),
        ]),
    ...listed(
      statements.map((one) =>
        item(say("label.statement", { statement: one.id, kind: say(`lens.${one.kind}`) }), [
          list([
            say("label.statement_subject", { subject: one.subject }),
            say("label.statement_text", { text: one.text }),
            say("label.justification", { justification: one.justification }),
            ...one.citations.map((citation) => say("label.citation", { citation })),
            // canon:6n229v — The printed evidence cites only public material and counts what is withheld
            say("lens.citations_withheld", { count: one.withheld }),
          ]),
        ]),
      ),
    ),
    ...(sets.length === 0 ? [] : [paragraph(say("label.lens_fingerprint", { sha256: fingerprint }))]),
    // canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
    ...pinsNotAdopted.map(({ set, revision, scope, state }) =>
      paragraph(
        say("lens.pins_not_adopted", {
          set,
          revision,
          scope: say(`label.scope_${scope}`),
          state: say(`label.state_${state}`),
        }),
      ),
    ),
    // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
    paragraph(say("lens.why_teams_declare")),
    paragraph(say("lens.this_team_declares")),
  ];
}

/** By which word a contradiction's standing is said. A finding doesn't rest on a rule by which an act is judged on it, nor on
 *  an event of the timeline, so of a record not shown that disagrees with how such a rule stood, or with when such an event
 *  was, the text says that. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export const standingWord = (standing: DisclosedContradiction["standing"], at: Cite) =>
  standing === "not_shown" && at.to === "determination"
    ? ("contradiction.rule_not_shown" as const)
    : standing === "not_shown" && at.to === "timeline"
      ? ("contradiction.event_not_shown" as const)
      : (`contradiction.${standing}` as const);
/** What is said beside an amount that the words cited for it, or for the figure it rests on, were found not to have. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const notInText = (say: Say, side: CarriedSide): readonly string[] =>
  side.notInText === true
    ? [say("contradiction.not_in_text")]
    : side.beneathNotInText === true
      ? [say("contradiction.not_in_text_beneath")]
      : [];

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
function contradictions(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  const disclosed = listed(
    doc.contradictions.map(({ findings: bearing, standing, sides, acknowledged, publisherSays }, place) => {
      const [one, other] = [sides[0], sides[1] ?? null];
      const told = item(
        say("label.contradiction", {
          number: place + 1,
          findings: bearing.map((key) => say("part.finding", { finding: key })).join("; ") || say("label.none"),
        }),
        [
          list([
            say(standingWord(standing, one.at)),
            say("label.side", { at: teller.cite(one.at), says: one.says }),
            ...notInText(say, one),
            ...(other === null
              ? []
              : [
                  ...("notCarried" in other
                    ? [say("contradiction.not_carried")]
                    : [
                        say("label.other_side", { at: teller.cite(other.at), says: other.says }),
                        ...notInText(say, other),
                      ]),
                ]),
            say("label.acknowledged", {
              credit: creditWords(say, acknowledged.by),
              at: momentWords(say, acknowledged.at),
            }),
            ...(publisherSays === null ? [] : [say("label.publisher_says", { words: publisherSays })]),
          ]),
        ],
      );
      // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
      return standing === "not_shown" ? { ...told, highlighted: true } : told;
    }),
  );
  // With none disclosed, how far was looked is as much to be said.
  // canon:g2hjvc — The disclosure reaches one level, and says so
  const beneath = beneathNames(teller);
  return [
    paragraph(say("contradiction.one_level")),
    ...(beneath.length === 0 ? [] : [paragraph(say("contradiction.beneath", { findings: beneath.join("; ") }))]),
    ...orEmpty(say, disclosed),
  ];
}

// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
function people(teller: Teller): readonly Block[] {
  const { doc, say } = teller;
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  const facts = doc.personFacts ?? [];
  return [
    ...listed(
      doc.people.map(({ name, title, basis, beside, cites }) => {
        const under = [
          ...(cites.length === 0 ? [] : [teller.cites(cites)]),
          // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
          ...(beside === undefined ? [] : [say("label.person_beside", { why: beside })]),
        ];
        return item(
          say("label.person", { name: [name, title].filter(Boolean).join(", "), basis: say(`person.${basis}`) }),
          under.length === 0 ? [] : [list(under)],
        );
      }),
    ),
    ...(facts.length === 0 ? [] : [paragraph(say("label.person_facts"))]),
    ...listed(
      facts.map(({ fact, why, cites }) =>
        item(say("label.person_fact", { fact, why }), [list([teller.cites(cites, "label.matters_to")])]),
      ),
    ),
  ];
}

/** One who signs attests to having no undeclared tie, and the ties disclosed stand beside; a contributor who does not
 *  sign is listed for the ties alone, and one listed for none is said to be. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
function ties({ doc, say }: Teller): readonly Block[] {
  return listed(
    doc.ties.flatMap(({ by, at: attested, signs, ties: all }) => {
      const credit = creditWords(say, by);
      const at = momentWords(say, attested);
      return [
        ...(signs ? [say("ties.none_undeclared", { credit, at })] : []),
        ...all.map((tie) => say("ties.disclosed", { credit, at, tie })),
        ...(!signs && all.length === 0 ? [say("ties.none_listed", { credit, at })] : []),
      ];
    }),
  );
}

// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
function strengths({ doc, say }: Teller): readonly Block[] {
  return [
    paragraph(say("strength.two_never_one")),
    list([say("label.meaning_capture"), say("label.meaning_connection"), say("label.meaning_testimony")]),
    paragraph(say("label.not_combined")),
    ...listed(
      doc.findings.map(({ key, strength }) =>
        item(say("label.finding", { finding: key }), [list([strengthWords(say, strength)])]),
      ),
    ),
  ];
}

// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
function thinking({ doc, say }: Teller): readonly Block[] {
  if (doc.thinking.length === 0) return [];
  return [
    paragraph(say("thinking.never_relied_on")),
    list(
      doc.thinking.map((one) => {
        if (one.is === "withheld") return say(`label.thinking_withheld_${one.for}`);
        if (one.is === "question") return say("label.thinking_question", { text: one.text });
        const { is, text, why, by, at } = one;
        return item(
          say(`label.thinking_${is}`, { credit: creditWords(say, by), at: momentWords(say, at), text }),
          listed([
            // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
            typeof why === "object" && why !== null
              ? say("label.thinking_why_left_out")
              : say("label.thinking_why", { why: why ?? say("label.not_stated") }),
          ]),
        );
      }),
    ),
  ];
}

const comments = ({ doc, say }: Teller): readonly Block[] =>
  listed(
    doc.comments.map(({ by, at, text }) =>
      say("label.comment", { credit: creditWords(say, by), at: momentWords(say, at), text }),
    ),
  );

const relatedWork = ({ doc, say }: Teller): readonly Block[] =>
  listed(doc.relatedWork.map(({ team, title, address }) => say("label.related", { team, title, address })));

const SECTIONS: Readonly<Record<EditionSection, (teller: Teller, keys: readonly SshPublicKey[]) => readonly Block[]>> =
  {
    what_changed: whatChanged,
    claims,
    account,
    about,
    stakes,
    left_out: leftOut,
    findings,
    accepted_work: acceptedWork,
    determinations,
    outcomes,
    materials,
    calculations,
    timeline,
    actions,
    searched,
    lens,
    contradictions,
    people,
    ties,
    strength: strengths,
    thinking,
    comments,
    related_work: relatedWork,
    // canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
    method: ({ doc }) => gradingMethodText(doc.method.grading).split("\n").map(paragraph),
    how_to_check: ({ doc, say }, keys) => [
      list([
        say("label.check_fingerprints"),
        say("label.check_signatures"),
        say("label.check_passages"),
        say("label.check_calculations"),
        say("label.check_grades"),
        say("label.check_program", { address: doc.team.address }),
      ]),
      ...listed(keys.map((key) => say("label.key", { line: keyLine(key) }))),
      paragraph(say("check.what_it_shows")),
    ],
  };

/** The sections of a case in their order, all but those left out, each saying so where it holds nothing. Each is
 *  composed as it is asked for, so whoever stops at one composes no more. */
export function* sectionsOf(
  doc: CaseDocument,
  say: Say,
  without: readonly EditionSection[],
  keys: readonly SshPublicKey[] = [],
): Generator<Section, void> {
  const teller = new Teller(doc, say);
  // A first edition has nothing before it, but what its facts state all the same is shown and not dropped.
  const changed = doc.edition > 1 || doc.previous !== null || doc.statements.what_changed.length > 0;
  for (const section of EDITION_SECTIONS)
    if (!without.includes(section) && (section !== "what_changed" || changed))
      yield { section, heading: say(`section.${section}`), blocks: orEmpty(say, SECTIONS[section](teller, keys)) };
}
