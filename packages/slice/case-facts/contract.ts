// The contract of `slice/case-facts`: what a finding of a published case rests on, as the case states it. A member, a
// source and a day; a finding and its legs; what Civicsmith states of a rule from the evidence, with all it was worked
// out from; each document, how it travels and its sealed fingerprint; each calculation and its inputs' bytes; and what
// was searched, what happened and what was done. Pure. It stands in the text an owner signs, and is versioned with it
// (`CASE_FORMAT`).
//
// The document that states these facts is `slice/case-document`'s, with `CASE_FORMAT`, `readCaseDocument`,
// `writeFinding` and `chainFacts`. The checks named here are `slice/case-judging`'s.

import type {
  Combining,
  EvaluateOptions,
  Evaluation,
  Figure,
  FigureResolution,
  FigureStanding,
  LeftOutCode,
  MethodVersion,
  Recipe,
  StateChosen,
  StateLeftOutCode,
  Step,
  TableField,
  TableInput,
  Undetermined,
  UndeterminedCode,
} from "@civicsmith/found-calc";
import type { DateTime, Office, Weekday } from "@civicsmith/found-civil-time";
import type { ContentAddress, Extent, Passage } from "@civicsmith/found-passages";
import type {
  ActNamed,
  AnswerGiven,
  Asked,
  ListPart,
  OutcomeKind,
  ReadBy,
  RuleList,
  RuleStands,
  WordsRead,
  Worked,
} from "@civicsmith/found-rule-questions";
import type { Branded, GradeLetter, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CreditLevel,
  FrozenStrength,
  Independence,
  LegFacts,
  LegRole,
  LegTarget,
  OriginKind,
} from "@civicsmith/slice-basis";
import {
  actCalled as actCalledImpl,
  type KINDS,
  thingCalled as thingCalledImpl,
  thingsUnnamed as thingsUnnamedImpl,
} from "./src/acts.ts";
import { calculation as calculationMalformedAtImpl, isFigure as isFigureImpl } from "./src/calculation-shape.ts";
import {
  calculationKey as calculationKeyImpl,
  calculationResults as calculationResultsImpl,
  evaluationOptions as evaluationOptionsImpl,
  readCalculationInput as readCalculationInputImpl,
  writeCalculationInput as writeCalculationInputImpl,
} from "./src/calculations.ts";
import {
  COVERED_MARK as COVERED_MARKImpl,
  pixelsDigest as pixelsDigestImpl,
  sealedFingerprint as sealedFingerprintImpl,
  sealedOriginal as sealedOriginalImpl,
  startPixelsDigest as startPixelsDigestImpl,
} from "./src/digests.ts";
import { rowQuoted as rowQuotedImpl } from "./src/extracts.ts";
import {
  dayOf as dayOfImpl,
  isFindingKey as isFindingKeyImpl,
  lackingVouchers as lackingVouchersImpl,
  officeTexts as officeTextsImpl,
} from "./src/facts.ts";
import { DATA_NESTING as DATA_NESTINGImpl } from "./src/json.ts";
import { moneyWords as moneyWordsImpl } from "./src/money-words.ts";
import { askedAgain as askedAgainImpl, stateRule as stateRuleImpl } from "./src/rules.ts";
import { civicsmithSays as civicsmithSaysImpl } from "./src/says.ts";

// ---- when ----

/** A day of the calendar, by UTC, `YYYY-MM-DD`. Made by `dayOf`, or read by `readCaseDocument`. */
export type CaseDay = Branded<string, "CaseDay">;

/** When something was, as a case states it: its instant, or its day alone. The day stands for any instant that falls on
 *  a day material from an unnamed source came in, whatever it is the time of: beside it, the instant would show that the
 *  material was in by then. A reader is told that it was some time on that day. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type CaseMoment = Instant | CaseDay;

/** Takes an instant and returns the day it falls on, by UTC. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const dayOf: (at: Instant) => CaseDay = dayOfImpl;

// ---- who, and what is withheld ----

/** Who did something, as the case may show it: at the first two levels no member is named; at `cover`, their cover, as
 *  the team's roster has it; at `name`, their handle, as the record has it. Neither is typed for the case, and a handle
 *  is never a legal name: at `name`, one that is not of a handle's form is refused as malformed. A cover is never one
 *  either, but it is whatever words an administrator gave or the member chose as they joined, so nothing can tell that
 *  it is not: the member is told where they choose. That it is their cover, and that they chose the level,
 *  `person_without_basis` judges. */
// canon:31kwke — Attribution level
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
// canon:t9bwdt — The record shows handles
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type Credit =
  | { readonly level: Extract<CreditLevel, "team" | "project"> }
  | { readonly level: Extract<CreditLevel, "cover" | "name">; readonly name: string };

/** Someone outside the team as the case may show them: a recipient of a review copy, by the name they gave. */
export type Recipient = { readonly recipient: string };

/** The source is named, with why the case may name them: they published or gave it, they consented, or it is already public,
 *  with where. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type NamedSource =
  | { readonly named: string; readonly basis: "published_it" | "gave_it" | "consent" }
  | { readonly named: string; readonly basis: "already_public"; readonly citation: string };

/** The source's identity is withheld, with the reason, which says nothing of who they are, a pseudonym included. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type WithheldSource = { readonly withheld: true; readonly reason: string };

/** What a case says of how a source it does not name knows what they told: that, as far as it is safe to say; or that it
 *  is not safe to say anything of it, which is then said. Whether the words give the source away only a reader can
 *  judge. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export type HowTheyKnow = { readonly words: string } | { readonly notSafeToSay: true };

/** The unnamed source of what a member relays: withheld, and how they know. Which member knows them and vouches for them
 *  stands among the material's attestations (`VouchedByDay`), and whether anything independent supports them is told by
 *  the legs of the findings that rest on the material (`independentOf`), so neither is stated here again: the page says
 *  both, that nobody vouches and that nothing in those findings supports them included. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export type RelayedSource = WithheldSource & { readonly knows: HowTheyKnow };

/** What shows, independently of the source and of the team, that a withheld source's document is genuine: the office
 *  that issued it, a copy from a public source, or something else; which one, by name or address; and how it shows it.
 *  That the document looks right, or that whoever handed it over says so, shows nothing. Such a document keeps its
 *  letter, and a finding may rest on it though no member the case names vouches for its source, since what shows it
 *  genuine is itself the independent evidence. No check can judge whether what is said here is independent of both: the
 *  publisher reads it before signing, and every reader of the case after. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export type ShownGenuine = {
  readonly by: "issuer" | "public_copy" | "other";
  readonly who: string;
  readonly how: string;
};

/** The unnamed source of a document: withheld, and how they know; what shows the document to be genuine, or `null` where
 *  nothing independent does, and it then loses a letter; and the receipt of each time they handed it to the team, by its
 *  fingerprint and the day it came in; none for a source who came another way. The day is all a
 *  case tells of when, here and of everything else its document states of when (`CustodyHopByDay`, `AttestationByDay`,
 *  `ContentAuthorByDay`): the time can point to who was at work, or whose network was used. A receipt's own id never
 *  stands anywhere in a case, since with it the fingerprint gives the hour. Whether or not there is a receipt, the page
 *  says that the source is unnamed. */
// canon:bas156 — Published case
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export type UnnamedSource = RelayedSource & {
  readonly genuine: ShownGenuine | null;
  readonly receipts: readonly { readonly fingerprint: Sha256Hex; readonly day: CaseDay }[];
};

/** A docket entry as anyone is pointed to it: the case, and the entry's number on its docket. */
export type EntryRef = { readonly case: Id<"CASE">; readonly entry: number };

// ---- the findings and what they rest on ----

/** A passage a leg relies on, as anyone finds it again: the capture it is in, by the fingerprint its material states
 *  (`Material.sha256`); the part of it; the chain that produced its text, in canonical form (`null` where none applies);
 *  its words exactly as they stand there; and its content address, which is made from the first three. Where that
 *  fingerprint is sealed, so is what the address is made from, and neither it nor the address of the leg's target is the
 *  one the team's own record has: that would let the original be found by trying. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export type CitedPassage = {
  readonly capture: Sha256Hex;
  readonly extent: Extent;
  readonly chain: string | null;
  readonly quoted: string;
  readonly address: ContentAddress;
};

/** Which version of a document a leg was made against: the capture, as its material states it, or `undetermined` where
 *  the record cannot say, which is never filled in afterwards. */
// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
export type CitedVersion = { readonly capture: Sha256Hex } | "undetermined";

