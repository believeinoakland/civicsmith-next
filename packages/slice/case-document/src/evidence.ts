// What each cite of a case holds, read from the document alone.

import type { Figure, Undetermined } from "@civicsmith/found-calc";
import type { OutcomeKind, WordsRead } from "@civicsmith/found-rule-questions";
import type { Id, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type AcceptedWork,
  type CaseCalculation,
  type CaseLeg,
  type ChainFinding,
  type CitedEdition,
  type Material,
  moneyWords,
  type OutcomeTold,
  officeTexts,
  thingsUnnamed,
} from "@civicsmith/slice-case-facts";
import { type Say, sayIn } from "@civicsmith/slice-case-words";
import type {
  CaseDetermination,
  CaseDocument,
  CaseOutcome,
  CaseRule,
  Cite,
  DeterminedOn,
  Evidence,
  JudgedRef,
  NormJudged,
  RulesLeftOut,
  SentenceEvidence,
  TextHeld,
} from "../contract.ts";
import {
  amountsOf,
  cellWords,
  chosenIn,
  countsWords,
  creditWords,
  dueWords,
  excusedWords,
  figureCounts,
  figureIn,
  figureWords,
  notInText,
  standingWord,
  strengthWords,
  whenWords,
} from "./content.ts";
import { cureStands, fellShort, officeCalled, statesNotFollowed } from "./determinations.ts";
import { capturesOf, listsOf, rowsOf } from "./facts.ts";
import { cameOfWords, partLine } from "./rules.ts";

const texts = (...all: readonly (string | null)[]): Evidence => ({
  texts: all.filter((one) => one !== null),
  claim: null,
  role: null,
});
/** What a member wrote, beside what else is stated there. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
const wordsOf = (theirs: readonly (string | null)[], ...all: readonly (string | null)[]): Evidence => ({
  ...texts(...all),
  membersWords: theirs.filter((one) => one !== null),
});
/** What only asks, so that it shows a sentence that says that it was asked, and no other (`asked` of `Evidence`). */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
const asking = (asked: readonly string[]): Pick<Evidence, "asked"> => (asked.length === 0 ? {} : { asked });

/** A figure as it is printed and, where that says more than its amount, the amount by itself, so that a share rounded to
 *  its last place is still read as a share. */
const figureTexts = (say: Say, figure: Figure | Undetermined): readonly string[] => [
  ...new Set([figureWords(say, figure), ...("undetermined" in figure ? [] : amountsOf(figure))]),
];

/** What a calculation was given as figures, as they are printed: a result set beside one says nothing without it. */
const givenTexts = (say: Say, { inputs }: CaseCalculation): readonly string[] =>
  inputs.flatMap(({ figure }) => (figure === null ? [] : figureTexts(say, figure)));

/** How many figures counted and how many were left out, how many rows were set aside, how many each step left out of the periods asked for and why, and how many money facts
 *  were left out, where any were, and that transfers between funds were counted. With none there is no amount to hold, and a bare zero would bear out any other. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:rwz6hm — A coarser figure is never turned into finer ones
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
const asideTexts = (say: Say, { results, moneyFacts, figures = [] }: CaseCalculation & { readonly workbook: null }) => [
  ...figures.flatMap((one) => Object.values(figureCounts(say, one)).flat()),
  ...(results.undeterminedRows === 0 ? [] : [say("label.undetermined_rows", { count: results.undeterminedRows })]),
  ...results.steps.flatMap(({ leftOut = [] }) =>
    leftOut.map(({ why, rows }) => say("label.step_left_out", { count: rows, why: say(`left_out_of_period.${why}`) })),
  ),
  ...(moneyFacts === null || moneyFacts.withdrawn === 0
    ? []
    : [say("label.money_withdrawn", { count: moneyFacts.withdrawn })]),
  ...(moneyFacts?.transfers === true ? [say("label.money_transfers")] : []),
];

/** What a calculation came to, as it is printed: a figure with its unit, the two it was taken from where it is a ratio, a
 *  table cell by cell under its column's unit, and a workbook's cells as the file holds them. */
function resultTexts(say: Say, calculation: CaseCalculation): readonly string[] {
  if (calculation.recipe === null) return calculation.workbook.results.map(({ value }) => value);
  const { output } = calculation.results;
  switch (output.is) {
    case "figure":
      return figureTexts(say, output.figure);
    case "ratio":
      return [output.value, output.numerator, output.denominator].flatMap((one) => figureTexts(say, one));
    case "comparison":
      return [say(`comparison.${output.stands}`)];
    case "undetermined":
      return [figureWords(say, { undetermined: true, why: output.why })];
    case "table":
      return output.rows.flatMap((row) => row.flatMap((cell, place) => cellTexts(say, cell, output.fields[place])));
  }
}

