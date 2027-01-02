// The publication checks: those judged from the case document alone, each a function over one reading of it, and the
// names of those that need the record. One version names both lists, so a check that comes, goes or changes is a new
// version; a check whose name no function answers to does not compile.

import type { Step } from "@civicsmith/found-calc";
import { canonicalJson, type Id, sha256 } from "@civicsmith/kernel-grammar";
import {
  type Axis,
  againstBar,
  type ChainFacts,
  type FrozenStrength,
  freezeStrength,
  gradeChain,
  gradeFinding,
  type Strength,
  supportOf,
} from "@civicsmith/slice-basis";
import {
  type CaseDocument,
  type CaseFinding,
  type CaseLists,
  type CaseRule,
  type Cite,
  capturesOf,
  caseEvidence,
  chainFacts,
  lensFingerprint,
  listsOf,
  type NamedPerson,
  type Sentence,
  type SentenceEvidence,
  type StatementKind,
  textsHeld,
  writeFinding,
} from "@civicsmith/slice-case-document";
import {
  type CalculationStep,
  type CaseCalculation,
  type CaseLeg,
  type ChainFinding,
  calculationKey,
  type LevelSearched,
  lackingVouchers,
  type Material,
  officeTexts,
  type RecipeCalculation,
  rowQuoted,
  type SearchOutcome,
  type StandardAccess,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import type { CheckFault, DocumentCheck, RecordCheck, SentenceFault, StatedCheck } from "../contract.ts";
import {
  carriedOf,
  inconsistentLeftOut,
  isAcceptanceTold,
  overstatedDeterminations,
  unsupportedDeterminations,
  unsupportedOutcomes,
  wordedIn,
} from "./determined.ts";
import { hasNoWords, isOwnAddress, wholeAddress } from "./extracted-text.ts";
import { isOfCells, unsoundExtracts } from "./extracts.ts";
import { hourTold } from "./hour.ts";
import { documentsLaid, hasOutcome, namedBy, ownFindings, restedOn, undoneIn, wordsUndoing } from "./of-rules.ts";
import { STATED_CHECKS } from "./rules.ts";
import { checkSentences } from "./sentences.ts";
import { blank, ownWords, plain } from "./stated.ts";
import { type Unshown, unshownOf } from "./untold.ts";
import { materialsOf, withheldDigests } from "./withheld.ts";

type Place = Partial<Omit<CheckFault, "check">>;
type Part = "account" | StatementKind;

const AXES: readonly Axis[] = ["capture", "connection", "testimony"];
const STATEMENTS: readonly StatementKind[] = [
  "says",
  "why_this_subject",
  "scope",
  "left_out",
  "acknowledgment",
  "what_changed",
];

/** Of what each statement of the case is about itself: what a member wrote there is what it tells of. What a search asked
 *  shows no more in the statement on what was searched than anywhere else. */
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
const TELLS_OF: Readonly<Partial<Record<StatementKind, Cite["to"]>>> = {
  left_out: "exclusion",
  acknowledgment: "lens",
  what_changed: "previous_edition",
};
function evidenceIn(part: StatementKind, { of, names }: SentenceEvidence): SentenceEvidence {
  const itself = (cite: Cite) => {
    const held = of(cite);
    if (held?.membersWords === undefined || cite.to !== TELLS_OF[part]) return held;
    return { ...held, texts: [...held.texts, ...held.membersWords] };
  };
  return { of: itself, names };
}

type LegAt = { readonly finding: ChainFinding; readonly leg: CaseLeg; readonly place: number };

/** One reading of a document, which every check is asked over. */
class Reading {
  readonly doc: CaseDocument;
  readonly #undone: ReturnType<typeof undoneIn>;
  readonly lists: CaseLists;
  /** The people the case names, each as `sameName` writes it. */
  readonly people: ReadonlySet<string>;
  readonly facts: ChainFacts;
  readonly chain: ReadonlyMap<string, ChainFinding>;
  readonly legs: readonly LegAt[];
  /** The legs of every finding a relied-on one comes to rest on, itself among them, to the chain's whole depth. */
  // canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
  readonly reliedOn: readonly LegAt[];
  /** Every finding that one of the case is, or comes to rest on. */
  readonly reached: ReadonlySet<ChainFinding>;
  readonly sentences: readonly { readonly part: Part; readonly faults: readonly SentenceFault[] }[];
  /** The words of a determination or an outcome that what shows them does not bear out, each by its place, with why and
   *  which word it is. */
  readonly worded: readonly { readonly at: Place; readonly faults: readonly SentenceFault[] }[];
  readonly refused: Unshown["refused"];
  readonly #resolves: (cite: Cite) => boolean;
  readonly #strengths: ReadonlyMap<string, Strength>;

  constructor(doc: CaseDocument) {
    this.doc = doc;
    this.#undone = undoneIn(doc);
    this.lists = listsOf(doc);
    this.people = new Set(doc.people.flatMap(({ name }) => (name === null ? [] : [sameName(name)])));
    this.facts = chainFacts(doc);
    this.chain = new Map(doc.chain.map((finding) => [finding.key, finding]));
    this.legs = doc.chain.flatMap((finding) => finding.legs.map((leg, place) => ({ finding, leg, place })));

    const relied = this.#beneath(doc.findings.filter(({ role }) => role === "relied_on"));
    this.reliedOn = this.legs.filter(({ finding }) => relied.has(finding));
    this.reached = this.#beneath(doc.findings);
    const graded = gradeChain(doc.method.grading, this.facts);
    this.#strengths = graded.ok ? graded.value : new Map();

    const evidence = caseEvidence(doc);
    this.#resolves = (cite) => evidence.of(cite) !== null;
    // The account is the case's own voice, where a reason of the team's is a statement of fact like any other.
    const account = doc.account.map((one): Sentence => (one.as === "own_reason" ? { ...one, as: "fact" } : one));
    this.sentences = [
      { part: "account" as const, faults: checkSentences(account, evidence) },
      ...STATEMENTS.map((part) => ({ part, faults: checkSentences(doc.statements[part], evidenceIn(part, evidence)) })),
    ];
    this.refused = unshownOf(textsHeld(doc)).refused;
    this.worded = wordedIn(doc).map(({ at, says, shownBy, names, beyond: isAllowed }) => {
      const { cites, beyond: isBeyond } = carriedOf(shownBy);
      const beyond = isAllowed && isBeyond;
      const faults = checkSentences([{ text: says, cites, as: "fact" }], {
        of: evidence.of,
        names: [...evidence.names, ...names],
      });
      // What only the record shows of a rule, only the record can bear out; and that nothing shows them has a check of its own.
      const isJudged = ({ code }: SentenceFault): boolean =>
        code === "sentence_contradicted" || (code === "sentence_fact_not_cited" && !beyond);
      return { at, faults: faults.filter(isJudged) };
    });
  }

  /** The findings of the chain that these are and come to rest on. */
  #beneath(findings: readonly CaseFinding[]): ReadonlySet<ChainFinding> {
    const reached = new Set<ChainFinding>();
    const open = findings.map(({ key }) => this.chain.get(key));
    while (open.length > 0) {
      const finding = open.pop();
      if (finding === undefined || reached.has(finding)) continue;
      reached.add(finding);
      for (const { target } of finding.legs)
        if (target.kind === "inquiry") open.push(this.lists.answering.get(target.inquiry));
    }
    return reached;
  }

  /** The documents that the rules of determinations name, by the determination: those that rest on one of some
   *  findings, or that are of some places. What shows an act undone is a document of the breach that it undid, but where
   *  only what the rules `named` is asked for (`ofRulesAlone`). */
  documentsOf(
    isOf: (determination: CaseDocument["determinations"][number], place: number) => boolean,
    named: (rule: CaseRule) => ReadonlySet<Material["sha256"]> = namedBy,
    ofRulesAlone = false,
  ): readonly { readonly determination: number; readonly material: Material["sha256"] }[] {
    // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
    const undoing = (determination: number) =>
      this.#undone
        .filter(({ breach }) => !ofRulesAlone && breach.determination === determination)
        .flatMap((one) => wordsUndoing(one).map(({ passage }) => passage.document));
    return this.doc.determinations.flatMap((one, determination) =>
      isOf(one, determination)
        ? [...new Set([...(one.rules ?? []).flatMap((rule) => [...named(rule)]), ...undoing(determination)])].map(
            (material) => ({ determination, material }),
          )
        : [],
    );
  }

  readonly resolves = (cite: Cite): boolean => this.#resolves(cite);

  strengthOf(key: string): FrozenStrength | null {
    const read = this.#strengths.get(key);
    return read === undefined ? null : freezeStrength(read);
  }
  /** Whether a finding has anything for it that counts, or `null` where its facts can't be read. */
  readonly supportFor = (key: string): boolean | null => {
    const read = this.#strengths.get(key);
    return read === undefined ? null : supportOf(read).state === "counts";
  };
}