/** A published edition a leg rests on, so that a stranger can check what the leg takes from it: its case file's
 *  manifest digest, the address it is read at, and the strength it froze for the finding relied on, which the leg is
 *  never stronger than. The chain stops there. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export type CitedEdition = {
  readonly manifest: Sha256Hex;
  readonly address: string;
  readonly strength: FrozenStrength;
};

/** Another team's finding a leg rests on: its edition, and the strength that edition published; whose it is, which case
 *  and edition; whether the edition is shown to be that team's, by its signature and the keys on its own page; how it
 *  recreated and what was missing; what this team could not confirm of it, in words; this team's acceptance, with its
 *  reason; and every issue flagged on it and still open. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type AcceptedWork = CitedEdition & {
  readonly team: string;
  readonly case: string;
  readonly edition: number;
  readonly shownTheirs: boolean;
  readonly recreated: "recreated" | "recreated_in_part";
  readonly missing: readonly string[];
  readonly unconfirmed: readonly string[];
  readonly accepted: { readonly by: Credit; readonly at: CaseMoment; readonly reason: string };
  readonly openIssues: readonly string[];
};

/** How a standard's text may be had, or that this is not recorded. Only a free one is free to publish. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export type StandardAccess = "free" | "reading_room" | "paywalled" | "undetermined";

/** Whether a standard binds the body measured against it: the answer, the body by name, and in words what the answer
 *  rests on, or why it is undetermined. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:1ghqrf — Benchmark
export type StandardBinding = {
  readonly answer: "binds" | "benchmark" | "undetermined";
  readonly body: string;
  readonly because: string;
};

/** A standard a leg rests on, as a reader meets it: its title, who made it, how it is cited with the portion relied on,
 *  how its text may be had, whether it binds the body measured, the portion's words, and the documents of the case its
 *  text is held in. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
export type CitedStandard = {
  readonly title: string;
  readonly madeBy: string;
  readonly citedAs: string;
  readonly access: StandardAccess;
  readonly binding: StandardBinding;
  readonly text: string | null;
  readonly heldIn: readonly Sha256Hex[];
};

/** One occurrence of an obligation a leg rests on: the duty in words, who owes it and to whom, when it is due as held,
 *  before that day or after it (`null` where that is undetermined, or the passage cited was found not to give it, and where it never fell due: its law or order ended
 *  first, or its event was canceled), and the documents of the case its rule and its starting date are held in. `ended`:
 *  that its law or order ended before it fell due, so that `due` is `null`: the last day in force, a local day
 *  (YYYY-MM-DD), `exact`, or the latest it may be; and the documents of the case that show it, none where what shows it
 *  isn't in the case, which then names it as left out. Left out where it didn't end first, or that may not be told. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export type CitedOccurrence = {
  readonly duty: string;
  readonly owedBy: string;
  readonly owedTo: string | null;
  readonly due: DateTime | null;
  readonly heldIn: readonly Sha256Hex[];
  readonly ended?: { readonly lastDay: string; readonly exact: boolean; readonly shownIn: readonly Sha256Hex[] };
};

/** A derived connection a leg rests on: its two ends by name, the relationship in words, who asserts it and in what
 *  words, and the documents of the case that hold it. The letters of its assertion and its weaker end are the leg's
 *  bounds on connection. */
// canon:rhreac — A line reaches a finding as a derived connection, counted at the weaker of its assertion and its weaker end
export type CitedConnection = {
  readonly from: string;
  readonly to: string;
  readonly relationship: string;
  readonly asserted: { readonly by: string; readonly says: string };
  readonly heldIn: readonly Sha256Hex[];
};

/** What a leg states of the thing it rests on, by that thing's kind, so that no leg reaches a reader as a bare id: for
 *  content, the version cited and the passages relied on; for a published finding, its edition; for a standard, an
 *  occurrence or a derived connection, what it is. A question is stated by its own finding in the chain, and a
 *  calculation among the case's calculations. A derived connection's target gives its as-of date as a day alone, which
 *  is all its id is made from; an instant there is refused, since the finding's own signed text holds the target. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export type LegRests =
  | {
      readonly target: Extract<LegTarget, { kind: "content" }>;
      readonly version: CitedVersion;
      readonly passages: readonly CitedPassage[];
    }
  | { readonly target: Extract<LegTarget, { kind: "inquiry" | "calculation" }> }
  | { readonly target: Extract<LegTarget, { kind: "published_case" }>; readonly published: CitedEdition }
  | { readonly target: Extract<LegTarget, { kind: "imported_finding" }>; readonly accepted: AcceptedWork }
  | { readonly target: Extract<LegTarget, { kind: "standard" }>; readonly standard: CitedStandard }
  | { readonly target: Extract<LegTarget, { kind: "occurrence" }>; readonly occurrence: CitedOccurrence }
  | { readonly target: Extract<LegTarget, { kind: "derived_connection" }>; readonly connection: CitedConnection };

/** The facts of a leg's grade that nothing else in the document states. Every other fact the method reads is stated
 *  once, where a reader sees it, and `chainFacts` takes it from there, so what the case says and what its grade is
 *  worked out from cannot differ. `independentOf` is empty on a leg that counts without another to bear it out, which
 *  has no need of it, unless its source is withheld: a reader is then told whether anything independent supports it. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export type CaseLegFacts = Pick<LegFacts, "own" | "hunch" | "independentOf" | "applied">;

/** One leg of a finding: what it rests on, its role and ground, and the further facts its grade is worked out from. */
// canon:cz5tcg — Leg
export type CaseLeg = LegRests & {
  readonly role: LegRole;
  readonly ground: string | null;
  readonly facts: CaseLegFacts;
};

/** Whether a finding's grounds share an origin, as the case may say it: the answer, and for each pair that does, the
 *  kinds of thing they share; `not_stated` in place of any kind that would tell a reader something of a withheld source
 *  or of a member credited to the team or the project. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type CaseIndependence = {
  readonly state: Independence["state"];
  readonly shared: readonly {
    readonly first: string;
    readonly second: string;
    readonly through: readonly (OriginKind | "not_stated")[];
  }[];
};

/** The question a finding's own was divided from, and the others made with it: each by id where it is published, and
 *  whether any is not, which is said without naming or counting it. */
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export type DividedFrom = {
  readonly parent: Id<"INQ"> | "not_published";
  readonly siblings: readonly Id<"INQ">[];
  readonly othersNotPublished: boolean;
};

/** What would overturn the finding, or that none was stated, with who accepted the absence and when. */
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
export type CaseFalsifier =
  { readonly stated: string } | { readonly none: true; readonly acceptedBy: Credit; readonly acceptedAt: CaseMoment };

/** One part of a finding against an office, in words, and the legs of that finding it is taken from, by place. */
export type OfficePart = { readonly says: string; readonly legs: readonly number[] };

/** The published form of a finding against an office: the office; what it was to do, by a rule or a duty that the team
 *  says applied to what it did, and what it did, each as its side states it; why, or that the cause is not established;
 *  what came of it, or `null` where that is not stated; and what the team recommends, which is an action and never a
 *  policy, or `null` for nothing. A finding with no such rule or duty has no such form: it states what happened, against
 *  nobody. It is what a member stated, and goes with the last of its users: that a finding is against an office is told
 *  by what Civicsmith states in it (`againstOfficeStated` of `slice/case-document`). */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
export type AgainstOffice = {
  readonly office: string;
  readonly criteria: OfficePart;
  readonly condition: OfficePart;
  readonly cause: OfficePart | "not_established";
  readonly effect: OfficePart | null;
  readonly recommendation: string | null;
};

/** How the declared bias a finding was concluded under stands to the one in force that the case prints: it is that one, or
 *  a member settled the difference; it is `another`, and nobody has looked again since; or it cannot be told. */
// canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
// canon:vdjs5z — Bias debt marks the work and never blocks it
export type ConcludedUnder = "in_force" | "another" | "undetermined";

/** One finding the case's chain reaches, a member of the case or one that a member rests on: its key in this document,
 *  lower-case words of `[a-z0-9]` joined by hyphens, at most 64 characters, since it names a folder of the case file;
 *  its question's id and words, one finding for each question; the version of its basis, by name; its claim, and its
 *  form where it is against an office; its falsifier; its legs in order, which sets of them are asserted to be enough,
 *  by whom, and whether those share an origin; the bias statements applied to its claim, by id; whether it was concluded
 *  under the declared bias in force, which the page says where it was not or that cannot be told; and, for one made by
 *  dividing another, its parent and its siblings. */
// canon:fp4kz9 — What the case file holds
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export type ChainFinding = {
  readonly key: string;
  readonly inquiry: Id<"INQ">;
  readonly question: string;
  readonly version: string;
  readonly claim: string;
  /** Its form as a finding against an office, or `null` where it is against none. */
  readonly againstOffice: AgainstOffice | null;
  readonly falsifier: CaseFalsifier;
  readonly legs: readonly CaseLeg[];
  readonly grounds: readonly {
    readonly label: string;
    readonly assertedBy: Credit;
    readonly at: CaseMoment;
    readonly statement: string | null;
  }[];
  readonly independence: CaseIndependence;
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  readonly appliedToClaim: readonly string[];
  readonly concludedUnder: ConcludedUnder;
  readonly dividedFrom: DividedFrom | null;
};

/** Takes a text and returns whether it has the form of a finding's key (`ChainFinding`). */
export const isFindingKey: (key: string) => boolean = isFindingKeyImpl;

/** Takes a finding's form against an office, `null` for one against none, and returns every text it states, in order: the
 *  office, what each part says, and the recommendation. A part that only a code stands for has none. */
export const officeTexts: (against: AgainstOffice | null) => readonly string[] = officeTextsImpl;