/** A cell with the unit or currency its column is read in where the cell states none of its own. */
function cellTexts(
  say: Say,
  cell: JsonValue,
  field: { readonly unit?: string; readonly currency?: string } | undefined,
) {
  const figure = figureIn(cell);
  if (figure !== null) return figureTexts(say, figure);
  const words = cellWords(say, cell);
  if (words === "") return [];
  if (!/^-?\d[\d,.]*$/.test(words)) return [words];
  if (field?.unit === "percent") return [`${words}%`];
  const amount = field?.currency === undefined ? words : moneyWords(words, field.currency);
  return [field?.unit === undefined ? amount : `${amount} ${field.unit}`];
}

/** An edition's number with what it numbers, so that it bears out no amount. */
const editionNumber = (edition: number): string => `edition ${edition}`;

const editionTexts = (say: Say, edition: CitedEdition): readonly string[] => [
  edition.address,
  strengthWords(say, edition.strength),
];

/** All that is stated of an edition the team published, by its case and number. */
const publishedTexts = (say: Say, of: { readonly case: string; readonly edition: number }, published: CitedEdition) => [
  of.case,
  editionNumber(of.edition),
  ...editionTexts(say, published),
];

/** All that is stated of another team's work this team accepted. */
const acceptedTexts = (say: Say, accepted: AcceptedWork): readonly string[] => [
  accepted.team,
  accepted.case,
  editionNumber(accepted.edition),
  say(`accepted.${accepted.recreated}`),
  ...accepted.missing,
  say(accepted.shownTheirs ? "accepted.shown_theirs" : "accepted.not_shown_theirs"),
  ...accepted.unconfirmed,
  creditWords(say, accepted.accepted.by),
  accepted.accepted.at,
  accepted.accepted.reason,
  ...accepted.openIssues,
  ...editionTexts(say, accepted),
];

/** One finding a determination rests on, with all that is stated of it. */
function determinedOnTexts(
  say: Say,
  chain: ReadonlyMap<string, ChainFinding>,
  on: DeterminedOn,
): readonly (string | null)[] {
  if (on.from === "this_case") return [chain.get(on.finding)?.claim ?? null];
  if (on.from === "published") return [on.finding, on.claim, ...publishedTexts(say, on, on.published)];
  const { finding, claim, accepted, stake, publishedOn } = on;
  return [
    finding,
    claim,
    ...acceptedTexts(say, accepted),
    typeof stake === "string" ? say(`determination.their_stake_${stake}`) : stake.says,
    publishedOn,
  ];
}

/** The words of every passage that a rule gives of documents, but for what a machine read and nobody checked: as it
 *  counts for nothing in the outcome, it bears out no sentence. */
const readIn = (rule: OutcomeTold): readonly WordsRead<Sha256Hex>[] => passagesOf(rule).filter(isRead);
const isRead = ({ text }: WordsRead<Sha256Hex>): boolean => text !== "machine";
/** The same of what shows an act undone, and its day. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
const readOf = (one: CaseOutcome): readonly WordsRead<Sha256Hex>[] =>
  one.is === "undone" ? [one.shows, one.dated].filter(isRead) : [];
const passagesOf = (rule: OutcomeTold): readonly WordsRead<Sha256Hex>[] => [
  ...rule.answers.flatMap(({ laid, looks, keeper }) => [
    ...[...laid, ...keeper].flatMap(({ of, shows, day, votes, elsewhere, sums }) => [
      shows,
      ...(day === null ? [] : [day]),
      ...(votes === null ? [] : [votes.inFavor, votes.against, ...(votes.present === null ? [] : [votes.present])]),
      ...elsewhere,
      ...(sums === null ? [] : sums.each.map(({ read }) => read)),
      ...of.marks,
    ]),
    ...looks.flatMap(({ listed, held, terms }) => [
      ...terms.map(({ read }) => read),
      ...listed.flatMap(({ of, days, year }) => [
        ...days.map(({ read }) => read),
        ...(year === null ? [] : [year]),
        ...of.marks,
      ]),
      ...held.flatMap(({ of, named }) => [...named, ...of.marks]),
    ]),
  ]),
  ...rule.by.actShownBy,
  ...rule.by.dated.map(({ read }) => read),
];

type DayOf = { readonly document: Sha256Hex; readonly day: string };
/** The day that each document gives itself by words read in it, as the case states it: of an act undone, and of a document
 *  laid before a question. The words may write it in a form that no sentence's date is read from ("this 14th day of
 *  December, 2026"); that they give this day is held to them by the reader of a rule's days (`checkStated` of
 *  `slice/case-judging`). One that a machine alone read isn't among them. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8ghvb1 — Undetermined is a first-class answer
const dayUndone = (one: CaseOutcome): readonly DayOf[] =>
  one.is === "undone" && isRead(one.dated) ? [{ document: one.dated.passage.document, day: one.on }] : [];
function daysLaid({ answers, by }: OutcomeTold): readonly DayOf[] {
  const given = new Set(by.dated.flatMap(({ document, read }) => (isRead(read) ? [document] : [])));
  return answers
    .flatMap(({ laid, keeper, looks }) => [
      ...[...laid, ...keeper].map(({ of }) => of),
      ...looks.flatMap(({ listed, held }) => [...listed, ...held].map(({ of }) => of)),
    ])
    .flatMap(({ document, dated }) => (dated !== null && given.has(document) ? [{ document, day: dated }] : []));
}

/** All that is stated of a rule set beside an act. A document left out is named with a member's words, which show
 *  nothing; and so does what the rule's list asks (`askedOf`). */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function ruleTexts(say: Say, rule: CaseRule): readonly (string | null)[] {
  const { norm, title, citedAs, portion, words, inForce, binding, rows, open } = rule;
  return [
    norm,
    title,
    citedAs,
    portion,
    words,
    say(`force.${inForce.answer}`, { because: inForce.because }),
    say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
    ...rows.flatMap(({ requires, did }) => [requires, did === null ? say("determination.done_not_shown") : did.says]),
    // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
    ...(open?.says.map((one) => one.says) ?? []),
    ...("none" in rule
      ? rule.none === "overridden"
        ? rule.overriddenBy
        : []
      : [
          rule.says,
          rule.before === undefined ? null : say(`rule.before.${rule.before.reads}`, { edition: rule.before.edition }),
          ...rule.questions.flatMap(({ quotes }) => quotes),
          ...readIn(rule).map((one) => one.words),
        ]),
  ];
}

