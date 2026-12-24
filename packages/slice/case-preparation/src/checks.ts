// The publication checks, all of them, over a case document: those of the document alone, which `slice/case-document`
// makes, and one function here for each that needs the record. Each of these holds what a document states against the
// case as it would be composed now, so a case being checked and one prepared a season ago are judged by one function.

import { withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  CASE_FORMAT,
  type CaseDocument,
  CHECKS,
  type ChainFinding,
  type CheckFault,
  checkCaseDocument,
  type DocumentCheck,
  type Material,
  type RecordCheck,
  recordsNamed,
  type Sentence,
  writeFinding,
} from "@civicsmith/slice-case-document";
import type { MissingToldTo } from "@civicsmith/slice-case-drafts";
import { tellsCovered } from "@civicsmith/slice-content";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import { editionAsSigned, editionsNaming, nextEdition } from "@civicsmith/slice-publication";
import type { CaseFault } from "../contract.ts";
import { tokenOf } from "./attest.ts";
import { keyOfFinding } from "./chain.ts";
import type { Composition } from "./compose.ts";
import { type Stated, unitsOf } from "./materials.ts";
import { keyOf } from "./values.ts";

/** What a case is judged by: the document stated, and the case as composed now. */
export type Judged = { readonly document: CaseDocument; readonly now: Composition };

type Place = Partial<Omit<CheckFault, "check" | "hour">> & { readonly name?: string };
const HERE: readonly Place[] = [{}];
const NOWHERE = {
  finding: null,
  leg: null,
  material: null,
  calculation: null,
  determination: null,
  outcome: null,
  axis: null,
  part: null,
  sentence: null,
} as const;

const isSame = (a: unknown, b: unknown): boolean => keyOf(a ?? null) === keyOf(b ?? null);
const hereUnless = (holds: boolean): readonly Place[] => (holds ? [] : HERE);

/** Each document of the case as stated, with the same document as it would be stated now; `null` where it is gone. */
function materials({ document, now }: Judged): readonly { readonly stated: Material; readonly now: Material | null }[] {
  const at = new Map(now.document.materials.map((one) => [one.document, one]));
  return document.materials.map((stated) => ({ stated, now: at.get(stated.document) ?? null }));
}
const wrongIn = (judged: Judged, isWrong: (stated: Material, now: Material) => boolean): readonly Place[] =>
  materials(judged).flatMap(({ stated, now }) =>
    now !== null && isWrong(stated, now) ? [{ material: stated.sha256 }] : [],
  );

/** Each finding of the chain as stated, with the same one as it would be stated now. */
function findings({
  document,
  now,
}: Judged): readonly { readonly stated: ChainFinding; readonly now: ChainFinding | null }[] {
  const at = new Map(now.document.chain.map((one) => [one.key, one]));
  return document.chain.map((stated) => ({ stated, now: at.get(stated.key) ?? null }));
}
/** The legs of which one part, as `slice/case-document` states it, is otherwise now. */
const legsWrong = (judged: Judged, part: "accepted" | "published" | "standard"): readonly Place[] =>
  findings(judged).flatMap(({ stated, now }) =>
    stated.legs.flatMap((leg, at) => {
      const held = part in leg ? (leg as unknown as Record<string, unknown>)[part] : undefined;
      const other = now?.legs[at] as unknown as Record<string, unknown> | undefined;
      return held === undefined || other === undefined || isSame(held, other[part])
        ? []
        : [{ finding: stated.key, leg: at }];
    }),
  );

/** What of a source is stated, but for how they know and what shows their document genuine, which have a check of their
 *  own. */
const sourceOf = ({ source, author, custody, origin }: Material): unknown => [
  source === null || !("withheld" in source) ? source : { withheld: source.withheld, reason: source.reason },
  author,
  custody.map(({ who }) => ("member" in Object(who) ? "member" : who)),
  origin,
];
const knownOf = ({ source, attestations }: Material): unknown => [
  source !== null && "withheld" in source ? { ...source, receipts: null } : null,
  attestations.flatMap((one) => ("knowsSource" in one ? [one.knowsSource] : [])),
];

const textOf = (sentences: readonly Sentence[]): string => sentences.map(({ text }) => text.trim()).join("\n");