// ---- what a case states of a rule ----
//
// The evidence decides whether a rule was followed, and Civicsmith states what it shows. A case carries what that was
// worked out from, so that a stranger works it out again from the case file alone. "Rule" is any norm, as in
// `found/rule-questions`.
//
// Rule: nothing held back shows by its trace. What is stated names no document that the case doesn't list, says of none
// that it is missing here, and tells no id of the record's for what was laid: a document stands by the fingerprint its
// `Material` states, sealed where that is, and what was laid by its place. A list whose order isn't the rule's own, the
// places read in one document among them, stands in the order of its entries' canonical JSON, since the record's order
// would tell what came first, and since anybody can then tell from the case alone that it stands as it must; and of entries that are alike in everything one stands, since two would tell that two members laid the same.
// Where that can't be, no outcome is stated, and of why a case tells the kind alone (`WhyUntold`).
//
// Rule: the words are those the case carries. Of a document that travels as a covered copy, words read there stand as in
// that copy, `COVERED_MARK` in the place of what is covered; an item of a record's minutes, which stands here whole, may
// hold a speaker's home address. The outcome is worked out from the words so covered.

/** The kind of reason why a rule that has a list has no outcome here, and all that a case tells of it: the rule's words
 *  couldn't be read; a document tied to the act hasn't been read yet; something was removed for good; or the team holds
 *  something it can't publish. Nothing says which document. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
export type WhyUntold = "words_unread" | "unread" | "removed" | "held_back";
/** Why Civicsmith states no outcome: it has published no list for the rule; its list is tied to another wording; it has
 *  one for these very words, and none that names the records of this office, or the record doesn't tell that it does
 *  (`other_body`), or the citation given leads to none of them (`other_citation`); another rule overrode this one and
 *  the list doesn't name that; or, of a rule that has a list, the kind of what stands in the way. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type WhyNoneStated = "no_list" | "other_wording" | "other_body" | "other_citation" | "overridden" | WhyUntold;

/** A rule as a case names it: by its id in the team's record, its title and how it is cited; the portion at issue, `null`
 *  for the whole; its words, `null` where they can't be read, may not be published or are more than
 *  `LIST_MAX.text` letters, and the passages of the case that hold them, none where it carries none; whether it was in
 *  force on the day of the act, and whether it binds the office, each with what that rests on, in words that name nothing
 *  which can't be published. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export type RuleNamed = {
  readonly norm: Id<string>;
  readonly title: string;
  readonly citedAs: string;
  readonly portion: string | null;
  readonly words: string | null;
  readonly heldIn: readonly Passage<Sha256Hex>[];
  readonly inForce: { readonly answer: "in_force" | "not_in_force" | "undetermined"; readonly because: string };
  readonly binding: StandardBinding;
};

/** One question of the list as a reader needs it with no list at hand: its key, what it asks, the words of the law it
 *  comes from, what the list calls each kind of document that answers it, those of a record and of its keeper included,
 *  and that record itself (`AbsenceFrom.calls`), `null` for none; and, of one that the list leaves `open`, the ways in
 *  which it can be read or what can't be asked, none for any other. All are the list's own. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
export type QuestionAsked = {
  readonly question: string;
  readonly asks: string;
  readonly quotes: readonly string[];
  readonly kinds: readonly { readonly document: string; readonly calls: string }[];
  readonly record: string | null;
  readonly ways: readonly string[];
};

/** What was laid before one question, as `AnswerGiven`, each document by the fingerprint its `Material` states. It has no
 *  place for a document unread or removed: with one of either no outcome is stated (`WhyUntold`). The ids of what was
 *  laid are its places: `laid-1` on for passages and then for what a keeper wrote, `looked-1` on for looks, each counted
 *  through the rule in the order of the list's questions and, within one, of the canonical JSON of what was laid without
 *  its id; and it stands in that order. So neither tells who laid it, nor what came first. */
export type RuleAnswer = Omit<AnswerGiven<Sha256Hex>, "unread" | "removed">;

/** A document left out of a question, and why, by the code and in the member's words, marked as theirs. One left out on
 *  the member's word alone is always listed, and the case carries it: each about another act; and one of no kind the
 *  question names, or that says nothing of what it asks, where the copy couldn't check that itself, the list asking for
 *  no words that such a kind holds, or not every page having been read. One that the copy did check is listed only where
 *  the case carries it for another reason. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type LeftOutTold = {
  readonly question: string;
  readonly document: Sha256Hex;
  readonly why: "another_act" | "other_kind" | "says_nothing";
  readonly says: string;
};

/** By what days are counted and words are read: the shipped profile of the list's place, which travels whole under the
 *  digest of its canonical JSON; the days for which the team holds a correction of its calendar; the office's level; the
 *  first and the last day the act may have been on, `null` where no document gives it, and the passages that do; and for
 *  each document in the answers that gives its own day (`DocumentLaid.dated`), the words by which it does. A document with a day and no
 *  words here gives none itself: the day is that on which its copy was taken. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type RuleReadBy = Pick<ReadBy, "corrected" | "level" | "act"> & {
  readonly place: { readonly profile: string; readonly sha256: Sha256Hex };
  readonly actShownBy: readonly WordsRead<Sha256Hex>[];
  readonly dated: readonly { readonly document: Sha256Hex; readonly read: WordsRead<Sha256Hex> }[];
};

/** What Civicsmith states of a rule by its list, with all that a stranger needs to work it out again: the list, which
 *  travels whole under its digest; the list's own `part`, without which no outcome is shown; its questions, each once and in its order; how the rule stood that day, which is the
 *  team's word, and of what isn't known no more than that (`rule_untold`, and `law_untold` of another law of the list), since the
 *  record's own reason could tell of what is held back; the answers, one entry at most for a question and none for one before which nothing was laid; what was
 *  left out; by what it was read; what was worked out; each record looked through, by what the list calls it, with the
 *  last day that a list of its days reaches in any look, which isn't that every day to then was held; and `says`, the
 *  whole of what Civicsmith says (`civicsmithSays`). It names no member. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type OutcomeTold = {
  readonly list: { readonly list: string; readonly version: number; readonly sha256: Sha256Hex };
  readonly part: ListPart | null;
  readonly questions: readonly QuestionAsked[];
  readonly stands: RuleStands;
  readonly answers: readonly RuleAnswer[];
  readonly leftOut: readonly LeftOutTold[];
  readonly by: RuleReadBy;
  readonly worked: Worked;
  readonly reaches: readonly { readonly record: string; readonly to: string }[];
  readonly says: string;
};

/** What a case states of one rule and one act: what the evidence shows of it, or why nothing is stated, with the citation
 *  of each rule that overrode it and that the list doesn't name. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type RuleStated = RuleNamed &
  (
    | OutcomeTold
    | { readonly none: Exclude<WhyNoneStated, "overridden"> }
    | { readonly none: "overridden"; readonly overriddenBy: readonly string[] }
  );

/** The kinds of an act that have words, which are those of an event of the record. */
export type ActKind = keyof typeof KINDS;
/** Takes an act as it is told, and returns what Civicsmith calls it, for a page, a letter and a case alike, by that alone,
 *  so that a reader can make the words again: its kind, its days, whole months as such, the other
 *  parties, what it concerned, the larger event, and its number in a register; three of a part at most, and how many
 *  more. That its kind, days or what it concerned is missing is said alike whether unknown or not to be told. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const actCalled: (act: ActNamed) => string = actCalledImpl;
/** The things and the parties that `actCalled` only counts, each as it would name them. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const thingsUnnamed: (act: ActNamed) => readonly string[] = thingsUnnamedImpl;
/** A thing by its name, and each number not in it. */
export const thingCalled: (thing: ActNamed["office"]) => string = thingCalledImpl;

/** The act as the team names it: what was done and by which office, in words, which are a member's; the last day of each
 *  record; and how many documents were left out as being about another act, each counted once. */
export type ActSaid = {
  readonly what: string;
  readonly office: string;
  readonly reaches: OutcomeTold["reaches"];
  readonly leftOut: number;
};
/** Takes a list, what was worked out by it, and the act, and returns the whole of what Civicsmith says: the sentences of
 *  the list with their blanks filled, and beside one that rests on a paper that an office handed to the team, that the team
 *  says so, by whom, on what day, and that two members vouch for it, unnamed; what is missing, the day that a thing is held
 *  against included, or was shown two ways; how the act compares with a rule that doesn't bind the office or isn't known to;
 *  the last day of each record; how many documents were left out as being about another act; and the outcome's own sentence,
 *  on the list's part and with what wasn't looked at. It begins with the act and the office, in quotation marks and said to
 *  be the team's words, and joins none of them to a sentence of its own: two teams name one act otherwise, and all that
 *  Civicsmith says of it after is the same. Nothing quoted can end its quotation: a quotation mark in it, or what is drawn
 *  as one, is made a single one, and a line break a space. A sentence of the list with a blank that nothing was read for
 *  gives way to the question and how it reads. It is the one place where an outcome is worded, so a letter, a case and a
 *  page say the same. It says that a rule was not followed, and never that somebody broke one or meant to. Its words are
 *  the format's, and change with it. Of a list and a working that aren't of one version it throws. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:xkhh58 — Neutral on policy: Civicsmith's words take no position and never characterize a person or office
export const civicsmithSays: (list: RuleList, worked: Worked, act: ActSaid) => string = civicsmithSaysImpl;

/** What a rule's outcome is worked out from, each document by the record's own id: what `workOut` takes, the words as the
 *  case carries them; the outcome that the team's copy states from the same documents; the digests of the list and of its
 *  place's profile, with that profile's id; of what was left out, whether the copy itself `checked` that it is so
 *  (`LeftOutTold`); and the rest as `OutcomeTold` states it. */