/** What is asked by a determination, in words that say nothing of what happened: the questions that an unclear outcome
 *  leaves open, and those of a rule's list with the ways in which one may be read. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
const askedOf = ({ norms, rules = [] }: CaseDetermination): readonly string[] => [
  ...norms.flatMap(({ questions }) => questions),
  ...rules.flatMap((rule) => ("none" in rule ? [] : rule.questions.flatMap(({ asks, ways }) => [asks, ...ways]))),
];

/** What a determination is called by a rule, or nothing where it is called neither. */
// canon:16nmcn — Determination
const CALLED: Readonly<Record<OutcomeKind, readonly NormJudged["outcome"][]>> = {
  followed: ["compliant"],
  not_followed: ["noncompliant"],
  undetermined: ["unclear"],
  asked_nothing: [],
  no_measure: [],
};

/** All that is stated of a determination: the act and who acted, what it rests on, each rule with what is stated of it,
 *  why the act fell short and what came of it, what was left out though it points the other way, and who set it beside
 *  the rules and when; and what it is called, by which
 *  a sentence is refused that says otherwise. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
function determinationTexts(
  say: Say,
  chain: ReadonlyMap<string, ChainFinding>,
  one: CaseDetermination,
  leftOut: RulesLeftOut["named"],
  came: readonly string[],
): Evidence {
  const { act, rests, norms, rules, cause, effect, by, at } = one;
  const short = rules === undefined ? fellShort(norms) : statesNotFollowed(rules);
  const held = texts(
    one.determination,
    act.what,
    officeCalled(act),
    whenWords(say, act.when),
    ...thingsUnnamed(act.named),
    ...act.actedBy,
    ...rests.flatMap((on) => determinedOnTexts(say, chain, on)),
    ...norms.flatMap(({ norm, title, citedAs, portion, inForce, binding, outcome, asked, done }) => [
      norm,
      title,
      citedAs,
      portion,
      say(`determination.${outcome}`),
      say(`force.${inForce.answer}`, { because: inForce.because }),
      say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
      asked.says,
      done === null ? say("determination.done_not_shown") : done.says,
    ]),
    ...(rules ?? []).flatMap((rule) => ruleTexts(say, rule)),
    cause !== "not_established" ? cause.says : short ? say("determination.cause_not_established") : null,
    effect ? effect.says : null,
    ...came,
    effect === null && short && came.length === 0 ? say("determination.effect_not_stated") : null,
    ...leftOut.flatMap(({ norm, title, citedAs, portion, part }) => [
      norm,
      title,
      citedAs,
      portion,
      partLine(say, part),
      say("rule.left_out_against", { cited_as: citedAs }),
    ]),
    creditWords(say, by),
    at,
  );
  const called = (rules ?? []).flatMap((rule) => ("none" in rule ? [] : CALLED[rule.worked.states.is]));
  const asks = askedOf(one);
  // That nothing the team holds settles a rule's words is the team's word alone, which no program finds in its record.
  const unsettled = (rules ?? []).flatMap(({ open }) =>
    open === undefined || open.unsettledOn === null ? [] : [say("rule.open.unsettled", { day: open.unsettledOn })],
  );
  return {
    ...held,
    determined: rules === undefined ? norms.map(({ outcome }) => outcome) : called,
    ...(asks.length + unsettled.length === 0 ? {} : { membersWords: [...asks, ...unsettled] }),
    ...asking(asks),
  };
}

/** All that is stated of an outcome, and of a harm addressed or a cure, each act judged, the norm and what was found.
 *  */