/** The documents that show what a case says of a cited duty beside what it rests on: that its law or order ended, and the
 *  exception that excused it. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
const shownBeside = (leg: CaseLeg): readonly Material["sha256"][] =>
  "occurrence" in leg ? [...(leg.occurrence.ended?.shownIn ?? []), ...(leg.occurrence.excused?.shownIn ?? [])] : [];

const at = ({ finding, place }: LegAt, material: Material["sha256"] | null = null): Place => ({
  finding: finding.key,
  leg: place,
  material,
});

/** These legs, but of several on one calculation the first alone: they rest on the same documents, however many. */
function eachOnce(legs: readonly LegAt[]): readonly LegAt[] {
  const seen = new Set<string>();
  return legs.filter(({ leg: { target } }) => {
    if (target.kind !== "calculation") return true;
    if (seen.has(target.calculation)) return false;
    seen.add(target.calculation);
    return true;
  });
}

// ---- standards ----

/** The documents and observations that hold the text of a standard not known to be free to publish, or that the case
 *  itself says are carried as the passages relied on. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
function notFree({ doc, legs }: Reading): ReadonlySet<Material["sha256"]> {
  const held = legs.flatMap(({ leg }) =>
    "standard" in leg && leg.standard.access !== "free" ? leg.standard.heldIn : [],
  );
  const said = doc.materials.filter(({ travels }) => travels.as === "passages_only").map(({ sha256: one }) => one);
  return new Set([...held, ...said]);
}

/** Whether a document that goes along as its passages says of its text what no leg on a standard held in it does. Where
 *  each standard named there is free, the text it is held to its passages for is one that no leg names. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
function disagrees(named: ReadonlySet<StandardAccess> | undefined, access: StandardAccess): boolean {
  return named?.has(access) === false && [...named].some((one) => one !== "free");
}

/** Whether what is rested on is measured against a standard that does not bind, one that does, or something the document
 *  cannot say that of. */
type Measured = { readonly loose: boolean; readonly binding: boolean; readonly beyond: boolean };
const UNMEASURED: Measured = { loose: false, binding: false, beyond: false };
const BEYOND: Measured = { ...UNMEASURED, beyond: true };
const KINDS = ["loose", "binding", "beyond"] as const;

const together = (all: readonly Measured[]): Measured => ({
  loose: all.some(({ loose }) => loose),
  binding: all.some(({ binding }) => binding),
  beyond: all.some(({ beyond }) => beyond),
});

/** What everything a claim or a sentence may rest on is measured against, each thing read once however much rests on
 *  it. */
class Norms {
  readonly #chain: ReadonlyMap<string, ChainFinding>;
  readonly #lists: CaseLists;
  /** By each document, the standards and obligations that a leg of the case says are held in it. */
  readonly #held = new Map<Material["sha256"], Measured>();
  readonly #calculations = new Map<string, Measured>();
  readonly #findings: ReadonlyMap<ChainFinding, Measured>;
  readonly #relied: Measured;
  readonly #doc: CaseDocument;

  constructor({ doc, chain, lists, legs }: Reading) {
    this.#doc = doc;
    this.#chain = chain;
    this.#lists = lists;
    for (const { leg } of legs) {
      const heldIn = "standard" in leg ? leg.standard.heldIn : "occurrence" in leg ? leg.occurrence.heldIn : [];
      for (const material of heldIn)
        this.#held.set(material, together([this.#held.get(material) ?? UNMEASURED, this.#byItself(leg)]));
    }
    this.#findings = this.#ofFindings(doc.chain);
    this.#relied = together(doc.findings.filter(({ role }) => role === "relied_on").map(({ key }) => this.#ofKey(key)));
  }