export type RuleGiven = {
  readonly asked: Asked;
  readonly comes: OutcomeKind;
  readonly list: Sha256Hex;
  readonly place: RuleReadBy["place"];
  readonly actShownBy: readonly WordsRead[];
  readonly dated: readonly { readonly document: string; readonly read: WordsRead }[];
  readonly leftOut: readonly (Omit<LeftOutTold, "document"> & {
    readonly document: string;
    readonly checked: boolean;
  })[];
};
/** Takes a rule, what its outcome is worked out from, the act and the office in words, and a reader of the fingerprint by
 *  which the case lists a document, `null` for one it doesn't; and returns the outcome that the case states. It is worked
 *  out here from what is stated and from nothing else, so what is signed is what a checker gets. It is `null` where the
 *  case doesn't list a document that something laid rests on, that gives the act's day or its own, or that was left out on
 *  a member's word alone; where a question has something unread or removed, is none of the list's or is answered in two
 *  entries; where the rule's words are `null`; and where what is stated comes to another outcome than `comes`, or to none,
 *  as what a cover hides may make it. Which reason the case then gives (`WhyUntold`) is the caller's to say, as is that
 *  nothing else counts in the record, and that how the rule stood rests on nothing that can't be published. Who handed a
 *  paper over is no part of it until a second member agreed. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:2gfktb — The same recipe over the same inputs gives the same result
export const stateRule: (
  rule: RuleNamed,
  given: RuleGiven,
  act: Pick<ActSaid, "what" | "office">,
  listedAs: (document: string) => Sha256Hex | null,
) => (RuleNamed & OutcomeTold) | null = stateRuleImpl;
/** Takes what a case states by a list, that list and the profile of its place, both read out of the case file, and returns
 *  what `workOut` takes: the one way from a case back to its outcome, for whoever writes a case and whoever checks it. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const askedAgain: (stated: OutcomeTold, list: RuleList, place: ReadBy["place"]) => Asked<Sha256Hex> =
  askedAgainImpl;

// ---- the evidence ----

/** One hop of a capture's custody: who attests it, what kind of hop it is, and when, or `null` where not recorded.
 *  Who is an office, body, service or person the case may name; a member, credited as they chose; or `unrecorded`, which
 *  is never filled by a guess and holds the case back. Somebody withheld stands only in the custody of material whose
 *  source is withheld (`CustodyHopByDay`): whoever handed it over unnamed is its source, whoever wrote or issued it. */
// canon:b89akp — The fence sits on the provenance chain, and every hop names who
export type CustodyHop = {
  readonly who: { readonly named: string } | { readonly member: Credit } | "unrecorded";
  readonly did: string;
  readonly at: CaseMoment | null;
};

/** One hop of the custody of material whose source is withheld, as `CustodyHop`, but stating its day alone: whoever made
 *  it, the time of a hop there can tell when the source's material came in. Who may also be the source, or another whose
 *  name would reveal them, withheld. */
// canon:bas156 — Published case
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type CustodyHopByDay = {
  readonly who: CustodyHop["who"] | WithheldSource;
  readonly did: string;
  readonly day: CaseDay | null;
};

/** A member's word for a document that came off the record, or that an account is their own, credited as they chose.
 *  Only a member credited by name shows their signed account: a signature is made with their key, and names whoever
 *  else it is seen beside. It is over the fingerprint the material states, so that of a sealed one shows only an account
 *  signed over that: one signed over the original's own would let the original be found by trying. */
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type MemberAttestation = { readonly by: "member"; readonly at: CaseMoment } & (
  | {
      readonly credit: { readonly level: "name"; readonly name: string };
      readonly signed: { readonly statement: string; readonly signature: string } | null;
    }
  | { readonly credit: Credit; readonly signed: null }
);

/** A timestamp over the container that travels with a document (`Attestation`). */
export type StampedContainer = {
  readonly by: "timestamp";
  readonly over: "container";
  readonly authority: string;
  readonly at: CaseMoment;
  readonly token: Sha256Hex;
};

/** Who vouches for a document or observation, and how: a member; a timestamp authority; a public archive; the project,
 *  whose record holds it; or the team, by signing the case. A timestamp's file is the authority's token alone and not
 *  its whole response, which `openssl ts -token_in` reads; `token` is that file's digest. The token is over the
 *  fingerprint the material states: of a sealed one, over the text that is the digest of (`sealedOriginal`), and never
 *  the one the team holds over the original's own bytes, which holds their digest. One given with `over` is instead over the
 *  container that travels with the document (`Travels`): that existed by then, and so did what is in it, whichever file
 *  that is. Only a document with which one travels has such a one, so that a reader can hold the token to it. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
export type Attestation =
  | MemberAttestation
  | { readonly by: "timestamp"; readonly authority: string; readonly at: CaseMoment; readonly token: Sha256Hex }
  | StampedContainer
  | { readonly by: "archive"; readonly locator: string; readonly at: CaseMoment }
  | { readonly by: "project"; readonly at: CaseMoment }
  | { readonly by: "team" };

/** What states its instant (`at`), as it is stated of a withheld source's material: by the day alone. What states none is
 *  unchanged. */
export type ByDay<A> = A extends { readonly at: CaseMoment } ? Omit<A, "at"> & { readonly day: CaseDay } : A;