function outcomeTexts(say: Say, document: CaseDocument, one: CaseOutcome): Evidence {
  const judged = ({ determination, norm }: JudgedRef): readonly (string | null)[] => {
    const made = document.determinations[determination];
    if (made === undefined) return [];
    const rule = made.rules?.[norm];
    const by = made.norms[norm];
    return [
      made.act.what,
      officeCalled(made.act),
      whenWords(say, made.act.when),
      ...(rule === undefined
        ? []
        : [
            ...[rule.norm, rule.title, rule.citedAs, rule.portion, "none" in rule ? null : rule.says],
            "none" in rule ? null : partLine(say, rule.part),
          ]),
      ...(by === undefined ? [] : [by.norm, by.title, by.citedAs, by.portion, say(`determination.${by.outcome}`)]),
    ];
  };
  const told = [one.on, one.says, creditWords(say, one.carriedBy), one.carriedAt];
  if (one.is === "success") return texts(one.success, ...told);
  if (one.is === "cure")
    return texts(
      ...told,
      ...judged(one.breach),
      ...judged(one.curedBy),
      cureStands(document, one) === "after" ? null : say("outcome.order_not_shown"),
    );
  if (one.is === "undone")
    return texts(
      ...told,
      ...judged(one.breach),
      ...readOf(one).map(({ words }) => words),
      say("outcome.undone_by", { on: one.on }),
      say("outcome.undone_is_not"),
    );
  return texts(
    one.consequence,
    ...told,
    ...judged(one.breach),
    one.how === null ? null : say(`outcome.how.${one.how}`),
  );
}

export const caseEvidence = (document: CaseDocument): SentenceEvidence => {
  const { of, names } = reading(document);
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  return { of, names: [...titleNames(document, of), ...names] };
};

/** The names of the title that any sentence may use: the title itself, which is held to its evidence; and of one in which
 *  every longer word begins with a capital, so that no name can be told in it, each run of words that stand there. */
function titleNames({ title, findings }: CaseDocument, of: SentenceEvidence["of"]): readonly string[] {
  if (!isInCapitals(title)) return [title];
  const stands = new Set(
    findings
      .filter(({ role }) => role === "relied_on")
      .flatMap(({ key }) => of({ to: "finding", finding: key })?.texts ?? [])
      .flatMap((text) => text.toLowerCase().match(WORDS) ?? []),
  );
  return title.replace(WORDS, (word) => (stands.has(word.toLowerCase()) ? word : "\n")).split(/ *\n */);
}
const WORDS = /[\p{L}\p{M}\p{Nd}]+/gu;

/** Beneath how many findings of a text such a calculation is looked for, so that no line of findings is walked anew for
 *  each of its own; what only a deeper one has is told and not refused. */
const BENEATH_MAX = 200;

