// The publication checks: those judged from the case document alone, each a function over one reading of it, and the
// names of those that need the record. One version names both lists, so a check that comes, goes or changes is a new
// version; a check whose name no function answers to does not compile.

import { sha256 } from "@civicsmith/kernel-grammar";
import {
  type Axis,
  againstBar,
  type ChainFacts,
  type FrozenStrength,
  freezeStrength,
  gradeChain,
  gradeFinding,
  type Strength,
} from "@civicsmith/slice-basis";
import type {
  CaseDocument,
  CaseFinding,
  CaseLeg,
  ChainFinding,
  CheckFault,
  Cite,
  DocumentCheck,
  LevelSearched,
  Material,
  NamedPerson,
  RecordCheck,
  SearchOutcome,
  Sentence,
  SentenceFault,
  StatementKind,
} from "../contract.ts";
import { LEVELS } from "./content.ts";
import { lensFingerprint } from "./digests.ts";
import { caseEvidence } from "./evidence.ts";
import { hasNoWords, isOwnAddress } from "./extracted-text.ts";
import { capturesOf, chainFacts, type Lists, listsOf, materialsOf, withheldDigests } from "./facts.ts";
import { writeFinding } from "./finding.ts";
import { checkSentences } from "./sentences.ts";
import { plain } from "./stated.ts";
import { onlySeen } from "./visible.ts";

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
const blank = (text: string): boolean => plain(onlySeen(text)) === "";

type LegAt = { readonly finding: ChainFinding; readonly leg: CaseLeg; readonly place: number };

/** One reading of a document, which every check is asked over. */
class Reading {
  readonly doc: CaseDocument;
  readonly lists: Lists;
  readonly facts: ChainFacts;
  readonly chain: ReadonlyMap<string, ChainFinding>;
  readonly legs: readonly LegAt[];
  /** The legs of every finding a relied-on one comes to rest on, itself among them, to the chain's whole depth. */
  // canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
  readonly reliedOn: readonly LegAt[];
  /** Every finding that one of the case is, or comes to rest on. */
  readonly reached: ReadonlySet<ChainFinding>;
  readonly sentences: readonly { readonly part: Part; readonly faults: readonly SentenceFault[] }[];
  readonly #resolves: (cite: Cite) => boolean;
  readonly #strengths: ReadonlyMap<string, Strength>;

  constructor(doc: CaseDocument) {
    this.doc = doc;
    this.lists = listsOf(doc);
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
      ...STATEMENTS.map((part) => ({ part, faults: checkSentences(doc.statements[part], evidence) })),
    ];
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

  resolves(cite: Cite): boolean {
    return this.#resolves(cite);
  }

  strengthOf(key: string): FrozenStrength | null {
    const read = this.#strengths.get(key);
    return read === undefined ? null : freezeStrength(read);
  }
}

const at = ({ finding, place }: LegAt, material: Material["sha256"] | null = null): Place => ({
  finding: finding.key,
  leg: place,
  material,
});

/** The faults of a sentence check, each in the part it was found in. */
const inSentences =
  (code: SentenceFault["code"]) =>
  ({ sentences }: Reading): readonly Place[] =>
    sentences.flatMap(({ part, faults }) =>
      [...new Set(faults.filter((fault) => fault.code === code).map((fault) => fault.sentence))].map((sentence) => ({
        part,
        sentence,
      })),
    );

/** Names two sides may share though written apart by case or space. */
const sameName = (name: string): string => plain(name).toLowerCase();