/** A member's word for material whose source is withheld, by the day, with whether they know who the source is. One who
 *  does vouches for the source by it, credited as they chose; one who does not, such as whoever opened a letter nobody
 *  signed, vouches only for how the team came to hold the material. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export type VouchedByDay = ByDay<MemberAttestation> & { readonly knowsSource: boolean };

/** Who vouches for material whose source is withheld, as `Attestation`, but stating the day alone: the project's, or the
 *  first member's, can be the moment the material came in. Its `timestamp` is the one asked for after that day had ended
 *  and no other, since a token's file tells its own time to the second; which of the two a token is, whoever prepares the
 *  case knows by how it was asked for, never by its date. An archive's copy is not among them: its address tells the
 *  time, and the source's own address. A case that leaves one out is whole without it. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:bas156 — Published case
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
export type AttestationByDay =
  VouchedByDay | ByDay<Exclude<Attestation, { by: "archive" | "member" } | StampedContainer>>;

/** What a case says of a timestamp of an unnamed source's material that is earlier than any it carries: `left_out`, that
 *  the team holds one, and leaves it out because it would tell the hour; or `none`, that it holds none. Where the case
 *  carries no timestamp of the material either, the page says that it has none it can show. It is the team's word. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export type EarlierTimestamp = "left_out" | "none";

/** A limit that a law or its publisher puts on how a register's rows may be used: where it comes from, and its own words,
 *  which stand beside every row wherever a case shows it. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type UseLimit = { readonly law: string; readonly words: string };

/** The file of a register that a row was read from, as it came: from where, when, and when its source says it was last
 *  changed, or, given to a member, when, and where they say it is published, each `null` where that is not known; the
 *  file within an archive, or `null`; how many bytes; and their digest, with whether it is of the whole file, of the one
 *  within its archive, or of the source's answer to a query. The file is not in the case: whoever obtains it checks the
 *  row against it. The address it was served from is `null` where the team's record tells it no more, the document the
 *  file was read from having been cut back or expunged: the page then says that it was removed, a check that looks in the
 *  address, for an hour or for what a copy covers, finds nothing there, and `extract_misstated` judges by the record that
 *  it is gone. The digest and the size are `null` of an answer from which something was left out as it arrived, since
 *  an answer can be of the one row: what was left out is then found by trying until the rest, printed here, gives the
 *  digest, and its length is told by the size. Both are `null` too of a file that the team held as a document of its record
 *  and expunged since, and the page says so; where the file is no answer that is the one cause, and no address of it is
 *  stated then. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export type RegisterFile = {
  readonly origin:
    | {
        readonly came: "served";
        readonly address: string | null;
        readonly at: CaseMoment;
        readonly changed: string | null;
      }
    | { readonly came: "given"; readonly at: CaseMoment; readonly published: string | null };
  readonly inside: string | null;
  readonly bytes: number | null;
  readonly sha256: Sha256Hex | null;
  readonly of: "file" | "file_in_archive" | "answer";
};

/** One row of a public register, as it travels in the place of the file it stands in: the content address of the row as
 *  legs cite it; the register by its name, who publishes it and its address, as it was described when the row was read;
 *  its cells, as written, under their headings, `null` for one emptied as the file arrived, and the headings of the
 *  columns left out then; the file, and the line the row stood on, counted from 1 with the headings; whether it stood
 *  in the register when the case was prepared, or was gone, not found or no longer looked for, since when; whether a
 *  later version of it is held than the one cited; and the limit on its use, `null` for none known. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type RegisterExtract = {
  readonly address: ContentAddress;
  readonly register: { readonly name: string; readonly source: string; readonly address: string };
  readonly cells: readonly { readonly heading: string; readonly written: string | null }[];
  readonly leftOut: readonly string[];
  readonly file: RegisterFile;
  readonly line: number;
  readonly standing:
    | { readonly standing: "stands" }
    | { readonly standing: "gone" | "not_found" | "not_read"; readonly since: CaseMoment };
  readonly laterVersion: boolean;
  readonly useLimit: UseLimit | null;
};

/** What a document may tell of a person that a case doesn't publish: the house number and street of their home, with the
 *  unit; or their telephone number. A town, a postal code and a neighborhood are not such, nor is the address or the
 *  number of an office or an organization, or the address of a place that is nobody's home. No member leaves either
 *  visible in what a case carries; but a number written just as a figure is, with nothing beside it that says what it
 *  is, is not found by itself, and may stand there unless a member covered it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export type HomeDetail = "home_address" | "phone_number";

/** What a copy in which something is covered leaves out besides, that nobody marked, since it could hold what is covered
 *  out of a reader's sight; as `found/redaction` tells it. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type LeftOutOfCopy =
  | "earlier_versions"
  | "file_details"
  | "program_data"
  | "attached_files"
  | "active_content"
  | "signatures"
  | "thumbnails"
  | "text_descriptions"
  | "drawings"
  | "notes"
  | "links"
  | "tracked_changes"
  | "whole_cells"
  | "chart_values"
  | "fonts"
  | "hidden_words";

/** How a document or observation travels: whole, with its extracted text and, where it was taken from a container,
 *  that container by its digest; as a copy, by its digest, of a photo (`covered` says whether an area of it is) or
 *  of a document a member supplied, with neither the original, nor its text, nor a container either came in; as a copy in
 *  which something of a person is covered (`covered`, each kind once), of a document that was fetched or that a member
 *  supplied, the second cleaned as well, with what else the copy leaves out, and with neither the original nor a
 *  container it came in; not at all, only its fingerprint, origin and archived copy; or, for a standard whose text is not
 *  free to publish, as the passages relied on, which the legs on it quote, with how it is cited, how its text may be had,
 *  and in words how a reader comes to read it; or, for a file the team keeps of a public register, as an extract of each
 *  row a leg cites, and never whole, since the rest of it is nobody's evidence here; or, for a list of private persons by
 *  race, sex, age or the like that wasn't public, not at all: its sealed fingerprint is stated, nothing of it is quoted,
 *  and no finding rests on it alone. A photo's copy is verified by
 *  `pixels`, its `pixelsDigest`; `copy` is the digest of that file's bytes, and only informs. `pixels` is `null` of a
 *  copy with nothing covered whose coding Civicsmith doesn't read, as a GIF's, a WebP's or a progressive JPEG's: it is
 *  verified by `copy`. A cleaned copy says whether
 *  the document held nothing to clean, and then, and only then, the copy is the document's own file, under its own
 *  digest. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type Travels =
  | { readonly as: "whole"; readonly container: Sha256Hex | null }
  | {
      readonly as: "photo_copy";
      readonly copy: Sha256Hex;
      readonly pixels: Sha256Hex | null;
      readonly covered: boolean;
    }
  | { readonly as: "cleaned_copy"; readonly copy: Sha256Hex; readonly nothingToClean: boolean }
  | {
      readonly as: "covered_copy";
      readonly copy: Sha256Hex;
      readonly covered: readonly HomeDetail[];
      readonly leftOut: readonly LeftOutOfCopy[];
    }
  | { readonly as: "fingerprint" }
  | { readonly as: "private_list" }
  | {
      readonly as: "passages_only";
      readonly citedAs: string;
      readonly access: Exclude<StandardAccess, "free">;
      readonly howToRead: string;
    }
  | { readonly as: "register_extract"; readonly rows: readonly RegisterExtract[] };

/** What stands in a covered copy, and in its text, where something is covered: of one length, whatever stood there. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const COVERED_MARK: "█████" = COVERED_MARKImpl;

/** The secret a team keeps for one document, 64 lower-case hexadecimal characters drawn at random, by which its original's
 *  fingerprint is sealed. No case holds one. */
export type OriginalSecret = Branded<string, "OriginalSecret">;
/** Takes the digest of an original and its secret, and returns the short text whose SHA-256 a case states in the place of
 *  that digest: the line `civicsmith-original/1`, the secret and the digest, each on a line of its own. The copy shows
 *  all of the original but what was taken out of it, and for a simple file that is found by trying house numbers, or
 *  names or times, until one gives the original's own digest; the sealed one can't be tried without the secret. The team
 *  can still show whom it chooses that the original is the one it stated, by giving both: anyone makes this text again
 *  with ordinary tools. A timestamp may be asked for over it, since the team made it. A secret of another form is a
 *  defect and throws. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
export const sealedOriginal: (original: Sha256Hex, secret: OriginalSecret) => string = sealedOriginalImpl;
/** Takes the same, and returns the digest of that text: the sealed fingerprint. A secret of another form is a defect and
 *  throws. */
export const sealedFingerprint: (original: Sha256Hex, secret: OriginalSecret) => Sha256Hex = sealedFingerprintImpl;

/** Takes a picture's size and its samples, upright, 8-bit red, green and blue interleaved, rows from the top, and
 *  returns the digest a photo's copy is verified by: the same picture gives the same digest whatever file holds it.
 *  Samples that are not of the size stated are a defect and throw. */
// canon:fdjans — A published rendering that is an image is verified by its pixels
export const pixelsDigest: (width: number, height: number, samples: Uint8Array) => Sha256Hex = pixelsDigestImpl;

/** A picture's digest being taken: it is given the samples some at a time, in order, and then answers what
 *  `pixelsDigest` does of them all. Samples past the size stated, or fewer, are a defect and throw. */
export type PixelsDigest = {
  readonly update: (samples: Uint8Array) => PixelsDigest;
  readonly digest: () => Sha256Hex;
};
/** Takes a picture's size and begins its digest, for a picture too large to be held whole. */
// canon:fdjans — A published rendering that is an image is verified by its pixels
export const startPixelsDigest: (width: number, height: number) => PixelsDigest = startPixelsDigestImpl;

/** Who wrote a document's content, or that this is undetermined, as of a date and on a stated basis. */
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
export type ContentAuthor =
  { readonly named: string } | { readonly undetermined: true; readonly asOf: CaseMoment; readonly basis: string };

/** Who wrote the content of a document whose source is withheld, as `ContentAuthor`, but undetermined as of a day alone:
 *  that was first judged when the material came in, or soon after; or that it was the source, whose identity is
 *  withheld. */
// canon:bas156 — Published case
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type ContentAuthorByDay =
  | Exclude<ContentAuthor, { asOf: CaseMoment }>
  | WithheldSource
  | { readonly undetermined: true; readonly day: CaseDay; readonly basis: string };

/** That something outside the team that would vouch for its copy of a document is lacking, and that an owner relies on
 *  it all the same: who, credited as they chose, when and why. Two things vouch for a copy: a timestamp, and a public
 *  archive's own copy, which is asked of a document that came from an address, or of the archive file it was cut from
 *  that did (`cutFromServed`), and of no other, there being nothing to archive. Where the case has not every one that is asked, the page marks the document "self-attested only" and says
 *  which is lacking. Of a withheld source's document this states the day alone. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
export type SelfAttested = { readonly by: Credit; readonly at: CaseMoment; readonly reason: string };

/** That a scan hold once kept a document's file back, and how it was released to use: the day it was; what each engine
 *  found or warned of, by its own name for it; and that two members released it, with the reason each gave and neither
 *  named, or that a second engine found it clean, and which. */
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export type ReleasedFromHold = {
  readonly day: CaseDay;
  readonly found: readonly { readonly engine: string; readonly is: "found" | "warned"; readonly name: string }[];
} & (
  | { readonly how: "members"; readonly reasons: readonly [string, string] }
  | { readonly how: "second_engine"; readonly engine: string }
);