function reading(document: CaseDocument) {
  const say = sayIn(document.format);
  const lists = listsOf(document);
  const chain = new Map(document.chain.map((one) => [one.key, one]));
  const strengths = new Map(document.findings.map((one) => [one.key, one.strength]));
  const quoted = new Map<Sha256Hex, string[]>();
  for (const { legs } of document.chain)
    for (const leg of legs)
      if ("passages" in leg)
        for (const passage of leg.passages) {
          const held = quoted.get(passage.capture);
          if (held === undefined) quoted.set(passage.capture, [passage.quoted]);
          else held.push(passage.quoted);
        }
  const told = document.determinations
    .flatMap(({ rules = [] }) => rules)
    .flatMap((rule) => ("none" in rule ? [] : [rule]));
  const reads = [
    ...[...told.flatMap(readIn), ...document.outcomes.flatMap(readOf)].map(({ passage, words }) => ({
      document: passage.document,
      words,
    })),
    ...[...told.flatMap(daysLaid), ...document.outcomes.flatMap(dayUndone)].map(({ document: its, day }) => ({
      document: its,
      words: day,
    })),
  ];
  for (const { document: its, words } of reads) {
    const held = quoted.get(its);
    if (held === undefined) quoted.set(its, [words]);
    else held.push(words);
  }

  // Any number of legs may rest on one finding or one calculation. Each is given the same list, which whoever checks
  // sentences then reads once.
  const ofFindings = new Map<ChainFinding, Evidence>();
  /** What shows a finding's claim, which is what its legs state and the documents they are of say of themselves; and
   *  what a citation of it holds, the claim too: the checks hold that to the rest, so that a sentence may say it again. */
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  const findingShown = (finding: ChainFinding): Evidence => {
    const known = ofFindings.get(finding);
    if (known !== undefined) return known;
    const strength = strengths.get(finding.key);
    // Many legs may rest on one calculation, whose texts and documents are gathered once.
    const calculated = new Set<string>();
    const legs = finding.legs.filter(({ target }) => {
      if (target.kind !== "calculation") return true;
      const isFirst = !calculated.has(target.calculation);
      calculated.add(target.calculation);
      return isFirst;
    });
    const captures = new Set(legs.flatMap((leg) => capturesOf(lists, leg)));
    const unfound = legs.flatMap(({ target }) =>
      target.kind === "calculation" && isUnfound(target.calculation) ? (calculationSaid(target.calculation) ?? []) : [],
    );
    const made: Evidence = {
      texts: [
        ...legs.flatMap(legTexts),
        ...[...captures].flatMap((capture) => {
          const material = lists.materials.get(capture);
          return material === undefined ? [] : aboutTexts(material);
        }),
        ...(finding.againstOffice?.cause === "not_established" ? [say("office.cause_not_established")] : []),
        ...(strength === undefined ? [] : [strengthWords(say, strength)]),
      ],
      claim: claimOf(finding),
      role: null,
      // What is recommended is an opinion, and shows nothing.
      // canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
      membersWords: [
        ...officeTexts(
          finding.againstOffice === null ? null : { ...finding.againstOffice, recommendation: null },
        ).filter((one) => one !== null),
        ...unfound.flatMap(({ membersWords }) => membersWords),
      ],
      ...asking(unfound.flatMap(({ asked }) => asked)),
    };
    ofFindings.set(finding, made);
    return made;
  };
  const saidOf = new Map<ChainFinding, Evidence>();
  const findingTexts = (finding: ChainFinding): Evidence => {
    const known = saidOf.get(finding);
    if (known !== undefined) return known;
    const shown = findingShown(finding);
    const unfound = unfoundBeneath([finding.key]);
    const made = { ...shown, texts: [finding.claim, ...shown.texts], ...(unfound.length > 0 && { unfound }) };
    saidOf.set(finding, made);
    return made;
  };
  /** Whether a calculation counts a figure that wasn't found as entered in the words cited for it. */
  const isUnfound = (id: Id<"CALC">): boolean => lists.calculations.get(id)?.countsUnfound === true;
  type Said = Pick<Evidence, "texts" | "unfound"> & Required<Pick<Evidence, "membersWords" | "asked">>;
  const ofCalculations = new Map<string, Said>();
  /** What a calculation holds: what it was given and came to, and apart from that what a member wrote of it: what it works
   *  out, what it counts, out of what, and how that is defined. Where it counts a figure that wasn't found as entered,
   *  all of it rests on what a member entered, and none of it is a fact that the case shows. */
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  const calculationSaid = (id: Id<"CALC">) => {
    const known = ofCalculations.get(id);
    if (known !== undefined) return known;
    const calculation = lists.calculations.get(id);
    if (calculation === undefined) return null;
    const { question, terms } = calculation;
    const written = [question, terms.counts, terms.population, terms.definition].filter((said) => said !== null);
    const figures = figuresOf(calculation);
    const worked = [
      ...chosenIn(say, calculation),
      ...figures,
      ...(calculation.recipe === null ? [] : asideTexts(say, calculation)),
    ];
    const made: Said = isUnfound(id)
      ? { texts: [], membersWords: [...written, ...worked], asked: [question], unfound: figures }
      : { texts: worked, membersWords: written, asked: [question] };
    ofCalculations.set(id, made);
    return made;
  };
  /** What a calculation was given and came to. */
  const figuresOf = (calculation: CaseCalculation): readonly string[] => [
    ...givenTexts(say, calculation),
    ...resultTexts(say, calculation),
  ];
  /** What a member wrote of a calculation, which may show what they say of it themselves; but not where it counts a figure
   *  that wasn't found, whose number could be written there too. */
  const definedBy = (id: Id<"CALC">): readonly string[] =>
    isUnfound(id) ? [] : (calculationSaid(id)?.membersWords ?? []);
  /** The figures that the calculations beneath some findings were given and came to, of those that count one that wasn't
   *  found as entered. They show nothing: a number that stands there and in nothing else rests on what a member entered. */
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  const unfoundBeneath = (keys: readonly string[]): readonly string[] => {
    if (!countsAny) return [];
    const reached = new Set(keys);
    const most = reached.size + BENEATH_MAX;
    const rested = new Set<Id<"CALC">>();
    for (const key of reached) {
      const { entered, beneath } = restsOf(key);
      for (const one of entered) rested.add(one);
      // A set is walked with what is added to it meanwhile.
      for (const one of beneath) if (reached.size < most) reached.add(one);
    }
    return [...rested].flatMap((id) => {
      const calculation = lists.calculations.get(id);
      return calculation === undefined ? [] : figuresOf(calculation);
    });
  };
  const countsAny = document.calculations.some((one) => one.countsUnfound === true);
  type Rests = { readonly entered: ReadonlySet<Id<"CALC">>; readonly beneath: ReadonlySet<string> };
  const restsKnown = new Map<string, Rests>();
  /** Which of those calculations a finding's own legs name, and which findings of the case. */
  const restsOf = (key: string): Rests => {
    const known = restsKnown.get(key);
    if (known !== undefined) return known;
    const made = { entered: new Set<Id<"CALC">>(), beneath: new Set<string>() };
    for (const { target } of chain.get(key)?.legs ?? []) {
      if (target.kind === "calculation" && isUnfound(target.calculation)) made.entered.add(target.calculation);
      const beneath = target.kind === "inquiry" ? lists.answering.get(target.inquiry) : undefined;
      if (beneath !== undefined) made.beneath.add(beneath.key);
    }
    restsKnown.set(key, made);
    return made;
  };
  // Only a finding a project has concluded stands in a case, so its claim is one the record holds.
  // canon:enk06k — Only a concluded finding may be a member of a case
  const claimOf = (finding: ChainFinding): Evidence["claim"] => ({ text: finding.claim, adopted: true });
  /** Whether a finding rests on one of another edition, whose claim the case doesn't state: what only that shows, the
   *  case can't tell. */
  const isShownElsewhere = ({ legs }: ChainFinding): boolean =>
    legs.some((leg) => "published" in leg || "accepted" in leg);
  /** What a leg states of the thing it rests on; for a finding or a calculation of the case, what stands there. */
  const legTexts = (leg: CaseLeg): readonly string[] => {
    if ("passages" in leg) return leg.passages.map((passage) => passage.quoted);
    if ("published" in leg) return [leg.target.finding, ...publishedTexts(say, leg.target, leg.published)];
    if ("accepted" in leg) return [leg.target.finding, leg.target.imported, ...acceptedTexts(say, leg.accepted)];
    if ("standard" in leg) {
      const { title, madeBy, citedAs, access, binding, text } = leg.standard;
      const { norm, portion } = leg.target;
      return [
        norm,
        title,
        madeBy,
        citedAs,
        ...(portion === null ? [] : [portion]),
        say(`access.${access}`),
        say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
        ...(text === null ? [] : [text]),
      ];
    }
    if ("occurrence" in leg) {
      const { duty, owedBy, owedTo, due, forbidden, excused } = leg.occurrence;
      const spared = excusedWords(say, leg.occurrence);
      const dated = due === null ? dueWords(say, leg.occurrence) : whenWords(say, due);
      return [
        leg.target.occurrence,
        leg.target.obligation,
        duty,
        owedBy,
        ...(owedTo === null ? [] : [owedTo]),
        ...(forbidden
          ? [
              say("label.forbidden", { by: owedBy, duty }),
              forbidden.setOff,
              say("label.forbidden_set_off", { what: forbidden.setOff }),
            ]
          : []),
        ...(dated === null ? [] : [dated]),
        ...(spared === null ? [] : [spared]),
        ...(excused === undefined || excused.exception === null ? [] : [excused.exception]),
      ];
    }
    if ("connection" in leg) {
      const { from, to, relationship, asserted } = leg.connection;
      const { id, from: one, to: other, asOf, method } = leg.target;
      return [from, to, relationship, asserted.by, asserted.says, id, one, other, asOf, method];
    }
    if (leg.target.kind === "calculation") return calculationSaid(leg.target.calculation)?.texts ?? [];
    // The claim beneath is held to its own legs, so what rests on that finding may rest on it.
    const answering = lists.answering.get(leg.target.inquiry);
    const strength = answering === undefined ? undefined : strengths.get(answering.key);
    if (answering === undefined) return [];
    return [answering.claim, ...(strength === undefined ? [] : [strengthWords(say, strength)])];
  };
  /** What a document says of itself and how it came, without its own words. */
  const aboutTexts = (material: Material): readonly string[] => {
    const { author, source } = material;
    return texts(
      material.title,
      author !== null && "named" in author ? author.named : null,
      author !== null && "undetermined" in author ? ("day" in author ? author.day : author.asOf) : null,
      ...(source !== null && "named" in source
        ? [source.named, source.basis === "already_public" ? source.citation : null]
        : []),
      ...(source !== null && "receipts" in source ? source.receipts.map(({ day }) => day) : []),
      ...(source !== null && "knows" in source
        ? [source.reason, "words" in source.knows ? source.knows.words : say("source.knows_not_safe_to_say")]
        : []),
      ...(source !== null && "genuine" in source && source.genuine !== null
        ? [source.genuine.who, source.genuine.how]
        : []),
      material.origin,
      material.archivedCopy,
      "citedAs" in material.travels ? material.travels.citedAs : null,
      ...material.custody.map((hop) => ("day" in hop ? hop.day : hop.at)),
      ...(material.is === "observation" ? [] : material.releases.map(({ day }) => day)),
      ...(material.is === "observation" || material.selfAttested === null
        ? []
        : ["day" in material.selfAttested ? material.selfAttested.day : material.selfAttested.at]),
      ...material.attestations.map((one) => ("day" in one ? one.day : "at" in one ? one.at : null)),
      ...rowsOf(material).flatMap(({ register, file: { origin }, standing }) => [
        register.name,
        register.source,
        register.address,
        origin.at,
        ...(origin.came === "served" ? [origin.address, origin.changed] : [origin.published]),
        "since" in standing ? standing.since : null,
      ]),
    ).texts;
  };
  const materialTexts = (material: Material): Evidence =>
    texts(
      ...aboutTexts(material),
      ...rowsOf(material).flatMap(({ cells }) => cells.map(({ written }) => written)),
      ...(quoted.get(material.sha256) ?? []),
    );

  const of = (cite: Cite): Evidence | null => {
    switch (cite.to) {
      case "finding": {
        const finding = chain.get(cite.finding);
        if (finding === undefined) return null;
        return findingTexts(finding);
      }
      case "leg": {
        const leg = chain.get(cite.finding)?.legs[cite.leg];
        if (leg === undefined) return null;
        // A leg on a finding holds what that finding claims, so a sentence may no more deny it here than there.
        // canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
        const beneath = leg.target.kind === "inquiry" ? lists.answering.get(leg.target.inquiry) : undefined;
        const said = { texts: legTexts(leg), claim: beneath === undefined ? null : claimOf(beneath), role: leg.role };
        if (leg.target.kind !== "calculation") {
          const unfound = beneath === undefined ? [] : unfoundBeneath([beneath.key]);
          return { ...said, ...(unfound.length > 0 && { unfound }) };
        }
        const { membersWords = [], asked = [], unfound } = calculationSaid(leg.target.calculation) ?? {};
        return { ...said, membersWords, ...asking(asked), ...(unfound !== undefined && { unfound }) };
      }
      case "material": {
        const material = lists.materials.get(cite.material);
        return material === undefined ? null : materialTexts(material);
      }
      case "calculation": {
        const held = calculationSaid(cite.calculation);
        return held === null ? null : { ...held, claim: null, role: null };
      }
      case "timeline": {
        const item = document.timeline[cite.lane === "they_did" ? "theyDid" : "weDid"][cite.item];
        return item === undefined ? null : texts(item.what, whenWords(say, item.when));
      }
      case "action": {
        const act = document.actions[cite.item];
        return act === undefined
          ? null
          : wordsOf(
              ["reason" in act ? act.reason : null],
              say(`action.${act.is}`, { what: act.what }),
              whenWords(say, act.when),
            );
      }
      case "determination": {
        const determination = document.determinations[cite.item];
        const leftOut = document.leftOut?.rules.filter(({ at }) => at === cite.item) ?? [];
        const came = cameOfWords(say, document, { determination: cite.item, norm: null });
        return determination === undefined ? null : determinationTexts(say, chain, determination, leftOut, came);
      }
      case "outcome": {
        const outcome = document.outcomes[cite.item];
        return outcome === undefined ? null : outcomeTexts(say, document, outcome);
      }
      case "level": {
        const searched = document.searched.levels[cite.level];
        return texts(
          say(`level.${cite.level}`),
          say(`searched.${searched.outcome}`),
          countsWords(say, searched),
          document.searched.at,
        );
      }
      case "look": {
        const look = document.searched.looks[cite.item];
        return look === undefined
          ? null
          : { ...wordsOf([look.asked], say(`level.${look.level}`), look.outcome, look.at), ...asking([look.asked]) };
      }
      case "exclusion": {
        const exclusion = document.exclusions[cite.item];
        return exclusion === undefined ? null : wordsOf([exclusion.what, exclusion.why]);
      }
      case "lens": {
        const statement = document.lens.statements.find((one) => one.id === cite.statement);
        if (statement === undefined) return null;
        const { kind, subject, text, justification, citations, withheld } = statement;
        // canon:kcxtkq — Nothing in a published case rests on the declared bias
        return wordsOf([
          say(`lens.${kind}`),
          subject,
          text,
          justification,
          ...citations,
          say("lens.citations_withheld", { count: withheld }),
        ]);
      }
      case "contradiction": {
        const contradiction = document.contradictions[cite.item];
        if (contradiction === undefined) return null;
        const { sides, standing, acknowledged, publisherSays } = contradiction;
        const words = (isMembers: boolean) =>
          sides.flatMap((side) =>
            "says" in side && (side.notInText === true || side.beneathNotInText === true) === isMembers
              ? [side.says]
              : [],
          );
        return wordsOf(
          // An amount that its passage, or that of the figure it rests on, was found not to have shows what somebody
          // entered, and nothing that happened.
          [publisherSays, ...words(true)],
          ...words(false),
          ...sides.flatMap((side) => ("says" in side ? notInText(say, side) : [say("contradiction.not_carried")])),
          say(standingWord(standing, sides[0].at)),
          creditWords(say, acknowledged.by),
          acknowledged.at,
        );
      }
      case "previous_edition": {
        const { previous } = document;
        if (previous === null) return null;
        // What an earlier edition said, this one shows by nothing.
        return wordsOf([
          editionNumber(previous.edition),
          previous.title,
          previous.preparedAt,
          ...previous.findings.flatMap(({ inquiry, claim, role, strength }) => [
            inquiry,
            claim,
            say(`role.${role}`),
            strengthWords(say, strength),
          ]),
        ]);
      }
    }
  };
  const names = [
    document.team.slug,
    ...document.people.flatMap(({ name, title }) => [name, title ?? null].filter((one) => one !== null)),
    ...document.determinations.flatMap(({ act, norms, rules = [] }) => [
      act.office,
      ...thingsUnnamed(act.named),
      ...act.actedBy,
      ...[...norms, ...rules].flatMap(({ title, citedAs }) => [title, citedAs]),
    ]),
  ];
  return { of, names, lists, isShownElsewhere, findingShown, legTexts, definedBy, unfoundBeneath };
}

