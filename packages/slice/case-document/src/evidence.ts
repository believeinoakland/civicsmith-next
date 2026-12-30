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
  type OutcomeTold,
  officeTexts,
  thingsUnnamed,
} from "@civicsmith/slice-case-facts";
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
} from "../contract.ts";
import {
  amountsOf,
  cellWords,
  countsWords,
  creditWords,
  dueWords,
  figureCounts,
  figureIn,
  figureWords,
  strengthWords,
  termsWords,
  whenWords,
} from "./content.ts";
import { cureStands, fellShort, statesNotFollowed } from "./determinations.ts";
import { listsOf, rowsOf } from "./facts.ts";
import { partLine } from "./rules.ts";
import { type Say, sayIn } from "./words.ts";

const texts = (...all: readonly (string | null)[]): Evidence => ({
  texts: all.filter((one) => one !== null),
  claim: null,
  role: null,
});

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
  return [
    `${field?.currency === undefined ? "" : `${field.currency} `}${words}${field?.unit === undefined ? "" : ` ${field.unit}`}`,
  ];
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
const readIn = (rule: OutcomeTold): readonly WordsRead<Sha256Hex>[] =>
  passagesOf(rule).filter(({ text }) => text !== "machine");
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

/** All that is stated of a rule set beside an act. A document left out is named with a member's words, which show
 *  nothing. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function ruleTexts(say: Say, rule: CaseRule): readonly (string | null)[] {
  const { norm, title, citedAs, portion, words, inForce, binding, rows } = rule;
  return [
    norm,
    title,
    citedAs,
    portion,
    words,
    say(`force.${inForce.answer}`, { because: inForce.because }),
    say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
    ...rows.flatMap(({ requires, did }) => [requires, did === null ? say("determination.done_not_shown") : did.says]),
    ...("none" in rule
      ? rule.none === "overridden"
        ? rule.overriddenBy
        : []
      : [
          rule.says,
          rule.before === undefined ? null : say(`rule.before.${rule.before.reads}`, { edition: rule.before.edition }),
          ...rule.questions.flatMap(({ asks, quotes, ways }) => [asks, ...quotes, ...ways]),
          ...readIn(rule).map((one) => one.words),
        ]),
  ];
}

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
): Evidence {
  const { act, rests, norms, rules, cause, effect, by, at } = one;
  const short = rules === undefined ? fellShort(norms) : statesNotFollowed(rules);
  const held = texts(
    one.determination,
    act.what,
    act.office,
    whenWords(say, act.when),
    ...thingsUnnamed(act.named),
    ...act.actedBy,
    ...rests.flatMap((on) => determinedOnTexts(say, chain, on)),
    ...norms.flatMap(({ norm, title, citedAs, portion, inForce, binding, outcome, asked, done, questions }) => [
      norm,
      title,
      citedAs,
      portion,
      say(`determination.${outcome}`),
      say(`force.${inForce.answer}`, { because: inForce.because }),
      say(`binding.${binding.answer}`, { body: binding.body, because: binding.because }),
      asked.says,
      done === null ? say("determination.done_not_shown") : done.says,
      ...questions,
    ]),
    ...(rules ?? []).flatMap((rule) => ruleTexts(say, rule)),
    cause !== "not_established" ? cause.says : short ? say("determination.cause_not_established") : null,
    effect ? effect.says : effect === null && short ? say("determination.effect_not_stated") : null,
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
  return { ...held, determined: rules === undefined ? norms.map(({ outcome }) => outcome) : called };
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
      made.act.office,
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
  return texts(
    one.consequence,
    ...told,
    ...judged(one.breach),
    one.how === null ? null : say(`outcome.how.${one.how}`),
  );
}

export function caseEvidence(document: CaseDocument): SentenceEvidence {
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
  for (const rule of document.determinations.flatMap(({ rules = [] }) => rules))
    if (!("none" in rule))
      for (const { passage, words } of readIn(rule)) {
        const held = quoted.get(passage.document);
        if (held === undefined) quoted.set(passage.document, [words]);
        else held.push(words);
      }

  // Any number of legs may rest on one finding or one calculation. Each is given the same list, which whoever checks
  // sentences then reads once.
  const ofFindings = new Map<ChainFinding, readonly string[]>();
  const findingTexts = (finding: ChainFinding): readonly string[] => {
    const known = ofFindings.get(finding);
    if (known !== undefined) return known;
    const strength = strengths.get(finding.key);
    const made = [
      finding.question,
      finding.claim,
      ...officeTexts(finding.againstOffice),
      ...(finding.againstOffice?.cause === "not_established" ? [say("office.cause_not_established")] : []),
      ...(strength === undefined ? [] : [strengthWords(say, strength)]),
    ];
    ofFindings.set(finding, made);
    return made;
  };
  const ofCalculations = new Map<string, readonly string[]>();
  const calculationTexts = (id: Id<"CALC">): readonly string[] | null => {
    const known = ofCalculations.get(id);
    if (known !== undefined) return known;
    const calculation = lists.calculations.get(id);
    if (calculation === undefined) return null;
    const made = [
      calculation.question,
      ...termsWords(say, calculation),
      ...givenTexts(say, calculation),
      ...resultTexts(say, calculation),
      ...(calculation.recipe === null ? [] : asideTexts(say, calculation)),
    ];
    ofCalculations.set(id, made);
    return made;
  };
  // Only a finding a project has concluded stands in a case, so its claim is one the record holds.
  // canon:enk06k — Only a concluded finding may be a member of a case
  const claimOf = (finding: ChainFinding): Evidence["claim"] => ({ text: finding.claim, adopted: true });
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
      const { duty, owedBy, owedTo, due } = leg.occurrence;
      return [
        leg.target.occurrence,
        leg.target.obligation,
        duty,
        owedBy,
        ...(owedTo === null ? [] : [owedTo]),
        due === null ? dueWords(say, due) : whenWords(say, due),
      ];
    }
    if ("connection" in leg) {
      const { from, to, relationship, asserted } = leg.connection;
      const { id, from: one, to: other, asOf, method } = leg.target;
      return [from, to, relationship, asserted.by, asserted.says, id, one, other, asOf, method];
    }
    if (leg.target.kind === "calculation") return calculationTexts(leg.target.calculation) ?? [];
    const answering = lists.answering.get(leg.target.inquiry);
    return answering === undefined ? [] : findingTexts(answering);
  };
  const materialTexts = (material: Material): Evidence => {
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
      ...rowsOf(material).flatMap(({ register, cells, file: { origin }, standing }) => [
        register.name,
        register.source,
        register.address,
        ...cells.map(({ written }) => written),
        origin.at,
        ...(origin.came === "served" ? [origin.address, origin.changed] : [origin.published]),
        "since" in standing ? standing.since : null,
      ]),
      ...(quoted.get(material.sha256) ?? []),
    );
  };

  const of = (cite: Cite): Evidence | null => {
    switch (cite.to) {
      case "finding": {
        const finding = chain.get(cite.finding);
        if (finding === undefined) return null;
        return { texts: findingTexts(finding), claim: claimOf(finding), role: null };
      }
      case "leg": {
        const leg = chain.get(cite.finding)?.legs[cite.leg];
        if (leg === undefined) return null;
        // A leg on a finding holds what that finding claims, so a sentence may no more deny it here than there.
        // canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
        const beneath = leg.target.kind === "inquiry" ? lists.answering.get(leg.target.inquiry) : undefined;
        return { texts: legTexts(leg), claim: beneath === undefined ? null : claimOf(beneath), role: leg.role };
      }
      case "material": {
        const material = lists.materials.get(cite.material);
        return material === undefined ? null : materialTexts(material);
      }
      case "calculation": {
        const held = calculationTexts(cite.calculation);
        return held === null ? null : texts(...held);
      }
      case "timeline": {
        const item = document.timeline[cite.lane === "they_did" ? "theyDid" : "weDid"][cite.item];
        return item === undefined ? null : texts(item.what, whenWords(say, item.when));
      }
      case "action": {
        const act = document.actions[cite.item];
        return act === undefined
          ? null
          : texts(
              say(`action.${act.is}`, { what: act.what }),
              whenWords(say, act.when),
              "reason" in act ? act.reason : null,
            );
      }
      case "determination": {
        const determination = document.determinations[cite.item];
        const leftOut = document.rulesLeftOut?.named.filter(({ at }) => at === cite.item) ?? [];
        return determination === undefined ? null : determinationTexts(say, chain, determination, leftOut);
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
        return look === undefined ? null : texts(say(`level.${look.level}`), look.asked, look.outcome, look.at);
      }
      case "exclusion": {
        const exclusion = document.exclusions[cite.item];
        return exclusion === undefined ? null : texts(exclusion.what, exclusion.why);
      }
      case "lens": {
        const statement = document.lens.statements.find((one) => one.id === cite.statement);
        if (statement === undefined) return null;
        const { kind, subject, text, justification, citations, withheld } = statement;
        return texts(
          say(`lens.${kind}`),
          subject,
          text,
          justification,
          ...citations,
          say("lens.citations_withheld", { count: withheld }),
        );
      }
      case "contradiction": {
        const contradiction = document.contradictions[cite.item];
        if (contradiction === undefined) return null;
        const { sides, standing, acknowledged, publisherSays } = contradiction;
        return texts(
          ...sides.map((side) => ("says" in side ? side.says : say("contradiction.not_carried"))),
          say(`contradiction.${standing}`),
          creditWords(say, acknowledged.by),
          acknowledged.at,
          publisherSays,
        );
      }
      case "previous_edition": {
        const { previous } = document;
        if (previous === null) return null;
        return texts(
          editionNumber(previous.edition),
          previous.title,
          previous.preparedAt,
          ...previous.findings.flatMap(({ inquiry, claim, role, strength }) => [
            inquiry,
            claim,
            say(`role.${role}`),
            strengthWords(say, strength),
          ]),
        );
      }
    }
  };
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  return {
    of,
    names: [
      document.title,
      document.team.slug,
      ...document.people.flatMap(({ name, title }) => [name, title ?? null].filter((one) => one !== null)),
    ],
  };
}