/** One document or observation a finding of the case rests on, keyed by its fingerprint: what it is; its title;
 *  its extracted text's digest; its custody, hop by hop; who vouches for it; how it travels; and where it came
 *  from. A document states who wrote its content and its source, and from a named source also the address it came from
 *  and its archived copy's. A withheld source has neither, but its receipts, and its document states every when by the
 *  day, and what is said of an earlier timestamp. It is a photo or a document a member supplied, since what this team's
 *  copy fetched has the site for its source: so its file travels only as a copy, without the dates inside the original.
 *  Of a document that isn't shown whole a private link (`privateSite` of `slice/renditions`) isn't given: `origin` says so beside its site.
 *  Every document states its capture grade, how faithfully its copy was obtained, by the record's own letter whoever
 *  its source is, `null` where the record cannot tell it; the page says what it counts for, one lower for a withheld
 *  source's not shown to be genuine. It states who relies on it though self-attested only, `null` where all that is
 *  asked vouches for the copy or no relied-on finding rests on it; and every release of its file from a scan hold. An
 *  archived copy given by its address is one that an archive's attestation names. A document that came from no address
 *  itself says whether it was cut from an archive file that did (`cutFromServed`). A public archive's copy is then of
 *  that file: it vouches for what was in it, and is no archived copy of the document's own. An observation is a member's own
 *  account: the first to vouch for it is the member who wrote it, credited as they chose, and it has no other author.
 *  Its `source` is `null`, or withheld where the account relays somebody who asked not to be named, with why and how
 *  they know; it then states when, and of an earlier timestamp, as a withheld source's document does, and is marked as
 *  from a withheld source. A copy's original is named by its digest here and never carried, but where it held nothing
 *  to clean.
 *
 *  **The fingerprint** is the capture's own digest where the case carries that very file. Where it carries a copy that is
 *  not the file as it was taken in, the fingerprint is sealed (`sealedFingerprint`), and `sealed` says so: the original's
 *  own would let what the copy leaves out be found by trying. So is that of a document stated by its fingerprint alone,
 *  where the team ever published a copy of it, or where one would leave something out: of every photo, of a member's
 *  document that held something to clean, and of any document in which something of a person was found or marked. Else its
 *  own fingerprint would be public before the first copy is. One that an earlier edition stated unsealed can't be called
 *  back: the document is covered all the same, and the owner is told before signing that what is covered may be found
 *  (`slice/case-preparation`'s notice). Nothing else of the case holds the original's own digest or anything made from
 *  it: not another capture or a container listed here, an address or a passage, a calculation's input, a timestamp, a
 *  signed account, or a signature, each of which is over the fingerprint stated here. Since the document can't show that
 *  of itself, `copy_outdated` judges it by the record. The team keeps one secret for one document, so every case that
 *  carries a copy of it states the same.
 *
 *  **The text** is stated only where the document travels whole or as a covered copy, since a short text is found by
 *  trying words until some give its digest. Of a document carried whole it is the document's own. Of a covered copy it is
 *  the copy's, and never the document's: the text as the team read the document, a mark of one fixed length standing
 *  where something is covered, and without any part of which it can't be told that nothing covered is left in it. It
 *  travels with the copy, so whoever checks the case finds the passages quoted there. It is not stated where a passage
 *  quoted stands in a part left out, which is then neither confirmed nor denied.
 *
 *  A document in which nobody looked for what may tell of a person is not carried (`home_details_unchecked`).
 *
 *  Material from an unnamed source stands under an opaque id, since the number of an older one tells its place among
 *  what came in, and its words may name somebody; what is held under an older id is captured again to be published. A
 *  case with any such material lists all its material in the order of the digests, which says nothing of when each came
 *  in. Both are judged by `hour_told`. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:a7ncz0 — The id grammar
// canon:fp4kz9 — What the case file holds
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export type Material = {
  readonly sha256: Sha256Hex;
  readonly document: Id<string>;
  readonly title: string | null;
  readonly text: Sha256Hex | null;
  readonly travels: Travels;
} & (
  | {
      readonly is: "document" | "photo" | "member_document";
      readonly custody: readonly CustodyHop[];
      readonly author: ContentAuthor;
      readonly source: NamedSource;
      readonly origin: string | null;
      readonly cutFromServed: boolean;
      readonly archivedCopy: string | null;
      readonly attestations: readonly Attestation[];
      readonly captureGrade: Exclude<GradeLetter, "D"> | null;
      readonly selfAttested: SelfAttested | null;
      readonly releases: readonly ReleasedFromHold[];
      readonly sealed: boolean;
    }
  | {
      readonly is: "photo" | "member_document";
      readonly custody: readonly CustodyHopByDay[];
      readonly author: ContentAuthorByDay;
      readonly source: UnnamedSource;
      readonly origin: null;
      readonly archivedCopy: null;
      readonly attestations: readonly AttestationByDay[];
      readonly captureGrade: Exclude<GradeLetter, "D"> | null;
      readonly selfAttested: ByDay<SelfAttested> | null;
      readonly releases: readonly ReleasedFromHold[];
      readonly sealed: boolean;
      readonly earlierTimestamp: EarlierTimestamp;
    }
  | {
      readonly is: "observation";
      readonly custody: readonly CustodyHop[];
      readonly author: null;
      readonly source: null;
      readonly origin: null;
      readonly archivedCopy: null;
      readonly attestations: readonly [MemberAttestation, ...Attestation[]];
    }
  | {
      readonly is: "observation";
      readonly custody: readonly CustodyHopByDay[];
      readonly author: null;
      readonly source: RelayedSource;
      readonly origin: null;
      readonly archivedCopy: null;
      readonly attestations: readonly [VouchedByDay, ...AttestationByDay[]];
      readonly earlierTimestamp: EarlierTimestamp;
    }
);

/** Takes a document as the case lists it and returns which of what would vouch for its copy from outside the team the case
 *  lacks (`SelfAttested`). With none lacking the document is co-attested. A timestamp of its container counts. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
export const lackingVouchers: (material: Material) => readonly ("timestamp" | "archive")[] = lackingVouchersImpl;

/** Takes a document, `undefined` for one the case does not list, and a passage cited of it, and returns the register's row
 *  the passage is of, by its address; `null` where the document travels otherwise, or has no extract of that address. */
export const rowQuoted: (material: Material | undefined, passage: CitedPassage) => RegisterExtract | null =
  rowQuotedImpl;

/** One unit of a document's extracted text, as its reader gave it: where it is, and its words. */
export type ExtractedUnit = { readonly extent: Extent; readonly text: string };

// ---- the calculations ----

/** One input of a calculation, by its name in the recipe, which is `threshold` for a value a result is set beside:
 *  `readFrom` has the documents and observations of the case it was read from, each by its digest; and `people` says
 *  whether a table's rows are people. It is `carried` as the case's own file of it, with the digest of its bytes, which
 *  are `writeCalculationInput`'s of it and of nothing else, and a figure is stated here too.
 *  Where it would publish what the case does not, it is not carried and names what it was read from that does not travel
 *  whole, and the calculation cannot be recomputed from the case file, which the edition says. It then has no digest, from
 *  which an amount or a short table could be found by trying.
 *
 *  `inText` says whether the words cited for a figure that a member typed in have its number and, where one was given
 *  with it, its period, `null` where that can't be told or was never asked. Left out, nothing is said. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:fp4kz9 — What the case file holds
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export type CalculationInput = {
  readonly name: string;
  readonly readFrom: readonly Sha256Hex[];
  readonly people: boolean;
} & (
  | { readonly is: "table"; readonly figure: null; readonly sha256: Sha256Hex; readonly carried: true }
  | {
      readonly is: "figure";
      readonly figure: Figure;
      readonly sha256: Sha256Hex;
      readonly carried: true;
      readonly inText?: { readonly amount: boolean | null; readonly period?: boolean | null };
    }
  | {
      readonly is: "table" | "figure";
      readonly figure: null;
      readonly sha256: null;
      readonly carried: { readonly notCarried: Sha256Hex };
    }
);

/** The days counted as not working where a recipe counts business days: the office whose days they are, `null` for no
 *  one's in particular; the days of every week that are; and for each year counted over, its other closed days, as
 *  `YYYY-MM-DD`. A year not listed is one whose closed days the record could not tell: a count over any day of it but
 *  those of every week is undetermined. */
export type WorkingCalendar = {
  readonly office: Office | null;
  readonly weekend: readonly Weekday[];
  readonly years: readonly { readonly year: number; readonly closed: readonly string[] }[];
};

/** How the identifiers a recipe joins on were read: the space they are in; the version of the rules they were read by,
 *  in words; and the digest of the readings, a table `writeCalculationInput` writes with two text fields, `written`,
 *  each identifier as the tables have it, and `normal`, the one form it stands for, empty where it is none of that
 *  space. The readings are carried, as an input is, where every input is, and otherwise neither they nor their digest
 *  is stated, which is then `null`, since they tell the identifiers of what is not. */
export type IdentifierReadings = {
  readonly space: string;
  readonly version: string;
  readonly sha256: Sha256Hex | null;
};

/** A body's fiscal year as a recipe read it: the body as the recipe names it, `*` for every body's, and the day the year
 *  begins on, as `MM-DD`, or `null` where the record could not tell it, under which no row lies in a fiscal year of that
 *  body. */
export type FiscalYearRead = { readonly body: string; readonly start: string | null };

/** What a recipe was evaluated under beside its inputs: the working calendar, `null` where it had none or one that does
 *  not know the days of every week, under which no business day is counted; and the readings of each space it joins in,
 *  none listed where none were given. Two more are stated where a step grouped rows over such a period, and are
 *  otherwise left out, as they are of every recipe of `bio-calc/1`: over weeks, the day a week begins on, `null` where
 *  the record could not tell it, under which no row lies in a week; and over fiscal years, each body's, once. */