/** Whether every longer word of a title begins with a capital, so that no name in it can be told from another word. */
const isInCapitals = (title: string): boolean =>
  (title.match(/\p{L}[\p{L}\p{M}'’-]{3,}/gu) ?? []).every((word) => /^\p{Lu}/u.test(word));

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:kz6rn4 — The disclosure is stated and attributed
export function textsHeld(document: CaseDocument): readonly TextHeld[] {
  const { of, names, lists, isShownElsewhere, findingShown, legTexts, definedBy, unfoundBeneath } = reading(document);
  const { title, findings, exclusions, contradictions, calculations } = document;
  const holds = (cite: Cite): readonly string[] => of(cite)?.texts ?? [];
  const ofFinding = (key: string): readonly string[] => holds({ to: "finding", finding: key });
  const reliedOn = findings.filter(({ role }) => role === "relied_on").map(({ key }) => key);
  const relied = reliedOn.flatMap(ofFinding);
  const whole = [
    ...document.chain.flatMap(({ key }) => ofFinding(key)),
    ...document.materials.flatMap(({ sha256 }) => holds({ to: "material", material: sha256 })),
    ...calculations.flatMap(({ calculation }) => holds({ to: "calculation", calculation })),
  ];
  // What the case holds beside its claims, none of which shows a name for itself or for another.
  const shown = [
    ...document.chain.flatMap(({ legs }) =>
      legs.flatMap((leg) =>
        leg.target.kind === "calculation" || leg.target.kind === "inquiry" || "passages" in leg ? [] : legTexts(leg),
      ),
    ),
    ...document.materials.flatMap(({ sha256 }) => holds({ to: "material", material: sha256 })),
    ...calculations.flatMap(({ calculation }) => holds({ to: "calculation", calculation })),
  ];
  const nothing: readonly string[] = [];
  const plainly = { names, mayShow: nothing, mayName: whole, unfound: nothing, onlyTold: "none" } as const;
  return [
    ...document.chain.map(
      (finding): TextHeld => ({
        ...plainly,
        is: { claim: finding.key },
        text: finding.claim,
        texts: findingShown(finding).texts,
        mayName: shown,
        mayShow: [
          ...new Set(
            finding.legs.flatMap(({ target }) => (target.kind === "calculation" ? definedBy(target.calculation) : [])),
          ),
        ],
        unfound: unfoundBeneath([finding.key]),
        onlyTold: isShownElsewhere(finding) ? "all" : "none",
      }),
    ),
    {
      ...plainly,
      is: "title",
      text: title,
      texts: relied,
      unfound: unfoundBeneath(reliedOn),
      // In such a title no name can be told from another word, so of its words that nothing shows the owner is told.
      names: isInCapitals(title) ? [...titleNames(document, of), ...names] : names,
      onlyTold: isInCapitals(title) ? "names" : "none",
    },
    ...exclusions.map(
      ({ what, why }, exclusion): TextHeld => ({
        ...plainly,
        is: { exclusion },
        text: `${what.replace(/[.\s]+$/, "")}. ${why}`,
        texts: whole,
        onlyTold: "all",
      }),
    ),
    ...contradictions.flatMap(({ publisherSays, findings: on }, contradiction): readonly TextHeld[] =>
      publisherSays === null
        ? []
        : [
            {
              ...plainly,
              is: { contradiction },
              text: publisherSays,
              texts: [...holds({ to: "contradiction", item: contradiction }), ...on.flatMap(ofFinding)],
              mayShow: whole,
              unfound: unfoundBeneath(on),
            },
          ],
    ),
    ...calculations.flatMap(({ calculation, disclosed, inputs }): readonly TextHeld[] =>
      disclosed === null
        ? []
        : [
            {
              ...plainly,
              is: { calculation },
              text: disclosed,
              texts: [
                ...holds({ to: "calculation", calculation }),
                ...[...new Set(inputs.flatMap(({ readFrom }) => readFrom))].flatMap((material) =>
                  lists.materials.has(material) ? holds({ to: "material", material }) : [],
                ),
              ],
              mayShow: definedBy(calculation),
              onlyTold: "names",
            },
          ],
    ),
  ];
}