/** The people whose word a leg is, by the names the document gives them: a member credited by a name, and a writer or
 *  a source that the case lists among the people it names. An office's name is no person's: two documents of one body
 *  may be separate evidence. */
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
function speakersOf(doc: CaseDocument, materials: readonly Material[]): ReadonlySet<string> {
  const people = new Set(doc.people.map(({ name }) => sameName(name)));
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
function sourcesOf({ doc, lists }: Reading, leg: CaseLeg): ReadonlySet<string> {
  const materials = materialsOf(lists, leg);
  return new Set([
    ...("version" in leg ? [`document ${leg.target.document}`, `passage ${leg.target.address}`] : []),
    ...(leg.target.kind === "calculation" ? [`calculation ${leg.target.calculation}`] : []),
    ...capturesOf(leg).map((capture) => `capture ${capture}`),
    ...materials.flatMap(({ sha256, document, origin }) => [
      `capture ${sha256}`,
      `document ${document}`,
      ...(origin === null ? [] : [`address ${origin}`]),
    ]),
    ...[...speakersOf(doc, materials)].map((name) => `word of ${name}`),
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

/** Whether a document says all it must of where it came from: each hop and who made it, who wrote it, its source, and
 *  who vouches for it. A name withheld is said by its reason. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function saysWhence({ custody, author, source, attestations }: Material): boolean {
  const said: string[] = [];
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
  return custody.length > 0 && !said.some(blank);
}

// What a person may be named for that the case itself has to show.
const SHOWN: readonly NamedPerson["basis"][] = ["act", "position", "tie", "interest"];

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

  strength_differs: (reading) =>
    reading.doc.findings.flatMap(({ key, strength }) => {
      const read = reading.strengthOf(key);
      if (read === null) return [];
      return AXES.filter(
        (axis) => read[axis].state !== strength[axis].state || read[axis].letter !== strength[axis].letter,
      ).map((axis) => ({ finding: key, axis }));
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
  evidence_unreached: ({ doc, lists, legs, reached }) => {
    const calculations = new Set<string>();
    const materials = new Set<Material>();
    const documents = new Set<string>();
    for (const { finding, leg } of legs) {
      if (!reached.has(finding)) continue;
      if (leg.target.kind === "calculation") {
        if (calculations.has(leg.target.calculation)) continue;
        calculations.add(leg.target.calculation);
      }
      for (const material of materialsOf(lists, leg)) materials.add(material);
      // A leg that can name no capture still names its document.
      if ("version" in leg && capturesOf(leg).length === 0) documents.add(leg.target.document);
    }
    return [
      ...doc.chain.filter((one) => !reached.has(one)).map(({ key }) => ({ finding: key })),
      ...doc.materials
        .filter((one) => !materials.has(one) && !documents.has(one.document))
        .map(({ sha256: material }) => ({ material })),
      ...doc.calculations.filter(({ calculation }) => !calculations.has(calculation)).map(() => ({})),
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
  anonymous_uncorroborated: ({ doc, facts, reliedOn }) =>
    [...new Set(reliedOn.map(({ finding }) => finding))].flatMap((finding) => {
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
    }),

  independence_overstated: (reading) =>
    reading.doc.chain.flatMap(({ key, legs }) => {
      const sources = new Map<number, ReadonlySet<string>>();
      const sourcesAt = (place: number): ReadonlySet<string> | null => {
        const leg = legs[place];
        if (leg === undefined) return null;
        const known = sources.get(place) ?? sourcesOf(reading, leg);
        sources.set(place, known);
        return known;
      };
      return legs.flatMap((leg, place) => {
        const overstated = leg.facts.independentOf.some((other) => {
          const [one, beside] = [sourcesAt(place), sourcesAt(other)];
          return other === place || one === null || beside === null || [...one].some((source) => beside.has(source));
        });
        return overstated ? [{ finding: key, leg: place }] : [];
      });
    }),

  material_unlisted: ({ doc, lists, legs }) => {
    const documents = new Set(doc.materials.map(({ document }) => document));
    return legs.flatMap((one) => {
      const { leg } = one;
      const captures = capturesOf(leg);
      // A leg that can name no capture still names its document.
      if ("version" in leg && captures.length === 0) return documents.has(leg.target.document) ? [] : [at(one)];
      if (("standard" in leg || "occurrence" in leg || "connection" in leg) && captures.length === 0) return [at(one)];
      return captures
        .filter((capture) => {
          const material = lists.materials.get(capture);
          // A capture listed as another document's is not the document the leg says it rests on.
          return material === undefined || ("version" in leg && material.document !== leg.target.document);
        })
        .map((capture) => at(one, capture));
    });
  },

  passage_misstated: ({ legs, reliedOn }) => {
    const relied = new Set(reliedOn.map(({ leg }) => leg));
    return legs
      .filter(({ leg }) => {
        if (!("passages" in leg)) return false;
        const { passages, target, version } = leg;
        if (!passages.some(({ quoted, extent }) => !blank(quoted) || hasNoWords(extent)))
          return relied.has(leg) || passages.length > 0;
        return (
          !passages.some(({ address }) => address === target.address) ||
          passages.some(
            (passage) => !isOwnAddress(passage) || (version !== "undetermined" && passage.capture !== version.capture),
          )
        );
      })
      .map((one) => at(one));
  },

  material_not_presentable: ({ doc, lists, legs, reliedOn }) => [
    ...reliedOn.flatMap((one) =>
      materialsOf(lists, one.leg)
        .filter(({ travels }) => travels.as === "fingerprint")
        .map(({ sha256: material }) => at(one, material)),
    ),
    // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
    ...doc.materials
      .filter(({ is, travels: { as } }) => (is === "document" || is === "observation") && as.endsWith("_copy"))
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
  ],

  original_carried: ({ doc }) => {
    const withheld = withheldDigests(doc);
    const carried = doc.calculations.flatMap(({ inputs }) =>
      inputs.flatMap((input) => (input.carried === true ? (withheld.get(input.sha256) ?? []) : [])),
    );
    return [
      ...doc.materials
        .filter(
          ({ is, travels }) =>
            (is === "photo" && travels.as !== "photo_copy" && travels.as !== "fingerprint") ||
            (is === "member_document" && travels.as !== "cleaned_copy" && travels.as !== "fingerprint"),
        )
        .map(({ sha256: material }) => ({ material })),
      ...[...new Set(carried)].map(({ sha256: material }) => ({ material })),
    ];
  },

  custody_incomplete: ({ doc }) =>
    doc.materials.filter((one) => !saysWhence(one)).map(({ sha256: material }) => ({ material })),

  calculation_undisclosed: ({ lists, reliedOn }) =>
    reliedOn
      .filter(({ leg: { target } }) => {
        const calculation = target.kind === "calculation" ? lists.calculations.get(target.calculation) : undefined;
        return calculation !== undefined && calculation.recomputed !== "agrees" && blank(calculation.disclosed ?? "");
      })
      .map((one) => at(one)),

  searched_inconsistent: ({ doc }) =>
    LEVELS.every((level) => {
      const counts = doc.searched.levels[level];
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
      ...doc.contradictions.flatMap(({ findings, sides }) => [
        ...findings.filter((finding) => !chain.has(finding)).map((finding) => ({ finding })),
        ...sides.filter((side) => "at" in side && !reading.resolves(side.at)).map(() => ({})),
      ]),
      ...items.flatMap(({ source }) =>
        source === "team_record" || lists.materials.has(source.material) ? [] : [{ material: source.material }],
      ),
      ...doc.people
        .filter(
          ({ name, basis, cites }) =>
            blank(name) ||
            (cites.length === 0 && SHOWN.includes(basis)) ||
            !cites.every((cite) => reading.resolves(cite)),
        )
        .map(() => ({})),
      ...doc.calculations.flatMap(({ inputs }) =>
        inputs.flatMap(({ sha256: input, carried }) => {
          if (carried === true) return [];
          const material = lists.materials.get(carried.notCarried);
          const isOf = material !== undefined && (material.sha256 === input || material.text === input);
          return isOf && material.travels.as !== "whole" ? [] : [{ material: carried.notCarried }];
        }),
      ),
    ];
  },

  metadata_missing: ({ doc }) => ([doc.title, doc.addressed.to, doc.addressed.for, doc.area].some(blank) ? [{}] : []),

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

  sentence_unsupported: inSentences("sentence_unsupported"),
  sentence_fact_not_cited: inSentences("sentence_fact_not_cited"),
  sentence_contradicted: inSentences("sentence_contradicted"),
};

const RECORD_CHECKS: Readonly<Record<RecordCheck, true>> = {
  counsel_matter: true,
  finding_moved: true,
  contradiction_undisclosed: true,
  material_not_in_use: true,
  source_not_consented: true,
  withdrawal_waiting: true,
  person_without_basis: true,
  acceptance_lapsed: true,
  statement_repeated: true,
  copy_outdated: true,
  unpublished_reference: true,
  independence_misstated: true,
  edition_misstated: true,
  tie_undisclosed: true,
  lens_misstated: true,
  searched_misstated: true,
  machine_drafts_misstated: true,
  framing_carried: true,
};

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS: { readonly document: readonly DocumentCheck[]; readonly record: readonly RecordCheck[] } =
  Object.freeze({
    document: Object.freeze(Object.keys(JUDGES) as DocumentCheck[]),
    record: Object.freeze(Object.keys(RECORD_CHECKS) as RecordCheck[]),
  });

// canon:36t8tj — The checks before signing
export function checkCaseDocument(document: CaseDocument): readonly CheckFault[] {
  const reading = new Reading(document);
  return CHECKS.document.flatMap((check) =>
    JUDGES[check](reading).map((place) => ({
      check,
      finding: null,
      leg: null,
      material: null,
      axis: null,
      part: null,
      sentence: null,
      ...place,
    })),
  );
}