// canon:fp4kz9 — What the case file holds
export type CalculationSettings = {
  readonly calendar: WorkingCalendar | null;
  readonly identifiers: readonly IdentifierReadings[];
  readonly weekBegins?: Weekday | null;
  readonly fiscalYears?: readonly FiscalYearRead[];
};

/** What a recipe, or one of its steps, came to; a share is a `ratio`. A table is whole, its rows being its cells in the
 *  order of its fields, `null` for an empty one. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
export type CalculationOutput =
  | { readonly is: "figure"; readonly figure: Figure }
  | {
      readonly is: "ratio";
      readonly value: Figure | Undetermined;
      readonly numerator: Figure | Undetermined;
      readonly denominator: Figure | Undetermined;
    }
  | { readonly is: "comparison"; readonly stands: "lower" | "equal" | "higher" }
  | { readonly is: "undetermined"; readonly why: UndeterminedCode }
  | {
      readonly is: "table";
      readonly fields: readonly TableField[];
      readonly rows: readonly (readonly JsonValue[])[];
    };

/** One step of a recipe as it was evaluated. `inputRows` is how many rows it read, `null` for a value; `apart`, those it
 *  set aside as undetermined, by why and, for a join, by side; and `leftOut`, of a grouping over a period and no other
 *  step, those left out of the periods asked for, which are not undetermined. */
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export type CalculationStep = {
  readonly step: string;
  readonly op: Step["op"];
  readonly inputRows: number | null;
  readonly output:
    | Exclude<CalculationOutput, { readonly is: "table" }>
    | { readonly is: "rows"; readonly rows: number };
  readonly apart: readonly {
    readonly why: UndeterminedCode;
    readonly side: "left" | "right" | null;
    readonly rows: number;
  }[];
  readonly leftOut?: readonly { readonly why: LeftOutCode; readonly rows: number }[];
};

/** A recipe's results: what it came to, how many rows its steps set aside, and every step. */
export type CalculationResults = {
  readonly output: CalculationOutput;
  readonly undeterminedRows: number;
  readonly steps: readonly CalculationStep[];
};

/** The deepest that data of a case, or of a file it carries, may nest: a text past it is refused unread. */
export const DATA_NESTING: number = DATA_NESTINGImpl;

/** Takes a table or a figure as a recipe is given it, and returns the bytes it is carried and fingerprinted as:
 *  canonical JSON of a table's fields and its rows, each row its cells in the fields' order, or of a figure. A cell
 *  that a row lacks is written as an empty one, which the engine reads alike, and what is no field of it is left out. A
 *  row not of as many cells as fields, or a text past `DATA_NESTING`, is a defect and throws. */
// canon:fp4kz9 — What the case file holds
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export const writeCalculationInput: (input: TableInput | Figure) => string = writeCalculationInputImpl;

/** The text is not one `writeCalculationInput` writes. */
export type CalculationInputMalformed = "calculation_input_malformed";

/** Takes a carried input's text and returns the table or figure it is, as a recipe is given it, or refuses it. A
 *  table's rows come as its cells in the fields' order, on every pass anew. A recipe over what is read here gives what
 *  it gave over what was written. Never throws. */
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export const readCalculationInput: (text: string) => Outcome<TableInput | Figure, CalculationInputMalformed> =
  readCalculationInputImpl;

/** Takes a value from outside and returns whether it is a figure the engine reads. Never throws. */
export const isFigure: (value: unknown) => value is Figure = isFigureImpl;
/** An amount and its currency's code as a reader writes money: "£72,000", and by the code where the checks of sentences
 *  read no sign for it, "CAD 72,000". */
export const moneyWords: (amount: string, currency: string) => string = moneyWordsImpl;

/** Takes what a recipe's evaluation answered and returns it as a case states it, so that a stranger who evaluates it
 *  again compares the two whole. */
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export const calculationResults: (evaluation: Evaluation) => CalculationResults = calculationResultsImpl;

/** Takes a recipe, its inputs as the case lists them and its method version, and returns the key its results are stated
 *  under, over the recipe, the inputs' digests by name and the method, an input not carried standing by its name
 *  alone. Made from what the case states alone, it isn't the key the team's record keeps the results under. */
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
export const calculationKey: (
  recipe: Recipe,
  inputs: readonly Pick<CalculationInput, "name" | "sha256">[],
  method: MethodVersion,
) => Sha256Hex = calculationKeyImpl;

/** Takes a calculation by recipe and a reader of the readings its settings name, `null` for one not at hand, and
 *  returns what the engine is given beside its inputs: the working calendar, the day a week begins on, the fiscal years,
 *  the readings of its identifiers, and which inputs are people. An identifier that no readings hold is unresolved, and
 *  a row that lacks a cell is passed over. Never throws. */
// canon:fp4kz9 — What the case file holds
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export const evaluationOptions: (
  calculation: RecipeCalculation,
  readings: (sha256: Sha256Hex) => TableInput | Figure | null,
) => EvaluateOptions = evaluationOptionsImpl;

/** What a member chose of a recipe's figures, for that calculation alone: the resolution, `natural` where each figure
 *  stands for its own period, or a period they asked for, or accepted when it was suggested; the way the
 *  figures of one such period were made one, `null` where they were only counted or none were combined; which state
 *  counts wherever a figure is given in several, `null` where nothing was chosen; and the states chosen by themselves,
 *  before that: a money fact by its id in the team's record, a table or a cited figure by its input's name. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type FiguresChosen = {
  readonly resolution: FigureResolution;
  readonly combining: Combining | null;
  readonly states: Exclude<StateChosen, { readonly by: "state" }> | null;
  readonly named: readonly string[];
};

/** The period a figure is of, as the record holds it: a date-time; what a table's row has in the column of its period,
 *  as written; or its first and last day, as `YYYY-MM-DD`. */
export type FigurePeriod = DateTime | { readonly written: string } | { readonly start: string; readonly end: string };

/** One figure behind a result: a money fact by its id, a row by its number in its sheet, or `null` for all of its input;
 *  its own period, `null` where that can't be told; and how settled its source says it is, `undetermined` where the record
 *  has no one standing for it, as where the source says nothing, nobody read it there, or a calculation's own
 *  figures have several. `amountEntered`, `periodEntered`: a money fact's amount, or its year or day, wasn't found in the
 *  words cited for it, or for the one it was read from, and is what a member entered; `null`: can't be told. Left
 *  out, nothing is said. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export type FigureTold = {
  readonly of: { readonly fact: Id<"MNY"> } | { readonly row: number } | null;
  readonly period: FigurePeriod | null;
  readonly standing: FigureStanding;
  readonly amountEntered?: true | null;
  readonly periodEntered?: true | null;
};

/** Why a figure was left out, which is never that it is wrong: another state of it was chosen; another source gives the
 *  same amount, which counts once; the amount it adjusts doesn't count; or its period crosses the edge of the one asked
 *  for, is coarser, or lies outside it. */
export type FigureLeftOutWhy = StateLeftOutCode | LeftOutCode | "counted_once" | "adjusted_left_out" | "period_outside";

/** The figures of one input, by its name, that a recipe's result was made from, and apart from them those left out.
 *  `count` is how many counted; `span`, the first and the last day their periods reach, `null` where none is known by its
 *  days, and `unplaced` how many are so; `listed`, on either side, the first 100, in the input's order; and, for another
 *  calculation, `chosen` is what was chosen of its own figures, `null` for any other input, and `workedOut` says that its
 *  span is only the period that a member named for it. Of a list of things and of a sample, `count` alone is told. An
 *  input left out whole is here, though it is not among the calculation's inputs, which are those it was computed over.
 *  Of an input that is not carried no figure is listed on either side, and the counts stand. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type InputFigures = {
  readonly input: string;
  readonly count: number;
  readonly standings: { readonly [Standing in FigureStanding]?: number };
  readonly span: { readonly from: string; readonly to: string } | null;
  readonly unplaced: number;
  readonly listed: readonly FigureTold[];
  readonly leftOut: {
    readonly count: number;
    readonly listed: readonly (FigureTold & { readonly why: FigureLeftOutWhy })[];
  };
  readonly chosen: FiguresChosen | null;
  readonly workedOut?: true;
};

/** What a calculation counts, in the words of the member who made it; the population counted and the measure's own
 *  definition, each `null` where none is recorded; the date it measures, `null` where it is evidence of no occurrence;
 *  and what was chosen of its figures: left out of a workbook, and of a case written before it was stated, which is not
 *  to say that nothing was chosen. */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export type CalculationTerms = {
  readonly counts: string;
  readonly population: string | null;
  readonly definition: string | null;
  readonly measuresOn: DateTime | null;
  readonly figures?: FiguresChosen;
};

/** What a calculation computes, by the record's own closed list: an `estimate` is over a draw and a `target` says whether
 *  one was met; from `outcome_share` on each is a measure over uses of powers: outcome shares, consistency among like
 *  cases, before and after a norm changed, reasons missing, reasons repeated, waivers as a share of all acts. */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
export type CalculationKind =
  | "count"
  | "total"
  | "share"
  | "ratio"
  | "difference"
  | "comparison"
  | "span"
  | "unit_cost"
  | "budget_against_actuals"
  | "ranking"
  | "estimate"
  | "target"
  | "outcome_share"
  | "consistency"
  | "before_after"
  | "reasons_missing"
  | "reasons_repeated"
  | "waiver_share";