/** One function for each check that needs the record: a check with none does not compile. Each answers where it fails. */
// canon:36t8tj — The checks before signing
// canon:s6dgdk — Checks other parts assign to publication run with these
const RECORD: { readonly [Check in RecordCheck]: (judged: Judged, names: readonly string[]) => readonly Place[] } = {
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  counsel_matter: ({ now }) => {
    const { counselMatter } = now.asked.shelf.state.given;
    const limited = [...now.gathered.findings.values()].filter(
      ({ question }) => question?.limitedTo?.some(counselMatter) === true,
    );
    return [
      ...(counselMatter(now.asked.shelf.project) ? HERE : []),
      ...limited.map(({ id }) => ({ finding: keyOfFinding(id) })),
    ];
  },
  // canon:enk06k — Only a concluded finding may be a member of a case
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  finding_moved: (judged) => {
    const { document, now } = judged;
    const strengths = new Map(now.document.findings.map((one) => [one.key, one.strength]));
    const isAsRead = (stated: ChainFinding, other: ChainFinding) =>
      writeFinding(stated, CASE_FORMAT) === writeFinding(other, CASE_FORMAT) &&
      isSame(
        stated.legs.map(({ facts: { own, hunch, applied } }) => [own, hunch, applied]),
        other.legs.map(({ facts: { own, hunch, applied } }) => [own, hunch, applied]),
      );
    const moved = findings(judged).filter(({ stated, now: other }) => other === null || !isAsRead(stated, other));
    const regraded = document.findings.filter(({ key, strength }) => !isSame(strength, strengths.get(key)));
    const keys = new Set([
      ...now.gathered.entries
        .filter(({ stands }) => stands === "not_concluded")
        .map(({ question }) => keyOfFinding(question)),
      ...now.findings.filter(({ isConcluded }) => !isConcluded).map(({ finding }) => finding.key),
      ...moved.map(({ stated }) => stated.key),
      ...regraded.map(({ key }) => key),
    ]);
    return [...[...keys].sort().map((finding) => ({ finding })), ...hereUnless(isSame(document.bar, now.document.bar))];
  },
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  contradiction_undisclosed: ({ document, now }) => {
    if (now.unread.has("contradictions")) return HERE;
    const as = (all: CaseDocument["contradictions"]) =>
      all.map(
        ({ publisherSays, ...one }) => (void publisherSays, { finding: one.findings[0] ?? null, held: keyOf(one) }),
      );
    const stated = new Set(as(document.contradictions).map(({ held }) => held));
    const held = new Set(as(now.document.contradictions).map((one) => one.held));
    return [
      ...as(now.document.contradictions).filter((one) => !stated.has(one.held)),
      ...as(document.contradictions).filter((one) => !held.has(one.held)),
    ].map(({ finding }) => ({ finding }));
  },
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  material_not_in_use: (judged) => [
    ...[...judged.now.materials.held].flatMap((id) => {
      const material = judged.now.materials.stated.get(id)?.material.sha256;
      return material === undefined ? [] : [{ material }];
    }),
    ...materials(judged).flatMap(({ stated, now }) => (now === null ? [{ material: stated.sha256 }] : [])),
    ...wrongIn(
      judged,
      (stated, now) => "releases" in stated && "releases" in now && !isSame(stated.releases, now.releases),
    ),
  ],
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  source_not_consented: (judged) => wrongIn(judged, (stated, now) => !isSame(sourceOf(stated), sourceOf(now))),
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  withheld_source_misstated: (judged) => wrongIn(judged, (stated, now) => !isSame(knownOf(stated), knownOf(now))),
  // canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
  self_attested_misstated: (judged) =>
    wrongIn(
      judged,
      (stated, now) =>
        "selfAttested" in stated &&
        "selfAttested" in now &&
        stated.selfAttested !== null &&
        !isSame(stated.selfAttested, now.selfAttested),
    ),
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  withdrawal_waiting: ({ document, now }) =>
    hereUnless(
      withdrawalsWaiting(
        now.asked.shelf.state.given.sources,
        document.materials.map((one) => one.document),
      ).length === 0,
    ),
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  person_without_basis: ({ document, now }, names) => [
    ...names.map((name) => ({ name })),
    ...hereUnless(isSame(creditsIn(document), creditsIn(now.document))),
  ],
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  acceptance_lapsed: (judged) => [
    ...judged.now.findings.flatMap(({ finding, lapsed }) => lapsed.map((leg) => ({ finding: finding.key, leg }))),
    ...legsWrong(judged, "accepted"),
  ],
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
  // canon:r61a2m — The acknowledgment is fresh for each edition
  statement_repeated: ({ document, now }) => {
    if (document.previous === null) return [];
    const before = editionAsSigned(now.asked.shelf.state.given.publication, {
      case: document.case,
      edition: document.previous.edition,
    });
    if (!before.ok) return [];
    return (["left_out", "acknowledgment"] as const).flatMap((part) => {
      const mine = textOf(document.statements[part]);
      return mine !== "" && mine === textOf(before.value.document.statements[part]) ? [{ part }] : [];
    });
  },
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  copy_outdated: (judged) => {
    const outdated = wrongIn(
      judged,
      (stated, now) =>
        stated.sha256 !== now.sha256 ||
        stated.text !== now.text ||
        !isSame(stated.travels, now.travels) ||
        ("sealed" in stated && "sealed" in now && stated.sealed !== now.sealed),
    );
    const told = [...judged.now.materials.stated.values()].flatMap((one) =>
      tellsOriginal(judged, one) ? [{ material: one.material.sha256 }] : [],
    );
    return [...outdated, ...told];
  },
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  home_details_unchecked: (judged) =>
    wrongIn(
      judged,
      (stated, now) => "leftVisible" in stated && "leftVisible" in now && !isSame(stated.leftVisible, now.leftVisible),
    ),
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  home_detail_told: ({ document, now }) => {
    const { contents } = now.asked.shelf.state.given;
    const covered = document.materials.flatMap(({ document: id, travels }) =>
      travels.as === "covered_copy" ? [{ document: id, copy: travels.copy }] : [],
    );
    if (covered.length === 0) return [];
    const { chain, materials: evidence, ...rest } = document;
    const texts: { readonly at: Place; readonly text: string }[] = [
      ...chain.map((one) => ({ at: { finding: one.key }, text: stringsIn(one).join("\n") })),
      ...evidence.map((one) => ({ at: { material: one.sha256 }, text: stringsIn(one).join("\n") })),
      { at: {}, text: stringsIn(rest).join("\n") },
      ...now.calculations.flatMap(({ calculation, files }) =>
        [...files.values()].map((text) => ({ at: { calculation: calculation.calculation }, text })),
      ),
      ...[...now.materials.stated.values()].flatMap((one) => {
        const cited = now.gathered.documents.get(one.document);
        const units =
          one.material.travels.as !== "whole" || cited === undefined
            ? null
            : unitsOf(now.asked.shelf, now.asked.ctx, cited, one.material.travels);
        return units === null
          ? []
          : [{ at: { material: one.material.sha256 }, text: units.map(({ text }) => text).join("\n") }];
      }),
    ];
    const tells = tellsCovered(
      contents,
      covered,
      texts.map(({ text }) => text),
    );
    return unique(texts.filter((_, at) => tells[at] === true).map(({ at }) => at));
  },
  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  unpublished_reference: ({ document, now }) => {
    const stated = new Set<string>(recordsNamed(document).map(({ id }) => id));
    const isPublic = (id: string) =>
      stated.has(id) ||
      editionsNaming(now.asked.shelf.state.given.publication, { id: id as Id<string> }, null, 1).items.length > 0;
    return unique(
      wordsIn(document).flatMap(({ at, text }) => ((text.match(RECORD_ID) ?? []).every(isPublic) ? [] : [at])),
    );
  },
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  independence_misstated: (judged) =>
    findings(judged).flatMap(({ stated, now }) =>
      now === null ||
      (isSame(stated.independence, now.independence) &&
        isSame(
          stated.legs.map(({ facts }) => facts.independentOf),
          now.legs.map(({ facts }) => facts.independentOf),
        ))
        ? []
        : [{ finding: stated.key }],
    ),
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  edition_misstated: (judged) => {
    const { document, now } = judged;
    const next = nextEdition(now.asked.shelf.state.given.publication, document.case);
    const isNext = next.edition === document.edition && isSame(next.previous, document.previous);
    return [...hereUnless(isNext), ...legsWrong(judged, "published")];
  },
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  tie_undisclosed: ({ document, now }) => {
    const as = (all: CaseDocument["ties"]) => all.map(({ by, signs, ties }) => keyOf({ by, signs, ties })).sort();
    return hereUnless(isSame(as(document.ties), as(now.document.ties)));
  },
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  standard_misstated: (judged) => legsWrong(judged, "standard"),
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  stake_misstated: ({ document, now }) => hereUnless(isSame(document.stakes, now.document.stakes)),
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  extract_misstated: (judged) =>
    wrongIn(judged, (stated, now) => stated.travels.as === "register_extract" && !isSame(stated.travels, now.travels)),
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  calculation_misstated: ({ document, now }) => {
    const at = new Map(now.document.calculations.map((one) => [one.calculation, one]));
    return [
      ...now.unreadCalculations.map((calculation) => ({ calculation })),
      ...document.calculations.flatMap((one) =>
        isSame(one, at.get(one.calculation)) ? [] : [{ calculation: one.calculation }],
      ),
    ];
  },
  // canon:mdzrps — A published case's record of actions holds the team's outward acts only
  actions_misstated: ({ document, now }) =>
    hereUnless(isSame([document.actions, document.risk], [now.document.actions, now.document.risk])),
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  determination_misstated: ({ document, now }) =>
    hereUnless(isSame(document.determinations, now.document.determinations)),
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  outcome_misstated: ({ document, now }) => hereUnless(isSame(document.outcomes, now.document.outcomes)),
  // canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
  lens_misstated: (judged) => [
    ...hereUnless(isSame(judged.document.lens, judged.now.document.lens)),
    ...findings(judged).flatMap(({ stated, now }) =>
      now === null || stated.concludedUnder === now.concludedUnder ? [] : [{ finding: stated.key }],
    ),
  ],
  // What was searched, which parts a machine began and which sentences were framed are judged of the moment and the
  // words the case was prepared with, which don't move, so only a case being composed could fail them; and what is
  // composed states the first two as the record has them.
  // canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
  searched_misstated: () => [],
  machine_drafts_misstated: () => [],
  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  framing_carried: ({ now }) => now.worded.framed,
};