  /** What a leg rests on by itself, and not through a finding of the case. */
  #byItself(leg: CaseLeg): Measured {
    if ("standard" in leg) {
      const binding = leg.standard.binding.answer === "binds";
      return { loose: !binding, binding, beyond: false };
    }
    if ("occurrence" in leg) return { ...UNMEASURED, binding: true };
    if ("published" in leg || "accepted" in leg) return BEYOND;
    return leg.target.kind === "calculation" ? this.#ofCalculation(leg.target.calculation) : UNMEASURED;
  }

  #ofCalculation(id: Id<"CALC">): Measured {
    const known = this.#calculations.get(id);
    if (known !== undefined) return known;
    const inputs = this.#lists.calculations.get(id)?.inputs ?? [];
    const made = together(
      inputs.flatMap(({ readFrom }) => readFrom.map((material) => this.#held.get(material) ?? UNMEASURED)),
    );
    this.#calculations.set(id, made);
    return made;
  }

  /** Each finding's, to the chain's whole depth: what a finding has, everything that rests on it has too. A leg that
   *  cuts against a claim is left out, since no claim rests on it. */
  #ofFindings(findings: readonly ChainFinding[]): ReadonlyMap<ChainFinding, Measured> {
    const resting = new Map<ChainFinding, ChainFinding[]>();
    const own = new Map<ChainFinding, Measured>();
    for (const finding of findings) {
      const supports = finding.legs.filter(({ role }) => role === "supports");
      own.set(finding, together(supports.map((leg) => this.#byItself(leg))));
      for (const { target } of supports) {
        const beneath = target.kind === "inquiry" ? this.#lists.answering.get(target.inquiry) : undefined;
        if (beneath === undefined) continue;
        const above = resting.get(beneath);
        if (above === undefined) resting.set(beneath, [finding]);
        else above.push(finding);
      }
    }
    const reached = KINDS.map((kind) => {
      const having = new Set<ChainFinding>();
      const open = findings.filter((finding) => own.get(finding)?.[kind] === true);
      for (let one = open.pop(); one !== undefined; one = open.pop()) {
        if (having.has(one)) continue;
        having.add(one);
        for (const above of resting.get(one) ?? []) open.push(above);
      }
      return having;
    });
    const [loose, binding, beyond] = reached;
    return new Map(
      findings.map((finding) => [
        finding,
        {
          loose: loose?.has(finding) === true,
          binding: binding?.has(finding) === true,
          beyond: beyond?.has(finding) === true,
        },
      ]),
    );
  }

  of(finding: ChainFinding | undefined): Measured {
    return (finding === undefined ? undefined : this.#findings.get(finding)) ?? UNMEASURED;
  }

  #ofKey(key: string): Measured {
    return this.of(this.#chain.get(key));
  }

  /** What the relied-on findings rest on together, which a title speaks of. */
  get relied(): Measured {
    return this.#relied;
  }

  /** What a determination judges by: each of its rules, or of its norms where it has none, or one of them. */
  judgedBy(determination: number, norm: number | null = null): Measured {
    const judged = this.#doc.determinations[determination];
    return together(
      (judged?.rules ?? judged?.norms ?? [])
        .filter((_, place) => norm === null || norm === place)
        .map(({ binding: { answer } }) => ({ loose: answer !== "binds", binding: answer === "binds", beyond: false })),
    );
  }

  /** What an outcome's words rest on: the breach a harm or a cure is of, and of a success, what shows it. What the case
   *  does not carry may be of a norm that binds, which the document cannot say. */
  ofOutcome(place: number): Measured {
    const outcome = this.#doc.outcomes[place];
    if (outcome === undefined) return UNMEASURED;
    if (outcome.is !== "success") return this.judgedBy(outcome.breach.determination, outcome.breach.norm);
    const { cites, beyond } = carriedOf(outcome.shownBy);
    return together([this.cited(cites), beyond ? BEYOND : UNMEASURED]);
  }

  /** What a sentence rests on by what it cites. */
  cited(cites: readonly Cite[]): Measured {
    const all = cites.flatMap((cite): readonly Measured[] => {
      switch (cite.to) {
        case "finding":
          return [this.#ofKey(cite.finding)];
        case "leg": {
          // Cited by itself, a leg is what the sentence rests on, whichever way it bears on its finding.
          const leg = this.#chain.get(cite.finding)?.legs[cite.leg];
          if (leg === undefined) return [UNMEASURED];
          return leg.target.kind === "inquiry"
            ? [this.of(this.#lists.answering.get(leg.target.inquiry))]
            : [this.#byItself(leg)];
        }
        case "material":
          return [this.#held.get(cite.material) ?? UNMEASURED];
        case "calculation":
          return [this.#ofCalculation(cite.calculation)];
        case "previous_edition":
          return [BEYOND];
        case "determination":
          return [this.judgedBy(cite.item)];
        case "outcome":
          return [this.ofOutcome(cite.item)];
        default:
          return [];
      }
    });
    return all.length === 0 ? this.#relied : together(all);
  }
}

// The words of the rule, in every form English gives them. Between a negation and its verb may stand the few words that
// leave it one, and no other: "the board did not vote when it met" says nothing of a standard.
const APART = "(?:(?:yet|once|ever|even|quite|always|been|being|be|have|having|\\p{L}+ly) ){0,4}";
// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
const VIOLATION = new RegExp(
  `(?<![\\p{L}\\p{Nd}])(?:${[
    "violat(?:es?|ed|ing|ions?|ors?|ive)",
    "non[- ]?conform(?:s|ed|ing|ity|ities|ances?|ant)?",
    "breach(?:es|ed|ing)?",
    "unmet",
    `(?:not|never|cannot) ${APART}(?:met|meets?|meeting|conform(?:s|ed|ing)?|in conform(?:ity|ance))`,
    `fail(?:s|ed|ing|ures?)? to ${APART}(?:meet|met|conform(?:ed)?)`,
  ].join("|")})(?![\\p{L}\\p{Nd}])`,
  "iu",
);
const saysViolation = (text: string): boolean => VIOLATION.test(plain(text).replace(/n't\b/gi, " not"));

/** What a finding's form against an office says in the case's own words. What was to be done and what was done are filled
 *  from legs, so the passages and the standard that each quotes there are left out of it, and so is what stands between
 *  quotation marks, as a document's title does. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
function officeSaid({ againstOffice: against, legs }: ChainFinding): readonly string[] {
  if (against === null) return [];
  const { criteria, condition } = against;
  const sides = [criteria, condition].map((side) =>
    ownWords(side.legs.flatMap((at) => quotedAt(legs[at])).reduce(withoutQuoted, side.says)),
  );
  const unsaid = { says: "", legs: [] };
  return [...officeTexts({ ...against, criteria: unsaid, condition: unsaid }), ...sides];
}
/** What a leg quotes as a side states it: each passage by itself, and a standard after its citation. */
const quotedAt = (leg: CaseLeg | undefined): readonly string[] => {
  if (leg === undefined) return [];
  if ("passages" in leg) return leg.passages.map(({ quoted }) => quoted);
  if (!("standard" in leg)) return [];
  const { citedAs, text } = leg.standard;
  return [text === null ? citedAs : `${citedAs}: ${text}`];
};
/** A side without one quotation, where that stands whole between blank lines: the same words within another finding's
 *  claim are that claim's. */
function withoutQuoted(says: string, quoted: string): string {
  if (blank(quoted)) return says;
  const [all, one] = [`\n\n${says}\n\n`, `\n\n${quoted}\n\n`];
  const at = all.indexOf(one);
  return at < 0 ? says : `${all.slice(0, at)}\n\n${all.slice(at + one.length)}`;
}

// ---- calculations ----

const repeated = (all: readonly (string | number)[]): boolean => new Set(all).size !== all.length;

/** Whether a step's result could come of what the calculation says it was evaluated under: with no calendar every span
 *  of business days is set aside, and with no readings of its space a join comes to nothing. */
function couldGive({ settings }: RecipeCalculation, step: Step, made: CalculationStep): boolean {
  if (made.output.is === "undetermined") return true;
  if (step.op === "join" && step.space !== undefined)
    return settings.identifiers.some(({ space }) => space === step.space);
  if (step.op === "span" && step.unit === "business days" && settings.calendar === null)
    return made.apart.reduce((sum, { rows }) => sum + rows, 0) === made.inputRows;
  return true;
}

/** Whether a calculation says in words what it works out, and how where it has a note of that. */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
const saysWhat = ({ question, terms, methodNote }: CaseCalculation): boolean => {
  const { counts, population, definition } = terms;
  const note =
    methodNote === null || typeof methodNote === "string"
      ? [methodNote]
      : [methodNote.purpose, methodNote.sources, methodNote.steps, methodNote.limitations];
  return ![question, counts, population, definition, ...note].some((words) => words !== null && blank(words));
};

// canon:fp4kz9 — What the case file holds
function canBeMade(one: CaseCalculation): boolean {
  const inputs = new Map(one.inputs.map((input) => [input.name, input]));
  if (inputs.size !== one.inputs.length) return false;
  if (
    one.inputs.some(({ figure, sha256: stated }) => figure !== null && sha256(writeCalculationInput(figure)) !== stated)
  )
    return false;
  if (one.recipe === null) {
    const { bindings, results } = one.workbook;
    const tied = new Set(bindings.map(({ input }) => input));
    return (
      results.length > 0 &&
      (bindings.length > 0 || one.recomputed === "unbound") &&
      one.inputs.every(({ name }) => tied.has(name)) &&
      bindings.every(({ input, inputRange }) => {
        const is = inputs.get(input)?.is;
        return is !== undefined && (is === "table") === (inputRange !== null);
      })
    );
  }
  const { recipe, method, settings, results, resultKey } = one;
  const carried = one.inputs.every((input) => input.carried === true);
  return (
    recipe.method === method &&
    recipe.inputs.length === inputs.size &&
    recipe.inputs.every(({ name, kind }) => inputs.get(name)?.is === kind) &&
    calculationKey(recipe, one.inputs, method) === resultKey &&
    !repeated(settings.calendar?.years.map(({ year }) => year) ?? []) &&
    !repeated(settings.identifiers.map(({ space }) => space)) &&
    settings.identifiers.every(({ sha256: readings }) => (readings !== null) === carried) &&
    results.steps.length === recipe.steps.length &&
    recipe.steps.every((step, place) => {
      const made = results.steps[place];
      return made?.step === step.as && made.op === step.op && couldGive(one, step, made);
    })
  );
}

/** Whether a calculation, or anything stated of its workbook, was not as it is stated when the case was prepared. */
const departs = ({ recomputed, workbook }: CaseCalculation): boolean =>
  recomputed !== "agrees" ||
  (workbook !== null && (workbook.recompute.outcome === "differs" || workbook.bindings.some(({ agreed }) => !agreed)));

/** The faults of a sentence check, each in the part it was found in, one for each place, with the word it is of. */
const inSentences =
  (code: SentenceFault["code"]) =>
  ({ sentences, worded }: Reading): readonly Place[] => {
    const found = new Map<string, Place>();
    const add = (at: Place, said: string | null): void => {
      const key = JSON.stringify(at);
      if (!found.has(key)) found.set(key, said === null ? at : { ...at, said });
    };
    for (const { part, faults } of sentences)
      for (const one of faults) if (one.code === code) add({ part, sentence: one.sentence }, one.said);
    for (const { at, faults } of worded) for (const one of faults) if (one.code === code) add(at, one.said);
    return [...found.values()];
  };

/** Names two sides may share though written apart by case or space. */
const sameName = (name: string): string => plain(name).toLowerCase();

/** The names the document gives those whose word a leg is: a member's cover or handle, and a writer or a source that
 *  the case lists among the people it names. Two credits alike are one speaker; that a cover or a handle is one of the
 *  people named, or that a cover and a handle are one member, it cannot show. An office's name is no person's: two
 *  documents of one body may be separate evidence. */
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
function speakersOf(people: ReadonlySet<string>, materials: readonly Material[]): ReadonlySet<string> {
  const names = new Set<string>();
  for (const { author, source, attestations } of materials) {
    if (author !== null && "named" in author && people.has(sameName(author.named))) names.add(sameName(author.named));
    if (source !== null && "named" in source && people.has(sameName(source.named))) names.add(sameName(source.named));
    for (const one of attestations)
      if (one.by === "member" && "name" in one.credit) names.add(sameName(one.credit.name));
  }
  return names;
}

/** What a leg's evidence is taken from, as the document shows it: two legs that share one are one piece of evidence. */
function sourcesOf({ people, lists }: Reading, leg: CaseLeg): ReadonlySet<string> {
  const materials = materialsOf(lists, leg);
  return new Set([
    ...("version" in leg ? [`document ${leg.target.document}`, `passage ${leg.target.address}`] : []),
    ...(leg.target.kind === "calculation" ? [`calculation ${leg.target.calculation}`] : []),
    ...capturesOf(lists, leg).map((capture) => `capture ${capture}`),
    ...materials.flatMap(({ sha256, document, origin }) => [
      `capture ${sha256}`,
      `document ${document}`,
      // One that isn't given is named by its site alone, which many documents share.
      ...(origin === null || /\s/.test(origin) ? [] : [`address ${origin}`]),
    ]),
    ...[...speakersOf(people, materials)].map((name) => `word of ${name}`),
  ]);
}

/** The outcome a level's counts give. */
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
function outcomeOf({ subjects, looked, neverLooked, unidentified }: LevelSearched): SearchOutcome {
  if (subjects === 0) return unidentified === 0 ? "no_subjects" : "partial";
  if (looked === subjects && unidentified === 0) return "searched";
  if (looked > 0) return "partial";
  return neverLooked === subjects && unidentified === 0 ? "never_looked" : "undetermined";
}

/** Whether a document says all it must of where it came from: each hop and who made it, who wrote it, its source, who
 *  vouches for it, the archive that vouches for a copy it gives, and why its file was released from a hold. A name
 *  withheld is said by its reason. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
function saysWhence(material: Material): boolean {
  const { custody, author, source, attestations, travels, archivedCopy } = material;
  const said: string[] = travels.as === "passages_only" ? [travels.citedAs, travels.howToRead] : [];
  for (const { who, did } of custody) {
    if (who === "unrecorded") return false;
    said.push(did);
    if ("named" in who) said.push(who.named);
    else if ("withheld" in who) said.push(who.reason);
    else if ("name" in who.member) said.push(who.member.name);
  }
  if (author !== null)
    said.push("named" in author ? author.named : "withheld" in author ? author.reason : author.basis);
  if (source !== null) said.push("named" in source ? source.named : source.reason);
  if (source !== null && "citation" in source) said.push(source.citation);
  for (const one of attestations) {
    if (one.by === "member" && "name" in one.credit) said.push(one.credit.name);
    if (one.by === "timestamp") said.push(one.authority);
    if (one.by === "archive") said.push(one.locator);
  }
  for (const { found, ...how } of material.is === "observation" ? [] : material.releases)
    said.push(
      ...found.flatMap(({ engine, name }) => [engine, name]),
      ...(how.how === "members" ? how.reasons : [how.engine]),
    );
  const isArchived = attestations.some((one) => one.by === "archive" && one.locator === archivedCopy);
  return custody.length > 0 && !said.some(blank) && (archivedCopy === null || isArchived);
}

// What a person may be named for that the case itself has to show.
const SHOWN: readonly NamedPerson["basis"][] = ["act", "position", "tie", "interest", "private_party"];

const JUDGES: Readonly<Record<DocumentCheck, (reading: Reading) => readonly Place[]>> = {
  no_relied_on_finding: ({ doc }) => (doc.findings.some(({ role }) => role === "relied_on") ? [] : [{}]),

  // The bar is held to what the facts give, and to the strength stated only where there are none to read.
  finding_below_bar: (reading) =>
    reading.doc.findings
      .filter(({ role }) => role === "relied_on")
      .flatMap(({ key, strength }) => {
        const stands = againstBar(reading.doc.bar, reading.strengthOf(key) ?? strength);
        return stands.stands === "short" ? stands.on.map((axis) => ({ finding: key, axis })) : [];
      }),

  finding_unsupported: ({ doc, supportFor }) =>
    doc.findings.filter(({ key }) => supportFor(key) === false).map(({ key }) => ({ finding: key })),

  strength_differs: (reading) =>
    reading.doc.findings.flatMap(({ key, strength }) => {
      const read = reading.strengthOf(key);
      if (read === null) return [];
      return AXES.filter((axis) => canonicalJson(read[axis]) !== canonicalJson(strength[axis])).map((axis) => ({
        finding: key,
        axis,
      }));
    }),

  chain_incomplete: ({ doc, chain, lists, legs }) => [
    ...doc.findings.filter(({ key }) => !chain.has(key)).map(({ key }) => ({ finding: key })),
    ...doc.chain.filter((one) => lists.answering.get(one.inquiry) !== one).map(({ key }) => ({ finding: key })),
    ...legs
      .filter(
        ({ leg: { target } }) =>
          (target.kind === "inquiry" && !lists.answering.has(target.inquiry)) ||
          (target.kind === "calculation" && !lists.calculations.has(target.calculation)),
      )
      .map((one) => at(one)),
  ],

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:md8pv8 — Nothing crosses to the public outside a signed case
  evidence_unreached: (reading) => {
    const { doc, lists, legs, reached } = reading;
    const calculations = new Set<string>();
    const materials = new Set<Material>();
    // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
    const keys = new Set([...reached].map(({ key }) => key));
    const outcomes = new Set(
      doc.outcomes
        .flatMap((one) => (one.is === "success" ? [] : one.is === "cure" ? [one.breach, one.curedBy] : [one.breach]))
        .map(({ determination }) => determination),
    );
    for (const { material } of reading.documentsOf(
      (one, place) => outcomes.has(place) || ownFindings(doc, one).some((key) => keys.has(key)),
    )) {
      const named = lists.materials.get(material);
      if (named !== undefined) materials.add(named);
    }
    const documents = new Set<string>();
    for (const { finding, leg } of legs) {
      if (!reached.has(finding)) continue;
      if (leg.target.kind === "calculation") {
        if (calculations.has(leg.target.calculation)) continue;
        calculations.add(leg.target.calculation);
      }
      for (const material of materialsOf(lists, leg)) materials.add(material);
      // A leg that can name no capture still names its document.
      if ("version" in leg && capturesOf(lists, leg).length === 0) documents.add(leg.target.document);
    }
    return [
      ...doc.chain.filter((one) => !reached.has(one)).map(({ key }) => ({ finding: key })),
      ...doc.materials
        .filter((one) => !materials.has(one) && !documents.has(one.document))
        .map(({ sha256: material }) => ({ material })),
      ...doc.calculations
        .filter(({ calculation }) => !calculations.has(calculation))
        .map(({ calculation }) => ({ calculation })),
    ];
  },

  grounds_malformed: ({ doc }) =>
    doc.chain.flatMap(({ key, legs, grounds }) => {
      const labels = new Set(grounds.map(({ label }) => label));
      const supported = new Set(legs.filter(({ role }) => role === "supports").map(({ ground }) => ground));
      const unsound = labels.size !== grounds.length || [...labels].some((label) => !supported.has(label));
      return [
        ...(unsound ? [{ finding: key }] : []),
        ...legs.flatMap(({ role, ground }, leg) =>
          ground !== null && (role === "cuts_against" || !labels.has(ground)) ? [{ finding: key, leg }] : [],
        ),
      ];
    }),

  finding_text_differs: ({ doc, chain }) =>
    doc.findings
      .filter(({ key, sha256: stated }) => {
        const finding = chain.get(key);
        return finding !== undefined && sha256(writeFinding(finding, doc.format)) !== stated;
      })
      .map(({ key }) => ({ finding: key })),

  hunch_uncleared: ({ legs }) => legs.filter(({ leg }) => leg.facts.hunch).map((one) => at(one)),

  // Whether a leg is borne out is judged among its own finding's legs, so each finding is read by itself.
  anonymous_uncorroborated: (reading) => {
    const { doc, facts, reliedOn, lists } = reading;
    // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
    const laid = reading.documentsOf(
      () => true,
      (rule) => (hasOutcome(rule) ? restedOn(rule) : new Set()),
    );
    const unshown = laid.filter(({ material }) => {
      const source = lists.materials.get(material)?.source ?? null;
      return source !== null && "withheld" in source && !("genuine" in source && source.genuine !== null);
    });
    const legs = [...new Set(reliedOn.map(({ finding }) => finding))].flatMap((finding) => {
      const own = facts.get(finding.key) ?? [];
      const read = gradeFinding(doc.method.grading, new Map([[finding.key, own]]), finding.key);
      if (!read.ok) return [];
      return own.flatMap((leg, place) => {
        if (leg.role !== "supports" || leg.hunch) return [];
        const readings = AXES.map((axis) => read.value.axes[axis].legs[place]);
        const inertFor = (why: string): boolean => readings.some((one) => one?.state === "inert" && one.why === why);
        const anonymous = leg.credit === "team" || leg.credit === "project";
        const counts = readings.some((one) => one?.state === "counted");
        const alone = inertFor("uncorroborated") || (anonymous && !counts && !inertFor("set_aside"));
        return alone ? [{ finding: finding.key, leg: place }] : [];
      });
    });
    return [...legs, ...unshown];
  },

  independence_overstated: (reading) => {
    // Any number of legs may rest on one calculation, and any number be said to be apart from any other, so what each
    // rests on is gathered once, and two of these are compared once.
    const ofCalculations = new Map<string, ReadonlySet<string>>();
    const restsOn = (leg: CaseLeg): ReadonlySet<string> => {
      if (leg.target.kind !== "calculation") return sourcesOf(reading, leg);
      const known = ofCalculations.get(leg.target.calculation) ?? sourcesOf(reading, leg);
      ofCalculations.set(leg.target.calculation, known);
      return known;
    };
    const compared = new Map<ReadonlySet<string>, Map<ReadonlySet<string>, boolean>>();
    const shares = (one: ReadonlySet<string>, other: ReadonlySet<string>): boolean => {
      const [few, many] = one.size <= other.size ? [one, other] : [other, one];
      const known = compared.get(few) ?? new Map<ReadonlySet<string>, boolean>();
      compared.set(few, known);
      const answer = known.get(many) ?? [...few].some((source) => many.has(source));
      known.set(many, answer);
      return answer;
    };
    return reading.doc.chain.flatMap(({ key, legs }) => {
      const sources = new Map<number, ReadonlySet<string>>();
      const sourcesAt = (place: number): ReadonlySet<string> | null => {
        const leg = legs[place];
        if (leg === undefined) return null;
        const known = sources.get(place) ?? restsOn(leg);
        sources.set(place, known);
        return known;
      };
      return legs.flatMap((leg, place) => {
        const overstated = leg.facts.independentOf.some((other) => {
          const [one, beside] = [sourcesAt(place), sourcesAt(other)];
          return other === place || one === null || beside === null || shares(one, beside);
        });
        return overstated ? [{ finding: key, leg: place }] : [];
      });
    });
  },

  material_unlisted: (reading) => {
    const { doc, lists, legs } = reading;
    const documents = new Set(doc.materials.map(({ document }) => document));
    const ofRules = reading.documentsOf(() => true).filter(({ material }) => !lists.materials.has(material));
    const ofLegs = eachOnce(legs).flatMap((one) => {
      const { leg } = one;
      const captures = capturesOf(lists, leg);
      // A leg that can name no capture still names its document.
      if ("version" in leg && captures.length === 0) return documents.has(leg.target.document) ? [] : [at(one)];
      if (("standard" in leg || "occurrence" in leg || "connection" in leg) && captures.length === 0) return [at(one)];
      // canon:xpbt1b — What would fall due after its source ended is no longer owed
      return [...new Set([...captures, ...shownBeside(leg)])]
        .filter((capture) => {
          const material = lists.materials.get(capture);
          // A capture listed as another document's is not the document the leg says it rests on.
          return material === undefined || ("version" in leg && material.document !== leg.target.document);
        })
        .map((capture) => at(one, capture));
    });
    return [...ofLegs, ...ofRules];
  },

  passage_misstated: ({ lists, legs, reliedOn }) => {
    const relied = new Set(reliedOn.map(({ leg }) => leg));
    return legs
      .filter(({ leg }) => {
        if (!("passages" in leg)) return false;
        const { passages, target, version } = leg;
        if (!passages.some(({ quoted, extent }) => !blank(quoted) || hasNoWords(extent)))
          return (
            passages.length > 0 ||
            (relied.has(leg) && !materialsOf(lists, leg).some(({ travels }) => travels.as === "private_list"))
          );
        return (
          !passages.some(({ address }) => address === target.address) ||
          passages.some(
            (passage) => !isOwnAddress(passage) || (version !== "undetermined" && passage.capture !== version.capture),
          )
        );
      })
      .map((one) => at(one));
  },

  material_not_presentable: (reading) => {
    const { doc, lists, legs, reliedOn } = reading;
    // By each document, how the text of each standard held in it may be had, as the legs on them say.
    // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
    const held = new Map<Material["sha256"], Set<StandardAccess>>();
    for (const { leg } of legs)
      if ("standard" in leg)
        for (const material of leg.standard.heldIn)
          held.set(material, (held.get(material) ?? new Set()).add(leg.standard.access));
    // What a duty rests on may be another standard in the same document, whose access no leg states.
    const besides = new Set<Material["sha256"]>(
      legs.flatMap(({ leg }) =>
        "occurrence" in leg ? leg.occurrence.heldIn : "connection" in leg ? leg.connection.heldIn : [],
      ),
    );
    const words = (leg: CaseLeg): readonly (string | null)[] | null =>
      "passages" in leg ? leg.passages.map(({ quoted }) => quoted) : "standard" in leg ? [leg.standard.text] : null;
    return [
      ...eachOnce(reliedOn).flatMap((one) =>
        materialsOf(lists, one.leg)
          .filter(({ travels }) => travels.as === "fingerprint")
          .map(({ sha256: material }) => at(one, material)),
      ),
      // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
      ...reliedOn.flatMap((one) =>
        words(one.leg)?.every((quoted) => blank(quoted ?? "")) === true
          ? materialsOf(lists, one.leg)
              .filter(({ travels }) => travels.as === "passages_only")
              .map(({ sha256: material }) => at(one, material))
          : [],
      ),
      // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
      ...doc.materials
        .filter(({ is, sha256: one, travels }) =>
          travels.as === "passages_only"
            ? is === "observation" || (!besides.has(one) && disagrees(held.get(one), travels.access))
            : travels.as === "covered_copy"
              ? is === "observation"
              : (is === "document" || is === "observation") && travels.as.endsWith("_copy"),
        )
        .map(({ sha256: material }) => ({ material })),
      // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
      ...legs.flatMap((one) => {
        const quoted = "passages" in one.leg ? one.leg.passages.filter((passage) => !blank(passage.quoted)) : [];
        return [...new Set(quoted.map(({ capture }) => capture))]
          .filter((capture) => {
            const material = lists.materials.get(capture);
            return material !== undefined && material.travels.as === "whole" && material.text === null;
          })
          .map((capture) => at(one, capture));
      }),
      ...reading
        .documentsOf(() => true)
        .filter(({ material }) => lists.materials.get(material)?.travels.as === "fingerprint"),
      ...reading
        .documentsOf(
          () => true,
          (rule) => (hasOutcome(rule) ? restedOn(rule) : new Set()),
        )
        .filter(({ material }) => {
          const one = lists.materials.get(material);
          return one?.travels.as === "passages_only" || (one?.travels.as === "whole" && one.text === null);
        }),
    ];
  },

  original_carried: ({ doc, lists }) => {
    const withheld = withheldDigests(doc);
    // A cleaned copy shows what its original shows, so its rows tell nothing more.
    const hides = (one: Material["sha256"]): boolean => {
      const travels = lists.materials.get(one)?.travels;
      if (travels === undefined || ["whole", "cleaned_copy", "covered_copy"].includes(travels.as)) return false;
      return travels.as !== "photo_copy" || travels.covered;
    };
    const carried = new Set<Material["sha256"]>();
    const byCalculation: Place[] = [];
    for (const one of doc.calculations) {
      const { calculation, inputs, workbook } = one;
      let supplied =
        workbook !== null &&
        ((workbook.copy === workbook.original) !== workbook.nothingToClean || withheld.has(workbook.copy));
      const hidden = new Set<Material["sha256"]>();
      for (const input of inputs) {
        // Whether a table read from a covered copy tells what is covered needs the record, unless the case says so itself
        // by not carrying it for that.
        const isKeptFor = (one: Material["sha256"]): boolean =>
          input.carried !== true &&
          input.carried.notCarried === one &&
          lists.materials.get(one)?.travels.as === "covered_copy";
        const rowsOf = input.is === "table" ? input.readFrom.filter((one) => hides(one) || isKeptFor(one)) : [];
        for (const from of rowsOf) hidden.add(from);
        if (input.carried !== true) continue;
        for (const from of rowsOf) carried.add(from);
        const original = withheld.get(input.sha256);
        if (original === null) supplied = true;
        else if (original !== undefined) carried.add(original.sha256);
      }
      // A table's rows are told as well by a table made of them, and by the cells of a workbook they were put in.
      if (one.recipe === null || one.results.output.is === "table")
        for (const material of hidden) byCalculation.push({ material, calculation });
      if (supplied) byCalculation.push({ calculation });
    }
    // Every file the case carries as it was taken in.
    const whole = new Set(
      doc.materials.flatMap(({ sha256: one, travels }): readonly (Material["sha256"] | null)[] =>
        travels.as === "whole"
          ? [one, travels.container]
          : travels.as === "cleaned_copy" && travels.nothingToClean
            ? [one]
            : [],
      ),
    );
    for (const { is, sha256: one, text, travels } of doc.materials) {
      const { as } = travels;
      if (
        // The digest of a short text tells it, to whoever tries words until some give it.
        (text !== null && as !== "whole" && as !== "covered_copy") ||
        (is === "photo" && (as === "whole" || as === "cleaned_copy" || as === "covered_copy")) ||
        (is === "member_document" && (as === "whole" || as === "photo_copy")) ||
        (travels.as === "cleaned_copy" && (travels.copy === one) !== travels.nothingToClean) ||
        ((travels.as === "photo_copy" || travels.as === "covered_copy") && travels.copy === one) ||
        (travels.as === "covered_copy" && whole.has(travels.copy)) ||
        // Listed as whatever it is, a workbook as it was supplied is never carried.
        (as === "whole" && withheld.has(one))
      )
        carried.add(one);
    }
    return [...[...carried].map((material) => ({ material })), ...byCalculation];
  },

  original_fingerprint_told: ({ doc }) =>
    doc.materials.flatMap((one): readonly Place[] => {
      if (one.is === "observation") return [];
      const { is, travels, sealed, sha256: material } = one;
      // Stated alone, a fingerprint may be of either kind, by whether a copy would leave something out, which the record
      // knows; and a photo's always would.
      if (travels.as === "fingerprint" || travels.as === "passages_only")
        return is === "photo" && !sealed ? [{ material }] : [];
      const isAnother =
        travels.as === "private_list" ||
        (travels.as.endsWith("_copy") && !(travels.as === "cleaned_copy" && travels.nothingToClean));
      return sealed === isAnother ? [] : [{ material }];
    }),

  cover_unexplained: ({ doc }) =>
    doc.materials.flatMap((one): readonly Place[] => {
      if (one.is === "observation") return [];
      const { travels, sha256: material } = one;
      const isTwice = (all: readonly string[]): boolean => new Set(all).size < all.length;
      return travels.as === "covered_copy" &&
        (travels.covered.length === 0 || isTwice(travels.covered) || isTwice(travels.leftOut))
        ? [{ material }]
        : [];
    }),

  private_list_told: (reading) => {
    const { doc, lists, legs } = reading;
    const kept = new Set(
      doc.materials.filter(({ travels }) => travels.as === "private_list").map(({ sha256: one }) => one),
    );
    if (kept.size === 0) return [];
    const isKept = ({ sha256: one }: Material): boolean => kept.has(one);
    const named = (value: unknown): readonly Place[] => {
      const said = JSON.stringify(value);
      return [...kept].filter((one) => said.includes(JSON.stringify(one))).map((material) => ({ material }));
    };
    // The address of a place is made of its words, so that whoever tries some would find them.
    const isNamedWhole = ({ passages, target, version }: Extract<CaseLeg, { readonly version: unknown }>): boolean =>
      passages.length === 0 && version !== "undetermined" && target.address === wholeAddress(version.capture);
    const isAlone = ({ legs: its }: CaseDocument["chain"][number]): boolean => {
      const supports = its.filter(({ role }) => role === "supports");
      const rests = (leg: CaseLeg): boolean => "version" in leg && materialsOf(lists, leg).some(isKept);
      return supports.some(rests) && supports.every((leg) => "standard" in leg || rests(leg));
    };
    return [
      ...doc.materials
        .filter((one) => isKept(one) && one.is === "observation")
        .map(({ sha256: material }) => ({ material })),
      ...legs.flatMap((one) =>
        "version" in one.leg && isNamedWhole(one.leg)
          ? []
          : materialsOf(lists, one.leg)
              .filter(isKept)
              .map(({ sha256: material }) => at(one, material)),
      ),
      // What shows that a duty's law ended, or excused it, is told of its words, though the leg doesn't rest on it.
      ...legs.flatMap((one) =>
        shownBeside(one.leg)
          .filter((shown) => kept.has(shown))
          .map((shown) => at(one, shown)),
      ),
      ...doc.chain.filter(isAlone).map(({ key }) => ({ finding: key })),
      ...doc.calculations.flatMap((one) =>
        named(one).map(({ material }) => ({ material, calculation: one.calculation }) as Place),
      ),
      ...named([...doc.timeline.theyDid, ...(doc.leftOut?.events ?? [])]),
      ...named(doc.contradictions.flatMap(({ sides }) => sides.filter((side) => "says" in side))),
      ...reading.documentsOf(() => true).filter(({ material }) => kept.has(material as Material["sha256"])),
    ];
  },

  extract_differs: ({ doc, lists, legs }) => [
    ...unsoundExtracts(doc).map(({ sha256: material }) => ({ material })),
    ...legs.flatMap((one) => {
      const passages = "passages" in one.leg ? one.leg.passages : [];
      const wrong = passages.filter((passage) => {
        const material = lists.materials.get(passage.capture);
        if (material?.travels.as !== "register_extract") return false;
        const row = rowQuoted(material, passage);
        return row === null || !isOfCells(passage.quoted, row);
      });
      return [...new Set(wrong.map(({ capture }) => capture))].map((capture) => at(one, capture));
    }),
  ],

  standard_text_carried: (reading) => {
    const paid = notFree(reading);
    return reading.doc.materials
      .filter(({ sha256: one, travels: { as } }) => paid.has(one) && as !== "passages_only" && as !== "fingerprint")
      .map(({ sha256: material }) => ({ material }));
  },

  standard_passage_unrelied: (reading) => {
    const { doc, legs, reached } = reading;
    const paid = notFree(reading);
    const quoted = new Map<string, string[]>();
    const quote = (capture: string, words: string): void => {
      const held = quoted.get(capture);
      if (held === undefined) quoted.set(capture, [plain(words)]);
      else held.push(plain(words));
    };
    const unrelied: Place[] = [];
    for (const one of legs) {
      const { leg, finding } = one;
      const words: readonly (readonly [Material["sha256"], string])[] =
        "passages" in leg
          ? leg.passages.map((passage) => [passage.capture, passage.quoted] as const)
          : "standard" in leg
            ? leg.standard.heldIn.map((capture) => [capture, leg.standard.text ?? ""] as const)
            : [];
      const said = words.filter(([capture, text]) => paid.has(capture) && !blank(text));
      for (const [capture, text] of said) quote(capture, text);
      if (said.length > 0 && !reached.has(finding)) unrelied.push(at(one));
    }
    for (const { rules = [] } of doc.determinations)
      for (const { words, heldIn } of rules)
        for (const { document } of heldIn) if (paid.has(document)) quote(document, words ?? "");
    const sides = doc.contradictions.flatMap(({ sides: both }) =>
      both.flatMap((side) => {
        if (!("at" in side) || side.at.to !== "material" || !paid.has(side.at.material)) return [];
        const says = plain(side.says);
        const known = (quoted.get(side.at.material) ?? []).some((words) => words.includes(says));
        return known ? [] : [{ material: side.at.material }];
      }),
    );
    // canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
    const ofRules = reading
      .documentsOf(
        (one) => !ownFindings(doc, one).some((key) => [...reached].some((finding) => finding.key === key)),
        ({ words, heldIn }) => new Set(blank(words ?? "") ? [] : heldIn.map(({ document }) => document)),
        true,
      )
      .filter(({ material }) => paid.has(material));
    return [...unrelied, ...sides, ...ofRules];
  },

  // canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
  benchmark_called_violation: (reading) => {
    const { doc } = reading;
    const norms = new Norms(reading);
    const unfit = ({ loose, binding, beyond }: Measured): boolean => loose && !binding && !beyond;
    return [
      ...(saysViolation(doc.title) && unfit(norms.relied) ? [{}] : []),
      ...doc.chain
        .filter((one) => [one.claim, ...officeSaid(one)].some(saysViolation) && unfit(norms.of(one)))
        .map(({ key }) => ({ finding: key })),
      ...doc.determinations.flatMap(({ act, norms: judged, rules = [], cause, effect = null }, determination) => {
        const isDone = rules.some(
          ({ rows, open }, rule) =>
            [...rows.map(({ did }) => did?.says ?? ""), ...(open?.says ?? []).map(({ says }) => says)]
              .map(ownWords)
              .some(saysViolation) && unfit(norms.judgedBy(determination, rule)),
        );
        const isCalled = judged.some(
          ({ asked, done }, norm) =>
            [asked.says, done?.says ?? ""].map(ownWords).some(saysViolation) &&
            unfit(norms.judgedBy(determination, norm)),
        );
        // The act, in words, and why it fell short are of every norm it is judged by.
        const ofAll = [act.what, ...(cause === "not_established" ? [] : [cause.says]), effect?.says ?? ""];
        const isWhole = ofAll.map(ownWords).some(saysViolation) && unfit(norms.judgedBy(determination));
        return isDone || isCalled || isWhole ? [{ determination }] : [];
      }),
      ...doc.outcomes.flatMap(({ says }, outcome) =>
        saysViolation(ownWords(says)) && unfit(norms.ofOutcome(outcome)) ? [{ outcome }] : [],
      ),
      ...(["account", ...STATEMENTS] as const).flatMap((part) =>
        (part === "account" ? doc.account : doc.statements[part]).flatMap(({ text, cites }, sentence) =>
          saysViolation(ownWords(text)) && unfit(norms.cited(cites)) ? [{ part, sentence }] : [],
        ),
      ),
    ];
  },

  // canon:wbsmnh — A finding against an office names what the office is measured against
  office_finding_unsupported: ({ doc }) =>
    doc.chain
      .filter(({ againstOffice: against, legs }) => {
        if (against === null) return false;
        const { office, criteria, condition, cause, effect, recommendation } = against;
        const taken = [criteria, condition, cause, effect].filter((one) => one !== null && typeof one !== "string");
        // What the office had to do is never taken from what doesn't bind it: such a rule is compared with, not owed. One
        // of which it is undetermined whether it binds the office may be.
        // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
        // canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
        const isUnowed = criteria.legs.some((at) => {
          const leg = legs[at];
          return leg !== undefined && "standard" in leg && leg.standard.binding.answer === "benchmark";
        });
        return (
          [office, ...(recommendation === null ? [] : [recommendation])].some(blank) ||
          isUnowed ||
          taken.some((one) => blank(one.says) || one.legs.length === 0 || one.legs.some((leg) => leg >= legs.length))
        );
      })
      .map(({ key }) => ({ finding: key })),

  calculation_incomplete: ({ doc }) =>
    doc.calculations.filter((one) => !saysWhat(one) || !canBeMade(one)).map(({ calculation }) => ({ calculation })),

  custody_incomplete: ({ doc }) =>
    doc.materials.filter((one) => !saysWhence(one)).map(({ sha256: material }) => ({ material })),

  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  withheld_source_unexplained: ({ doc }) =>
    doc.materials
      .filter(({ source }) => {
        if (source === null || !("knows" in source)) return false;
        const genuine = "genuine" in source && source.genuine !== null ? [source.genuine.who, source.genuine.how] : [];
        return [...("words" in source.knows ? [source.knows.words] : []), ...genuine].some(blank);
      })
      .map(({ sha256: material }) => ({ material })),

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  self_attested_undisclosed: (reading) => {
    const { doc, lists, reliedOn } = reading;
    const keys = new Set([
      ...doc.findings.flatMap(({ key, role }) => (role === "relied_on" ? [key] : [])),
      ...reliedOn.map(({ finding }) => finding.key),
    ]);
    const relied = new Set([
      ...eachOnce(reliedOn).flatMap(({ leg }) => materialsOf(lists, leg)),
      ...reading
        .documentsOf((one) => ownFindings(doc, one).some((key) => keys.has(key)))
        .map(({ material }) => lists.materials.get(material)),
    ]);
    return doc.materials
      .filter((one) => {
        if (one.is === "observation") return false;
        const { selfAttested: said } = one;
        const isCoAttested = lackingVouchers(one).length === 0;
        if (said === null) return relied.has(one) && !isCoAttested;
        return !relied.has(one) || isCoAttested || blank(said.reason) || ("name" in said.by && blank(said.by.name));
      })
      .map(({ sha256: material }) => ({ material }));
  },

  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  capture_grade_differs: ({ doc, lists, legs }) => [
    ...doc.determinations.flatMap(({ rules = [] }, determination) =>
      rules.flatMap((rule) =>
        (hasOutcome(rule) ? rule.answers.flatMap(documentsLaid) : []).flatMap(({ document, copy }) => {
          const one = lists.materials.get(document);
          const letter = one === undefined || one.is === "observation" ? null : one.captureGrade;
          return one === undefined || copy === letter ? [] : [{ determination, material: document }];
        }),
      ),
    ),
    ...legs
      .filter(({ leg }) => {
        if (!("version" in leg)) return false;
        const documents = materialsOf(lists, leg).filter((one) => one.is !== "observation");
        const stated = leg.facts.own.capture.filter(({ kind }) => kind === "document_capture");
        return documents.length > 0 && stated.some((one) => !documents.some((of) => of.captureGrade === one.letter));
      })
      .map((one) => at(one)),
  ],

  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  acceptance_incomplete: ({ legs }) =>
    legs.filter(({ leg }) => "accepted" in leg && !isAcceptanceTold(leg.accepted)).map((one) => at(one)),

  left_out_inconsistent: ({ doc }) => inconsistentLeftOut(doc),
  determination_unsupported: ({ doc, resolves }) =>
    unsupportedDeterminations(doc, resolves).map((determination) => ({ determination })),

  determination_overstated: ({ doc }) => overstatedDeterminations(doc).map((determination) => ({ determination })),

  outcome_unsupported: ({ doc, resolves }) => unsupportedOutcomes(doc, resolves).map((outcome) => ({ outcome })),

  hour_told: ({ doc }) => hourTold(doc),

  calculation_not_borne_out: ({ doc, legs }) =>
    doc.calculations.filter(departs).flatMap(({ calculation }): readonly Place[] => {
      const resting = legs.filter(
        ({ leg: { target } }) => target.kind === "calculation" && target.calculation === calculation,
      );
      return resting.length === 0 ? [{ calculation }] : resting.map((one) => ({ ...at(one), calculation }));
    }),

  searched_inconsistent: ({ doc }) =>
    Object.entries(doc.searched.levels).every(([level, counts]) => {
      return (
        counts.outcome === outcomeOf(counts) &&
        counts.looked + counts.neverLooked + counts.undetermined === counts.subjects &&
        (level !== "documents" || counts.neverLooked === 0)
      );
    })
      ? []
      : [{}],

  lens_inconsistent: ({ doc, legs }) => {
    const { sets, statements, fingerprint } = doc.lens;
    const printed = new Set(statements.map(({ id }) => id));
    return [
      // A statement is in force by a set's adoption, so with no set there is none to print.
      ...(lensFingerprint(statements) !== fingerprint || (sets.length === 0 && statements.length > 0) ? [{}] : []),
      ...doc.chain
        .filter(({ appliedToClaim }) => appliedToClaim.some((statement) => !printed.has(statement)))
        .map(({ key }) => ({ finding: key })),
      ...legs
        .filter(({ leg }) => leg.facts.applied.some(({ statement }) => !printed.has(statement)))
        .map((one) => at(one)),
    ];
  },

  machine_drafts_inconsistent: ({ doc, chain }) => {
    const seen = new Set<string>();
    return doc.machineDrafts.flatMap(({ part }) => {
      const named = typeof part === "string" ? part : null;
      const finding = typeof part === "string" ? null : part.finding;
      const entry = JSON.stringify([named, finding]);
      const again = seen.has(entry);
      seen.add(entry);
      return again || (finding !== null && !chain.has(finding)) ? [{ finding }] : [];
    });
  },

  reference_unlisted: (reading) => {
    const { doc, chain, lists } = reading;
    const items = [...doc.timeline.theyDid, ...doc.timeline.weDid];
    return [
      ...doc.contradictions.flatMap(({ findings, sides, acknowledged: { by } }) => [
        ...findings.filter((finding) => !chain.has(finding)).map((finding) => ({ finding })),
        ...sides.flatMap((side) => ("at" in side && (blank(side.says) || !reading.resolves(side.at)) ? [{}] : [])),
        ...(findings.length === 0 || ("name" in by && blank(by.name)) ? [{}] : []),
      ]),
      ...items.flatMap(({ source }) =>
        source === "team_record" || lists.materials.has(source.material) ? [] : [{ material: source.material }],
      ),
      ...doc.people
        .filter(
          ({ name, title, basis, cites }) =>
            // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
            (name === null && title === undefined) ||
            [name, title].some((one) => one != null && blank(one)) ||
            (cites.length === 0 && SHOWN.includes(basis)) ||
            !cites.every((cite) => reading.resolves(cite)),
        )
        .map(() => ({})),
      ...unfounded(reading).map(() => ({})),
      ...doc.calculations.flatMap(({ inputs }) =>
        inputs.flatMap(({ readFrom, carried }) => {
          if (carried === true) return [];
          const material = lists.materials.get(carried.notCarried);
          const gives = material !== undefined && readFrom.includes(material.sha256) && material.travels.as !== "whole";
          return gives ? [] : [{ material: carried.notCarried }];
        }),
      ),
    ];
  },

  person_fact_not_quoted: ({ doc, chain, lists }) =>
    doc.people
      .filter(({ beside }) => beside !== undefined)
      .filter(
        ({ cites }) =>
          !cites.some((cite) => {
            const leg = cite.to === "leg" ? chain.get(cite.finding)?.legs[cite.leg] : undefined;
            // What a member wrote of what they saw is no document's words, and nobody else can read it there.
            const isQuoting =
              leg !== undefined &&
              "passages" in leg &&
              leg.passages.some(
                ({ quoted, capture }) => !blank(quoted) && lists.materials.get(capture)?.is !== "observation",
              );
            return isQuoting && leg.role === "supports";
          }),
      )
      .map(() => ({})),

  metadata_missing: ({ doc }) =>
    [
      ...[doc.title, doc.addressed.to, doc.addressed.for, doc.area],
      ...[doc.stakes.team, doc.stakes.matter].flatMap((stake) => (stake === null ? [] : [stake.says])),
      ...doc.actions.map(({ what }) => what),
      // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
      ...doc.thinking.flatMap((one) => {
        if (one.is === "withheld") return [];
        if (one.is === "question") return [one.text];
        return [
          one.text,
          ...(typeof one.why === "string" ? [one.why] : []),
          ...("name" in one.by ? [one.by.name] : []),
        ];
      }),
    ].some(blank)
      ? [{}]
      : [],

  previous_edition_missing: ({ doc }) => ((doc.previous?.edition ?? 0) === doc.edition - 1 ? [] : [{}]),

  statement_missing: ({ doc }) =>
    STATEMENTS.filter(
      (part) => (part !== "what_changed" || doc.edition > 1) && doc.statements[part].every(({ text }) => blank(text)),
    ).map((part) => ({ part })),

  tie_unattested: ({ doc }) => (doc.ties.some(({ signs }) => signs) ? [] : [{}]),

  sentence_framed: ({ doc }) =>
    (["account", ...STATEMENTS] as const)
      .filter((part) => part !== "acknowledgment")
      .flatMap((part) =>
        (part === "account" ? doc.account : doc.statements[part]).flatMap(({ cites }, sentence) =>
          cites.some(({ to }) => to === "lens") ? [{ part, sentence }] : [],
        ),
      ),

  claim_not_shown: ({ refused: texts }) =>
    texts.flatMap(({ is, says: said }) =>
      typeof is === "object" && "claim" in is ? [{ finding: is.claim, said }] : [],
    ),

  words_not_shown: ({ refused: texts }) =>
    texts.flatMap(({ is, says: said }): readonly Place[] => {
      if (is === "title") return [{ said }];
      if ("claim" in is) return [];
      return "calculation" in is ? [{ calculation: is.calculation, said }] : [{ ...is, said }];
    }),

  sentence_unsupported: inSentences("sentence_unsupported"),
  sentence_fact_not_cited: inSentences("sentence_fact_not_cited"),
  sentence_contradicted: inSentences("sentence_contradicted"),
};

/** What a case says of facts about people that doesn't hold together: one that is blank, or names no finding of the case
 *  that it is material to; and a reason for naming somebody beside such a fact that is blank, or where none is given. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
function unfounded(reading: Reading): readonly unknown[] {
  const { people, personFacts = [] } = reading.doc;
  return [
    ...personFacts.filter(
      ({ fact, why, cites }) =>
        blank(fact) ||
        blank(why) ||
        !cites.some(({ to }) => to === "finding") ||
        !cites.every((cite) => reading.resolves(cite)),
    ),
    ...people.filter(({ beside }) => beside !== undefined && (blank(beside) || personFacts.length === 0)),
  ];
}

const RECORD_CHECKS: Readonly<Record<RecordCheck, true>> = {
  counsel_matter: true,
  finding_moved: true,
  contradiction_undisclosed: true,
  material_not_in_use: true,
  source_not_consented: true,
  withheld_source_misstated: true,
  self_attested_misstated: true,
  withdrawal_waiting: true,
  person_without_basis: true,
  acceptance_lapsed: true,
  statement_unconfirmed: true,
  copy_outdated: true,
  home_details_unchecked: true,
  home_detail_told: true,
  person_fact_unsaid: true,
  unpublished_reference: true,
  independence_misstated: true,
  edition_misstated: true,
  tie_undisclosed: true,
  standard_misstated: true,
  stake_misstated: true,
  extract_misstated: true,
  calculation_misstated: true,
  actions_misstated: true,
  determination_misstated: true,
  left_out_misstated: true,
  conclusion_contradicted: true,
  outcome_misstated: true,
  lens_misstated: true,
  marking_unconfirmed: true,
  searched_misstated: true,
  machine_drafts_misstated: true,
  framing_carried: true,
};

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS: {
  readonly document: readonly DocumentCheck[];
  readonly stated: readonly StatedCheck[];
  readonly record: readonly RecordCheck[];
} = Object.freeze({
  document: Object.freeze(Object.keys(JUDGES) as DocumentCheck[]),
  stated: STATED_CHECKS,
  record: Object.freeze(Object.keys(RECORD_CHECKS) as RecordCheck[]),
});

// canon:36t8tj — The checks before signing
export function checkCaseDocument(document: CaseDocument): readonly CheckFault[] {
  const reading = new Reading(document);
  return CHECKS.document.flatMap((check) =>
    [...new Map(JUDGES[check](reading).map((one) => [JSON.stringify(one), one])).values()].map((place) => ({
      check,
      finding: null,
      leg: null,
      material: null,
      calculation: null,
      determination: null,
      outcome: null,
      axis: null,
      part: null,
      sentence: null,
      exclusion: null,
      contradiction: null,
      hour: null,
      ...place,
    })),
  );
}

/** The document with the author and the source of each paper by the one name that `called` gives them, that name among the
 *  people named; or `null` where it knows none of them. */
function byOneName(document: CaseDocument, called: (written: string) => string | null): CaseDocument | null {
  const put = new Set<string>();
  const asOne = <T>(who: T): T => {
    const name = typeof who === "object" && who !== null && "named" in who ? called(String(who.named)) : null;
    if (name === null) return who;
    put.add(name);
    return { ...who, named: name };
  };
  const materials = document.materials.map(
    (one) => ({ ...one, author: asOne(one.author), source: asOne(one.source) }) as Material,
  );
  const people = [...put].map((name): CaseDocument["people"][number] => ({ name, basis: "consent", cites: [] }));
  return put.size === 0 ? null : { ...document, materials, people: [...document.people, ...people] };
}
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function wordOfOne(
  document: CaseDocument,
  called: (written: string) => string | null,
): readonly { readonly finding: string; readonly leg: number }[] {
  const named = byOneName(document, called);
  if (named === null) return [];
  const apart = (of: CaseDocument) =>
    JUDGES.independence_overstated(new Reading(of)).flatMap(({ finding = null, leg = null }) =>
      finding === null || leg === null ? [] : [{ finding, leg }],
    );
  const told = new Set(apart(document).map((at) => JSON.stringify(at)));
  return apart(named).filter((at) => !told.has(JSON.stringify(at)));
}