/** The method note of a workbook, in its author's words, no part blank: the one in force as the case is prepared. Earlier
 *  ones stay in the record. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
export type WorkbookMethodNote = {
  readonly purpose: string;
  readonly sources: string;
  readonly steps: string;
  readonly limitations: string;
};

/** That a second member checked a workbook, what they found and when. Neither their name nor their note is stated:
 *  being named is each member's choice, made for their credit. */
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
export type WorkbookCheck = {
  readonly outcome: "agrees" | "disagrees" | "could_not_check";
  readonly at: CaseMoment;
};

/** What is stated of the money facts a recipe was given, by itself or through another calculation it takes a result
 *  from: how many of those named for it had been withdrawn and so were left out, each counted once and never as zero;
 *  and whether any that was counted is a transfer between two funds, so that a total across funds may hold one amount
 *  twice. */
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export type MoneyFactsGiven = { readonly withdrawn: number; readonly transfers: boolean };

/** What is stated of any calculation. `kind` is `null` where the record holds none; `recomputed` says whether it agreed
 *  when the case was prepared, without which no case is published; `disclosed` is what the publisher says of a workbook
 *  that didn't come to the same as a whole, or wasn't recomputed, `null` for nothing; and `countsUnfound`, that a figure
 *  its result counts, itself or through another calculation, or that figure's year or day, wasn't found in the words
 *  cited for it: the result is then no fact that the case shows. */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
export type AnyCalculation = {
  readonly calculation: Id<"CALC">;
  readonly question: string;
  readonly terms: CalculationTerms;
  readonly period: DateTime;
  readonly kind: CalculationKind | null;
  readonly inputs: readonly CalculationInput[];
  readonly method: MethodVersion;
  readonly recomputed: "agrees" | "differs" | "unbound";
  readonly disclosed: string | null;
  readonly countsUnfound?: true;
};

/** A calculation by a recipe, whose `methodNote` is `null` where none was written, and `moneyFacts` where it was given
 *  none. `figures` has each input once, left out where the record holds none of them, as of a calculation made before
 *  they were told, or the case was written before it stated them. `recomputed` says whether the recipe gave these results
 *  again. */
export type RecipeCalculation = AnyCalculation & {
  readonly recipe: Recipe;
  readonly methodNote: string | null;
  readonly settings: CalculationSettings;
  readonly moneyFacts: MoneyFactsGiven | null;
  readonly results: CalculationResults;
  readonly figures?: readonly InputFigures[];
  readonly resultKey: Sha256Hex;
  readonly workbook: null;
};

/** A rectangle of a workbook's input cells tied to a source: its sheet, by name; its `range`, such as `B2` or `B2:B40`;
 *  the input it is tied to; `inputRange`, the range of that in the same form where it is a table, its field names as row 1
 *  and its first field as column A, and `null` where it is a figure; and whether each cell was its source's when the case
 *  was prepared. */
// canon:ttgdfy — Binding, of a workbook
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
export type WorkbookBinding = {
  readonly sheet: string;
  readonly range: string;
  readonly input: string;
  readonly inputRange: string | null;
  readonly agreed: boolean;
};

/** What came of recomputing a workbook's formulas when the case was prepared: whether the engine's values agree with the
 *  file's, wholly, in part or not, its `agreement` `null` where that is not measured; or that it was not recomputed, and
 *  why: no engine, one that refused the file, or a file past its bound. */
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
// canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
export type WorkbookRecompute = { readonly at: CaseMoment } & (
  | {
      readonly outcome: "agrees" | "differs" | "partial";
      readonly engine: {
        readonly name: string;
        readonly version: string;
        readonly agreement: {
          readonly cells: string;
          readonly workbooks: string;
          readonly measuredOn: string;
        } | null;
      };
    }
  | { readonly outcome: "not_recomputed_here"; readonly why: "no_worker" | "worker_refused" | "over_bound" }
);

/** A calculation by a workbook. `copy` is the digest of the file carried, cleaned of its hidden details; `original`
 *  names the file as a member supplied it, never carried, sealed (`sealedFingerprint`) unless it held nothing to clean:
 *  then, and only then, the two are one file, under one digest. `results` are the cells the case reads its results from,
 *  each with the value the file holds, as text. `methodNote` is `null` where none was written, and `checks` has every one
 *  that a second member made, in their order; that none was made is said too. Its inputs are what its cells are tied to
 *  and nothing else. `recomputed` says whether its input cells are their sources', and is `unbound` where any is tied
 *  to none. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
export type WorkbookCalculation = AnyCalculation & {
  readonly recipe: null;
  readonly methodNote: WorkbookMethodNote | null;
  readonly workbook: {
    readonly copy: Sha256Hex;
    readonly original: Sha256Hex;
    readonly nothingToClean: boolean;
    readonly bindings: readonly WorkbookBinding[];
    readonly results: readonly { readonly sheet: string; readonly cell: string; readonly value: string }[];
    readonly recompute: WorkbookRecompute;
    readonly checks: readonly WorkbookCheck[];
  };
};

/** A calculation the chain reaches, with all it needs to be made again. */
// canon:fp4kz9 — What the case file holds
// canon:s6dgdk — Checks other parts assign to publication run with these
export type CaseCalculation = RecipeCalculation | WorkbookCalculation;

/** Takes a value from outside and the path it stands at, and returns the path of the first field that is not a
 *  `CaseCalculation`'s, or `null` where it is one. A field no calculation has is one such. The path goes on from the one
 *  given: names joined by periods, a place in a list in brackets, from zero. Never throws. */
// canon:jqkcph — A calculation is one record object, with recipes and workbooks as its two engines
export const calculationMalformedAt: (value: unknown, at: string) => string | null = calculationMalformedAtImpl;

// ---- what was searched, what happened and what was done ----

/** The four levels a search may run at. */
// canon:ak1b6b — Four levels may need to be searched, and the open internet is the fourth
export type SearchLevel = "meaning" | "content" | "documents" | "internet";

/** What a level's search came to, over the subjects the case itself names there, decided by the counts beside it,
 *  the first that holds: `no_subjects` where there is none, and none unidentified, which is not coverage; `partial`
 *  where there are only unidentified ones; `searched` where every subject was looked at and none is unidentified;
 *  `partial` where any was looked at; `never_looked` where it is established for every one, and none is
 *  unidentified; and otherwise `undetermined`. */
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
export type SearchOutcome = "searched" | "partial" | "never_looked" | "undetermined" | "no_subjects";

/** One level's answer: its outcome; how many subjects the case names there, taken downward from its findings, their
 *  legs, the content cited, the captures and their addresses, and never from the log of what was looked at; how many
 *  of them were looked at, never looked at, or cannot be told; how many of the case's referents could be resolved to
 *  no subject; and when a subject was last looked at. At the documents level holding a capture is having looked, so
 *  none there was never looked at. */
// canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
// canon:mfcbfe — At the document level, possession is the look
export type LevelSearched = {
  readonly outcome: SearchOutcome;
  readonly subjects: number;
  readonly looked: number;
  readonly neverLooked: number;
  readonly undetermined: number;
  readonly unidentified: number;
  readonly lastLooked: CaseMoment | null;
};

/** One search that was made: the level searched, what was looked for, what came of it, and when. */
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
export type Look = {
  readonly level: SearchLevel;
  readonly asked: string;
  readonly outcome: string;
  readonly at: CaseMoment;
};

/** What was searched, as computed when the case was written: every level's answer, none left silent, and the
 *  searches the case names. */
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
export type Searched = {
  readonly at: CaseMoment;
  readonly levels: Readonly<Record<SearchLevel, LevelSearched>>;
  readonly looks: readonly Look[];
};

/** One item of the timeline: when, as held, or `null` where undetermined; what happened; and its source, which is
 *  always stated: a document or observation of the case, or the team's own record of its own act, such as a request
 *  it sent. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export type TimelineItem = {
  readonly when: DateTime | null;
  readonly what: string;
  readonly source: { readonly material: Sha256Hex } | "team_record";
};

/** One of the team's outward acts, as the case's record of actions holds them: an act taken; a step of an escalation,
 *  its opening, a move to another stage, an attachment, its end or its reopening; something asked for as evidence,
 *  shown beside the acts as context; or that the team stopped pursuing something, always with its date, and with the
 *  reason only where a member wrote it into the case. Nothing of what was weighed inside stands here, no confidential
 *  act and nothing of a counsel matter. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
export type OutwardAct =
  | { readonly is: "act" | "escalation" | "evidence_seeking"; readonly what: string; readonly when: DateTime | null }
  | {
      readonly is: "stopped_pursuing";
      readonly what: string;
      readonly when: DateTime;
      readonly reason: string | null;
    };

/** How much lasting harm a wrong filing on this evidence could do, as a member stated it, or that none did. */
// canon:11j3g7 — The risk classification is included in the evidence package's metadata
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
export type RiskTier = "file_freely" | "file_with_caution" | "not_without_counsel" | "undetermined";