/** An id of the record as a text may hold one. */
const RECORD_ID =
  /\b(?:PROJ|INQ|INFO|OBS|DRAFT|PREP|CALC|STD|DUT|DETR|HARM|GAIN|CTD|SRC|IMPT)-\d{4}-[0-9a-z]+(?:-[0-9a-z]+)*/g;

const unique = (all: readonly Place[]): readonly Place[] => [...new Map(all.map((one) => [keyOf(one), one])).values()];

/** Every text within a value, but for digests, which tell nothing by their words. */
function stringsIn(value: unknown): readonly string[] {
  if (typeof value === "string") return /^[0-9a-f]{64}$/.test(value) ? [] : [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(stringsIn);
}
/** The words written for the case and those its findings say, each with its place. */
function wordsIn(document: CaseDocument): readonly { readonly at: Place; readonly text: string }[] {
  const sentenced = (part: CheckFault["part"], all: readonly Sentence[]) =>
    all.map(({ text }, sentence) => ({ at: { part, sentence }, text }));
  return [
    { at: {}, text: [document.title, document.area, document.addressed.to, document.addressed.for].join("\n") },
    {
      at: {},
      text: stringsIn([
        document.exclusions,
        document.comments,
        document.thinking,
        document.people.map(({ name }) => name),
      ]).join("\n"),
    },
    ...sentenced("account", document.account),
    ...Object.entries(document.statements).flatMap(([part, all]) => sentenced(part as CheckFault["part"], all)),
    ...document.chain.map((one) => ({
      at: { finding: one.key },
      text: [one.question, one.claim, ...stringsIn(one.grounds), ...stringsIn(one.falsifier)].join("\n"),
    })),
  ];
}
/** Every credit a document states, in no order. */
function creditsIn(value: unknown): readonly string[] {
  const found: string[] = [];
  const walk = (one: unknown): void => {
    if (typeof one !== "object" || one === null) return;
    if ("level" in one && ["team", "project", "cover", "name"].includes(String(one.level))) found.push(keyOf(one));
    else for (const inner of Object.values(one)) walk(inner);
  };
  walk(value);
  return found.sort();
}

/** Whether a case tells the own digest of an original it seals: anywhere in what it states, or in the token of a
 *  timestamp, which holds the digest it is over. */
function tellsOriginal({ document, now }: Judged, one: Stated): boolean {
  if (!("sealed" in one.material) || !one.material.sealed) return false;
  if (keyOf(document).includes(one.capture)) return true;
  const digest = Uint8Array.from(one.capture.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
  const stated = document.materials.find((material) => material.document === one.document);
  return (stated?.attestations ?? []).some((at) => {
    if (at.by !== "timestamp") return false;
    const token = tokenOf(now.asked.shelf, now.asked.ctx, one, at.token);
    return token !== null && holds(token, digest);
  });
}
function holds(bytes: Uint8Array, sought: Uint8Array): boolean {
  for (let at = bytes.indexOf(sought[0] ?? 0); at !== -1; at = bytes.indexOf(sought[0] ?? 0, at + 1))
    if (sought.every((byte, i) => bytes[at + i] === byte)) return true;
  return false;
}

// ---- who is named, and on what basis ----

/** The names the case holds with no basis that stands: of each person in no public role whom anything in it names, one
 *  its list of people has not; and, of those listed, one named by a consent or a publication the case can't show, or, in
 *  a member's own matter, as a private party or by consent alone. */
// canon:0pq0q9 — The check covers every place a case names someone
// canon:q9592d — A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
export async function namedWithoutBasis(ctx: CallContext, { document, now }: Judged): Promise<readonly string[]> {
  const { state, project } = now.asked.shelf;
  const text = stringsIn(document).join("\n");
  const found = await personsNamedIn(state.given.inquiries, ctx, text, []);
  const fold = (name: string) => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  const listed = new Map(document.people.map((one) => [fold(one.name), one]));
  const isOwn = state.given.ownMatter(project);
  const sources = new Set(
    document.materials.flatMap(({ source }) =>
      source !== null && "named" in source && source.basis === "consent" ? [fold(source.named)] : [],
    ),
  );
  const unfounded = document.people.filter(({ name, basis, cites }) => {
    if (basis === "private_party") return isOwn;
    if (basis === "consent") return isOwn || !sources.has(fold(name));
    if (basis === "already_public") return !cites.some(({ to }) => to === "material");
    return false;
  });
  return [
    ...new Set([
      ...found.persons.filter(({ label }) => !listed.has(fold(label))).map(({ label }) => label),
      ...unfounded.map(({ name }) => name),
      ...(found.truncated ? ["More names than could be looked for"] : []),
    ]),
  ];
}

// ---- every check ----

/** The checks whose fault tells of a person, a source or a tie, which owners alone are told; and those told to the
 *  members of the project. What is in neither is told to whoever reads a review copy. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
const TO_OWNERS: readonly (DocumentCheck | RecordCheck)[] = [
  "anonymous_uncorroborated",
  "withheld_source_unexplained",
  "self_attested_undisclosed",
  "original_fingerprint_told",
  "hour_told",
  "tie_unattested",
  "counsel_matter",
  "contradiction_undisclosed",
  "source_not_consented",
  "withheld_source_misstated",
  "self_attested_misstated",
  "withdrawal_waiting",
  "person_without_basis",
  "home_detail_told",
  "independence_misstated",
  "tie_undisclosed",
  "stake_misstated",
];
const TO_MEMBERS: readonly (DocumentCheck | RecordCheck)[] = [
  "finding_moved",
  "material_not_in_use",
  "home_details_unchecked",
  "copy_outdated",
  "unpublished_reference",
  "framing_carried",
];
export const toldOf = (check: DocumentCheck | RecordCheck): MissingToldTo =>
  TO_OWNERS.includes(check) ? "owners" : TO_MEMBERS.includes(check) ? "members" : "readers";

/** What the format's own checks find only because something else is wanted, which is said to be wanted and not twice. */
const STANDS_IN: readonly DocumentCheck[] = [
  "material_not_presentable",
  "self_attested_undisclosed",
  "original_carried",
  "original_fingerprint_told",
  "withheld_source_unexplained",
  "passage_misstated",
];

/** Every fault of a case: the document's in the order `CHECKS` lists them, and then the record's. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export async function faultsOf(ctx: CallContext, judged: Judged): Promise<readonly CaseFault[]> {
  const { document, now } = judged;
  const placeheld = new Set(
    [...now.materials.stated.values()].filter(({ isPlaceheld }) => isPlaceheld).map(({ material }) => material.sha256),
  );
  const isStandIn = ({ check, material }: CheckFault): boolean =>
    (check === "tie_unattested" && now.asked.publisher === null) ||
    (material !== null && placeheld.has(material) && STANDS_IN.includes(check)) ||
    // Until a day has passed whether a photo's copy is made, its place is held by its fingerprint.
    (check === "metadata_missing" && now.unread.has("stakes") && document.stakes.team !== null);
  const own = checkCaseDocument(document)
    .filter((fault) => !isStandIn(fault))
    .map((fault) => ({ ...fault, name: null, told: toldOf(fault.check) }) as CaseFault);
  const names = await namedWithoutBasis(ctx, judged);
  const recorded = CHECKS.record.flatMap((check) =>
    RECORD[check](judged, names).map((place) => {
      const { name = null, ...at } = place;
      return {
        ...NOWHERE,
        ...(check === "withdrawal_waiting" ? {} : at),
        check,
        name,
        hour: null,
        told: toldOf(check),
      } as CaseFault;
    }),
  );
  return [...own, ...recorded];
}
