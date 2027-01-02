// The form of a case document's facts, checked where they enter: every field of its type, and none beside. The grading
// method reads what is admitted here without checking it again.

import { type ContentAddress, type Extent, readExtent } from "@civicsmith/found-passages";
import type { ActNamed, Numbered, ThingNamed } from "@civicsmith/found-rule-questions";
import {
  canonicalJson,
  type GradeLetter,
  type JsonValue,
  parseTeamSlug,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import {
  type AppliedStatement,
  type Axis,
  type Bar,
  type Bound,
  type BoundKind,
  type FrozenStrength,
  type GradingVersion,
  type Independence,
  type LegRole,
  type LegTarget,
  type OriginKind,
  readLegTarget,
} from "@civicsmith/slice-basis";
import {
  type AcceptedWork,
  type ActKind,
  type AgainstOffice,
  type Attestation,
  type AttestationByDay,
  type CaseCalculation,
  type CaseFalsifier,
  type CaseIndependence,
  type CaseLeg,
  type CaseLegFacts,
  type CaseMoment,
  type ChainFinding,
  type CitedConnection,
  type CitedEdition,
  type CitedOccurrence,
  type CitedPassage,
  type CitedStandard,
  type ConcludedUnder,
  type ContentAuthor,
  type ContentAuthorByDay,
  type Credit,
  type CustodyHop,
  type CustodyHopByDay,
  calculationMalformedAt,
  type DividedFrom,
  type EarlierTimestamp,
  type HomeDetail,
  type HowTheyKnow,
  isFindingKey,
  type LeftOutOfCopy,
  type LevelSearched,
  type Look,
  type Material,
  type MemberAttestation,
  type NamedSource,
  type OfficePart,
  type OutwardAct,
  type Recipient,
  type RegisterExtract,
  type RegisterFile,
  type RelayedSource,
  type ReleasedFromHold,
  type RiskTier,
  type Searched,
  type SearchLevel,
  type SearchOutcome,
  type SelfAttested,
  type ShownGenuine,
  type StampedContainer,
  type StandardAccess,
  type StandardBinding,
  type TimelineItem,
  type Travels,
  type UnnamedSource,
  type WithheldSource,
} from "@civicsmith/slice-case-facts";
import type {
  Acknowledgments,
  BiasManifest,
  CarriedSide,
  CaseAct,
  CaseDetermination,
  CaseDocument,
  CaseFinding,
  CaseFormat,
  CaseOutcome,
  ChecksVersion,
  Cite,
  DeclaredStake,
  DeterminedOn,
  DisclosedContradiction,
  DraftablePart,
  FindingRole,
  JudgedRef,
  LeftOutOfCase,
  LeftOutThing,
  LensStatement,
  MachineDraft,
  NamedPerson,
  NormJudged,
  OpenedThinking,
  PersonFact,
  PreviousEdition,
  RelatedWork,
  SaidAndShown,
  Sentence,
  ShownBy,
  ShownHere,
  Stakes,
  StatementKind,
  StatementWriter,
  TieAttestation,
} from "../contract.ts";
import { ruleShape, rulesNamed, wordsIn } from "./rule-shape.ts";
import {
  chosen,
  count,
  dateTime,
  day,
  digest,
  type Fields,
  flag,
  id,
  isRow,
  keyed,
  list,
  matching,
  moment,
  none,
  object,
  oneOf,
  opaqueId,
  ordinal,
  orNull,
  type Shape,
  tagged,
  text,
  word,
  yes,
} from "./shape.ts";

const has = (row: Readonly<Record<string, unknown>>, name: string): boolean => Object.hasOwn(row, name);

const key: Shape<string> = matching(isFindingKey);

// ---- who ----

// A handle's form as the record keeps one, which no legal name has. A cover is whatever an administrator gave, so its form
// tells nothing.
// canon:31kwke — Attribution level
const handle: Shape<string> = matching((name) => /^[a-z0-9][a-z0-9-]{1,40}$/.test(name));
const credit: Shape<Credit> = tagged<Credit, "level">("level", {
  team: object({ level: word("team") }),
  project: object({ level: word("project") }),
  cover: object({ level: word("cover"), name: text }),
  name: object({ level: word("name"), name: handle }),
});
const reader = chosen<Credit | Recipient>((row) => (has(row, "recipient") ? object({ recipient: text }) : credit));
const withheld: Shape<WithheldSource> = object({ withheld: yes, reason: text });
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
const relayedFields: Fields<RelayedSource> = {
  withheld: yes,
  reason: text,
  knows: chosen<HowTheyKnow>((row) =>
    has(row, "notSafeToSay") ? object({ notSafeToSay: yes }) : object({ words: text }),
  ),
};
const relayedSource: Shape<RelayedSource> = object(relayedFields);
// canon:bas156 — Published case
const unnamedSource: Shape<UnnamedSource> = object<UnnamedSource>({
  ...relayedFields,
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  genuine: orNull(
    object<ShownGenuine>({
      by: oneOf<ShownGenuine["by"]>({ issuer: true, public_copy: true, other: true }),
      who: text,
      how: text,
    }),
  ),
  receipts: list(object({ fingerprint: digest, day })),
});
const namedSource: Shape<NamedSource> = tagged<NamedSource, "basis">("basis", {
  published_it: object({ named: text, basis: word("published_it") }),
  gave_it: object({ named: text, basis: word("gave_it") }),
  consent: object({ named: text, basis: word("consent") }),
  already_public: object({ named: text, basis: word("already_public"), citation: text }),
});

// ---- sentences ----

const level = oneOf<SearchLevel>({ meaning: true, content: true, documents: true, internet: true });
type ShowingCite = Extract<ShownBy, { readonly to: unknown }>;
/** The cites that name what may show something: evidence and what was done, and none of what is only said. */
const showing = {
  finding: object({ to: word("finding"), finding: text }),
  leg: object({ to: word("leg"), finding: text, leg: count }),
  material: object({ to: word("material"), material: digest }),
  calculation: object({ to: word("calculation"), calculation: id("CALC") }),
  timeline: object({
    to: word("timeline"),
    lane: oneOf<"they_did" | "we_did">({ they_did: true, we_did: true }),
    item: count,
  }),
  action: object({ to: word("action"), item: count }),
};
const cite: Shape<Cite> = tagged<Cite, "to">("to", {
  ...showing,
  determination: object({ to: word("determination"), item: count }),
  outcome: object({ to: word("outcome"), item: count }),
  level: object({ to: word("level"), level }),
  look: object({ to: word("look"), item: count }),
  exclusion: object({ to: word("exclusion"), item: count }),
  lens: object({ to: word("lens"), statement: text }),
  contradiction: object({ to: word("contradiction"), item: count }),
  previous_edition: object({ to: word("previous_edition") }),
});
const sentence: Shape<Sentence> = object({
  text,
  cites: list(cite),
  as: oneOf<Sentence["as"]>({ fact: true, opinion: true, question: true, own_reason: true }),
});

// ---- the findings and what they rest on ----

const letter = oneOf<GradeLetter>({ A: true, B: true, C: true, D: true });
const axis = oneOf<Axis>({ capture: true, connection: true, testimony: true });
const role = oneOf<LegRole>({ supports: true, cuts_against: true });

type OnAxis = FrozenStrength[Axis];
const onAxis: Shape<OnAxis> = tagged<OnAxis, "state">("state", {
  graded: object({ state: word("graded"), letter, sourceWithheld: flag }),
  unrated: object({ state: word("unrated"), letter: none }),
  undetermined: object({ state: word("undetermined"), letter: none }),
});
const strength: Shape<FrozenStrength> = object({ capture: onAxis, connection: onAxis, testimony: onAxis });

/** An extent as the grammar reads it, with nothing stated that the grammar would leave out. */
const extent: Shape<Extent> = (value, at) => {
  const read = readExtent(value);
  if (!read.ok) return at;
  return Object.keys(value as object).every((name) => Object.hasOwn(read.extent, name)) ? null : at;
};
// A content address is in a digest's form; whether it is the passage's own is a check of the case.
const address = matching<ContentAddress>((value) => /^[0-9a-f]{64}$/.test(value));
const passage: Shape<CitedPassage> = object({
  capture: digest,
  extent,
  chain: orNull(text),
  quoted: text,
  address,
});

const target: Shape<LegTarget> = (value, at) => {
  const read = readLegTarget(value);
  if (!read.ok) return read.field === null ? at : `${at}.${read.field}`;
  // A field given in another form than the target keeps, such as one left out, is not the target the page would name.
  if (canonicalJson(read.value as unknown as JsonValue) !== canonicalJson(value as JsonValue)) return at;
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  return read.value.kind === "derived_connection" ? day(read.value.asOf, `${at}.asOf`) : null;
};

const editionFields: Fields<CitedEdition> = { manifest: digest, address: text, strength };
const accepted: Shape<AcceptedWork> = object<AcceptedWork>({
  ...editionFields,
  team: text,
  case: text,
  edition: ordinal,
  shownTheirs: flag,
  recreated: oneOf({ recreated: true, recreated_in_part: true }),
  missing: list(text),
  unconfirmed: list(text),
  accepted: object({ by: credit, at: moment, reason: text }),
  openIssues: list(text),
});
const NOT_FREE = { reading_room: true, paywalled: true, undetermined: true } as const;
const binding: Shape<StandardBinding> = object({
  answer: oneOf<StandardBinding["answer"]>({ binds: true, benchmark: true, undetermined: true }),
  body: text,
  because: text,
});
const standard: Shape<CitedStandard> = object({
  title: text,
  madeBy: text,
  citedAs: text,
  access: oneOf<StandardAccess>({ free: true, ...NOT_FREE }),
  binding,
  text: orNull(text),
  heldIn: list(digest),
});
const duty = { duty: text, owedBy: text, owedTo: orNull(text), heldIn: list(digest) };
// canon:xpbt1b — What would fall due after its source ended is no longer owed
const occurrence: Shape<CitedOccurrence> = chosen<CitedOccurrence>((row) => {
  const [isEnded, isForbidden] = [has(row, "ended"), has(row, "forbidden")];
  return object<CitedOccurrence>({
    ...{ ...duty, due: isEnded || isForbidden ? none : orNull(dateTime) },
    ...(isEnded && { ended: object({ lastDay: day, exact: flag, shownIn: list(digest) }) }),
    ...(isForbidden && { forbidden: object({ setOff: text }) }),
    ...(has(row, "excused") && { excused: object({ exception: orNull(text), shownIn: list(digest) }) }),
  } as Parameters<typeof object<CitedOccurrence>>[0]);
});
const connection: Shape<CitedConnection> = object({
  from: text,
  to: text,
  relationship: text,
  asserted: object({ by: text, says: text }),
  heldIn: list(digest),
});

const bound: Shape<Bound> = object({
  kind: oneOf<BoundKind>({
    document_capture: true,
    text_derivation: true,
    attested_text: true,
    edge: true,
    stated: true,
    input: true,
    held_text: true,
    trigger: true,
    assertion: true,
    weaker_end: true,
  }),
  letter: orNull(letter),
});
type Effect = AppliedStatement["effect"];
const applied: Shape<AppliedStatement> = object({
  statement: text,
  effect: tagged<Effect, "did">("did", {
    lowered: object({ did: word("lowered"), axis, to: letter }),
    excluded: object({ did: word("excluded") }),
    inference_refused: object({ did: word("inference_refused") }),
  }),
});
const legFacts: Shape<CaseLegFacts> = object({
  own: object({ capture: list(bound), connection: list(bound) }),
  hunch: flag,
  independentOf: list(count),
  applied: list(applied),
});

const legFields = { target, role, ground: orNull(text), facts: legFacts };
const versionCited = (value: unknown, at: string): string | null =>
  value === "undetermined" ? null : object({ capture: digest })(value, at);
/** The leg's target, which the finding's own signature is over, and what is said of the work name one edition. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
const importedFinding: Shape<unknown> = (value, at) => {
  const bad = object({ ...legFields, accepted })(value, at);
  if (bad !== null) return bad;
  const of = value as Extract<CaseLeg, { readonly accepted: unknown }>;
  return of.accepted.edition === of.target.edition ? null : `${at}.accepted.edition`;
};
/** What a leg states beside its target is that of the target's kind and no other's. */
const REST: Readonly<Record<LegTarget["kind"], Shape<unknown>>> = {
  content: object({ ...legFields, version: versionCited, passages: list(passage) }),
  inquiry: object(legFields),
  calculation: object(legFields),
  published_case: object({ ...legFields, published: object(editionFields) }),
  imported_finding: importedFinding,
  standard: object({ ...legFields, standard }),
  occurrence: object({ ...legFields, occurrence }),
  derived_connection: object({ ...legFields, connection }),
};
const leg: Shape<CaseLeg> = (value, at) => {
  if (!isRow(value)) return at;
  const bad = target(value["target"], `${at}.target`);
  return bad ?? REST[(value["target"] as LegTarget).kind](value, at);
};

const falsifier = chosen<CaseFalsifier>((row) =>
  has(row, "none") ? object({ none: yes, acceptedBy: credit, acceptedAt: moment }) : object({ stated: text }),
);
const ORIGINS: Readonly<Record<OriginKind | "not_stated", true>> = {
  document: true,
  capture: true,
  address: true,
  event: true,
  person: true,
  issuer: true,
  table: true,
  calculation: true,
  standard: true,
  obligation: true,
  not_stated: true,
};
const independence: Shape<CaseIndependence> = object({
  state: oneOf<Independence["state"]>({ not_asked: true, independent: true, shared: true, undetermined: true }),
  shared: list(object({ first: text, second: text, through: list(oneOf(ORIGINS)) })),
});
const dividedFrom: Shape<DividedFrom> = object<DividedFrom>({
  parent: (value, at) => (value === "not_published" ? null : id("INQ")(value, at)),
  siblings: list(id("INQ")),
  othersNotPublished: flag,
});
const officePart: Shape<OfficePart> = object({ says: text, legs: list(count) });
const againstOffice: Shape<AgainstOffice> = object<AgainstOffice>({
  office: text,
  criteria: officePart,
  condition: officePart,
  cause: (value, at) => (value === "not_established" ? null : officePart(value, at)),
  effect: orNull(officePart),
  recommendation: orNull(text),
});
const chainFinding: Shape<ChainFinding> = object({
  key,
  inquiry: id("INQ"),
  question: text,
  version: text,
  claim: text,
  againstOffice: orNull(againstOffice),
  falsifier,
  legs: list(leg),
  grounds: list(object({ label: text, assertedBy: credit, at: moment, statement: orNull(text) })),
  independence,
  appliedToClaim: list(text),
  concludedUnder: oneOf<ConcludedUnder>({ in_force: true, another: true, undetermined: true }),
  dividedFrom: orNull(dividedFrom),
});
const findingRole = oneOf<FindingRole>({ relied_on: true, supporting: true });
const caseFinding: Shape<CaseFinding> = object({ key, role: findingRole, edition: ordinal, sha256: digest, strength });

// ---- the evidence ----

const hopWho: Shape<CustodyHop["who"]> = (value, at) =>
  value === "unrecorded"
    ? null
    : chosen<Exclude<CustodyHop["who"], "unrecorded">>((row) =>
        has(row, "member") ? object({ member: credit }) : object({ named: text }),
      )(value, at);
const hop: Shape<CustodyHop> = object<CustodyHop>({ who: hopWho, did: text, at: orNull(moment) });
const hopByDay: Shape<CustodyHopByDay> = object<CustodyHopByDay>({
  who: (value, at) => (isRow(value) && has(value, "withheld") ? withheld : hopWho)(value, at),
  did: text,
  day: orNull(day),
});

/** A signed account shows its signer's key, so it is admitted only beside a member credited by name. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
const signedByName =
  (attested: Shape<never>): Shape<MemberAttestation> =>
  (value, at) => {
    const bad = attested(value, at);
    if (bad !== null) return bad;
    const { credit: by, signed } = value as MemberAttestation;
    return signed === null || by.level === "name" ? null : `${at}.signed`;
  };
const form = (fields: Readonly<Record<string, Shape<unknown>>>): Shape<never> => object(fields) as Shape<never>;
/** The forms of an attestation, given how each states when. */
const attestationForms = (
  when: Readonly<Record<string, Shape<unknown>>>,
  ofMember: Readonly<Record<string, Shape<unknown>>> = {},
) => ({
  member: signedByName(
    form({
      by: word("member"),
      ...when,
      ...ofMember,
      credit,
      signed: orNull(object({ statement: text, signature: text })),
    }),
  ) as Shape<never>,
  timestamp: form({ by: word("timestamp"), authority: text, ...when, token: digest }),
  archive: form({ by: word("archive"), locator: text, ...when }),
  project: form({ by: word("project"), ...when }),
  team: form({ by: word("team") }),
});
const atMoment = attestationForms({ at: moment });
const memberAttestation = atMoment.member as Shape<MemberAttestation>;
const attestation: Shape<Attestation> = tagged<Attestation, "by">("by", atMoment);
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
const stampedContainer: Shape<StampedContainer> = object<StampedContainer>({
  by: word("timestamp"),
  over: word("container"),
  authority: text,
  at: moment,
  token: digest,
});
/** Who vouches for a document with which a container travels: a timestamp may then be over that one. */
const besideContainer: Shape<Attestation> = chosen<Attestation>((row) =>
  has(row, "over") ? (stampedContainer as Shape<Attestation>) : attestation,
);
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
const { archive: _, ...byDay } = attestationForms({ day }, { knowsSource: flag });
const attestationByDay: Shape<AttestationByDay> = tagged<AttestationByDay, "by">("by", byDay);
const earlierTimestamp = oneOf<EarlierTimestamp>({ left_out: true, none: true });
const cameFrom = tagged<RegisterFile["origin"], "came">("came", {
  served: object({ came: word("served"), address: orNull(text), at: moment, changed: orNull(text) }),
  given: object({ came: word("given"), at: moment, published: orNull(text) }),
});
const notStanding = <W extends "gone" | "not_found" | "not_read">(standing: W) =>
  object({ standing: word(standing), since: moment });
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
const registerExtract: Shape<RegisterExtract> = object<RegisterExtract>({
  address,
  register: object({ name: text, source: text, address: text }),
  cells: list(object({ heading: text, written: orNull(text) })),
  leftOut: list(text),
  file: object<RegisterFile>({
    origin: cameFrom,
    inside: orNull(text),
    bytes: orNull(count),
    sha256: orNull(digest),
    of: oneOf<RegisterFile["of"]>({ file: true, file_in_archive: true, answer: true }),
  }),
  line: ordinal,
  standing: tagged<RegisterExtract["standing"], "standing">("standing", {
    stands: object({ standing: word("stands") }),
    gone: notStanding("gone"),
    not_found: notStanding("not_found"),
    not_read: notStanding("not_read"),
  }),
  laterVersion: flag,
  useLimit: orNull(object({ law: text, words: text })),
});
const homeDetail = oneOf<HomeDetail>({ home_address: true, phone_number: true });
const LEFT_OUT: Readonly<Record<LeftOutOfCopy, true>> = {
  earlier_versions: true,
  file_details: true,
  program_data: true,
  attached_files: true,
  active_content: true,
  signatures: true,
  thumbnails: true,
  text_descriptions: true,
  drawings: true,
  notes: true,
  links: true,
  tracked_changes: true,
  whole_cells: true,
  chart_values: true,
  fonts: true,
  hidden_words: true,
};
const travels: Shape<Travels> = tagged<Travels, "as">("as", {
  whole: object({ as: word("whole"), container: orNull(digest) }),
  photo_copy: object({ as: word("photo_copy"), copy: digest, pixels: orNull(digest), covered: flag }),
  cleaned_copy: object({ as: word("cleaned_copy"), copy: digest, nothingToClean: flag }),
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  covered_copy: object({
    as: word("covered_copy"),
    copy: digest,
    covered: list(homeDetail),
    leftOut: list(oneOf<LeftOutOfCopy>(LEFT_OUT)),
  }),
  fingerprint: object({ as: word("fingerprint") }),
  private_list: object({ as: word("private_list") }),
  passages_only: object({
    as: word("passages_only"),
    citedAs: text,
    access: oneOf<Exclude<StandardAccess, "free">>(NOT_FREE),
    howToRead: text,
  }),
  register_extract: object({ as: word("register_extract"), rows: list(registerExtract) }),
});
const author = chosen<ContentAuthor>((row) =>
  has(row, "undetermined") ? object({ undetermined: yes, asOf: moment, basis: text }) : object({ named: text }),
);
const authorByDay = chosen<ContentAuthorByDay>((row) =>
  has(row, "undetermined")
    ? object({ undetermined: yes, day, basis: text })
    : has(row, "withheld")
      ? withheld
      : object({ named: text }),
);
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
const found = list(object({ engine: text, is: oneOf<"found" | "warned">({ found: true, warned: true }), name: text }));
const twoReasons: Shape<readonly [string, string]> = (value, at) =>
  list(text)(value, at) ?? ((value as readonly unknown[]).length === 2 ? null : at);
const release: Shape<ReleasedFromHold> = tagged<ReleasedFromHold, "how">("how", {
  members: object({ how: word("members"), day, found, reasons: twoReasons }),
  second_engine: object({ how: word("second_engine"), day, found, engine: text }),
});
const materialFields = {
  sha256: digest,
  document: id<string>(),
  title: orNull(text),
  text: orNull(digest),
  travels,
};
const documentFields = {
  ...materialFields,
  is: oneOf<Exclude<Material["is"], "observation">>({ document: true, photo: true, member_document: true }),
  releases: list(release),
  sealed: flag,
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  captureGrade: orNull(oneOf<"A" | "B" | "C">({ A: true, B: true, C: true })),
};
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:bas156 — Published case
const fromWithheld = object({
  ...documentFields,
  is: oneOf<"photo" | "member_document">({ photo: true, member_document: true }),
  custody: list(hopByDay),
  author: authorByDay,
  attestations: list(attestationByDay),
  selfAttested: orNull(object({ by: credit, day, reason: text })),
  source: unnamedSource,
  origin: none,
  archivedCopy: none,
  earlierTimestamp,
});
const fromNamed = (attests: Shape<Attestation>) => ({
  ...documentFields,
  custody: list(hop),
  author,
  attestations: list(attests),
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  selfAttested: orNull(object<SelfAttested>({ by: credit, at: moment, reason: text })),
  source: namedSource,
  origin: orNull(text),
  cutFromServed: flag,
  archivedCopy: orNull(text),
});
const named = object(fromNamed(attestation));
const namedInContainer = object(fromNamed(besideContainer));
/** Whether a container travels with a document, so that whoever reads the case can hold a timestamp to it. */
const hasContainer = ({ travels: how }: Readonly<Record<string, unknown>>): boolean =>
  isRow(how) && how["as"] === "whole" && typeof how["container"] === "string";
const accountFields = { ...materialFields, is: word("observation"), author: none, origin: none, archivedCopy: none };
const observation = object({
  ...accountFields,
  custody: list(hop),
  source: none,
  attestations: list(attestation),
});
const relayed = object({
  ...accountFields,
  custody: list(hopByDay),
  source: relayedSource,
  attestations: list(attestationByDay),
  earlierTimestamp,
});
const material: Shape<Material> = (value, at) => {
  if (!isRow(value)) return at;
  const isWithheld = isRow(value["source"]) && has(value["source"], "withheld");
  if (value["is"] !== "observation")
    return (isWithheld ? fromWithheld : hasContainer(value) ? namedInContainer : named)(value, at);
  // The member whose account it is stands first among those who vouch for it.
  return (
    (isWithheld ? relayed : observation)(value, at) ??
    (isWithheld ? byDay.member : memberAttestation)(
      (value["attestations"] as readonly unknown[])[0],
      `${at}.attestations[0]`,
    )
  );
};

const levelSearched: Shape<LevelSearched> = object({
  outcome: oneOf<SearchOutcome>({
    searched: true,
    partial: true,
    never_looked: true,
    undetermined: true,
    no_subjects: true,
  }),
  subjects: count,
  looked: count,
  neverLooked: count,
  undetermined: count,
  unidentified: count,
  lastLooked: orNull(moment),
});
const look: Shape<Look> = object({ level, asked: text, outcome: text, at: moment });
const searched: Shape<Searched> = object({
  at: moment,
  levels: object({
    meaning: levelSearched,
    content: levelSearched,
    documents: levelSearched,
    internet: levelSearched,
  }),
  looks: list(look),
});
const timelineItem: Shape<TimelineItem> = object<TimelineItem>({
  when: orNull(dateTime),
  what: text,
  source: (value, at) => (value === "team_record" ? null : object({ material: digest })(value, at)),
});

// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
const outwardAct: Shape<OutwardAct> = tagged<OutwardAct, "is">("is", {
  act: object({ is: word("act"), what: text, when: orNull(dateTime) }),
  escalation: object({ is: word("escalation"), what: text, when: orNull(dateTime) }),
  evidence_seeking: object({ is: word("evidence_seeking"), what: text, when: orNull(dateTime) }),
  stopped_pursuing: object({ is: word("stopped_pursuing"), what: text, when: dateTime, reason: orNull(text) }),
});

// ---- what the team determined, and what came of it ----

const shownBy: Shape<readonly ShownBy[]> = list(
  chosen<ShownBy>((row) =>
    has(row, "notCarried") ? object({ notCarried: yes }) : tagged<ShowingCite, "to">("to", showing),
  ),
);
const saidAndShown: Shape<SaidAndShown> = object({ says: text, shownBy });
const shownHere: Shape<ShownHere> = tagged<ShownHere, "to">("to", {
  finding: showing.finding,
  leg: showing.leg,
  material: showing.material,
  calculation: showing.calculation,
  timeline: showing.timeline,
});
const cause: Shape<SaidAndShown | "not_established"> = (value, at) =>
  value === "not_established" ? null : saidAndShown(value, at);
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
const normJudged: Shape<NormJudged> = object({
  norm: id<string>(),
  title: text,
  citedAs: text,
  portion: orNull(text),
  inForce: object({ answer: oneOf({ in_force: true, undetermined: true }), because: text }),
  binding,
  outcome: oneOf<NormJudged["outcome"]>({ compliant: true, noncompliant: true, unclear: true }),
  asked: saidAndShown,
  done: orNull(saidAndShown),
  questions: list(text),
});
type Stake = Extract<DeterminedOn, { readonly from: "accepted" }>["stake"];
const theirStake: Shape<Stake> = (value, at) =>
  value === "none_declared" || value === "not_read" ? null : object({ says: text })(value, at);
// canon:zx7qjw — A determination rests on published, held or accepted findings
const determinedOn: Shape<DeterminedOn> = tagged<DeterminedOn, "from">("from", {
  this_case: object({ from: word("this_case"), finding: text }),
  published: object({
    from: word("published"),
    case: id("CASE"),
    edition: ordinal,
    finding: id("INQ"),
    claim: text,
    published: object(editionFields),
  }),
  accepted: object({
    from: word("accepted"),
    finding: text,
    claim: text,
    accepted,
    stake: theirStake,
    publishedOn: orNull(day),
  }),
});
const numbers: Shape<readonly Numbered[]> = list(object<Numbered>({ scheme: text, value: text }));
const thingNamed: Shape<ThingNamed> = object({ name: orNull(text), numbers });
const actKind = oneOf<ActKind>({
  ...{ meeting: true, vote: true, adoption: true, enactment: true, signing: true, award: true, payment: true },
  ...{ transfer: true, filing: true, order: true, hearing: true, issuance: true, publication: true, statement: true },
  ...{ communication: true, appointment: true, departure: true, inspection: true, discretion: true, waiver: true },
  ...{ assessment: true, renewal: true, termination: true, expiry: true, other: true },
});
const actFields = { kind: orNull(actKind), days: orNull(object({ first: day, last: day })), rows: numbers };
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
const actNamed: Shape<ActNamed> = object<ActNamed>({
  ...actFields,
  ...{ office: thingNamed, concerned: list(thingNamed), parties: list(thingNamed) },
  ...{ within: orNull(object(actFields)), settles: flag },
});
const plainAct = { what: text, named: actNamed, office: text, when: orNull(dateTime), actedBy: list(text) };
type NumberFrom = NonNullable<CaseAct["numbersFrom"]>[number];
const numberFrom: Shape<NumberFrom> = object<NumberFrom>({
  scheme: text,
  value: text,
  paper: orNull((value, at) => paperOfNumber(value, at)),
});
const numberedAct = object<CaseAct>({ ...plainAct, numbersFrom: list(numberFrom) } as Fields<CaseAct>);
/** Whether these are the numbers of an act's office, things and parties, each of them, and of proceedings that its rows
 *  name, and no other. */
function areNumbersOf({ office, concerned, parties, within, rows }: ActNamed, from: readonly Numbered[]): boolean {
  const keyOf = ({ scheme, value }: Numbered) => JSON.stringify([scheme, value]);
  const its = new Set([office, ...concerned, ...parties].flatMap((thing) => thing.numbers.map(keyOf)));
  const given = new Set(from.map(keyOf));
  const isInRow = ({ scheme, value }: Numbered) =>
    [...rows, ...(within?.rows ?? [])].some((row) => row.scheme.endsWith(` ${value} (${scheme})`));
  return (
    given.size > 0 &&
    from.every((one) => its.has(keyOf(one)) || isInRow(one)) &&
    [...its].every((one) => given.has(one))
  );
}
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
const act: Shape<CaseAct> = chosen<CaseAct>((row) => {
  if (!has(row, "numbersFrom")) return object(plainAct as Fields<CaseAct>);
  return (value, at) => {
    const bad = numberedAct(value, at);
    if (bad !== null) return bad;
    const { named, numbersFrom = [] } = value as CaseAct;
    return areNumbersOf(named, numbersFrom) ? null : `${at}.numbersFrom`;
  };
});
const determinationFields = {
  determination: id("DETR"),
  act,
  rests: list(determinedOn),
  cause,
  by: credit,
  at: moment,
};
const noNorms: Shape<readonly NormJudged[]> = (value, at) =>
  !Array.isArray(value) ? at : value.length === 0 ? null : `${at}[0]`;
const judged: Shape<JudgedRef> = object({ determination: count, norm: count });
/** One that states what the evidence shows of each rule, and one of the earlier form. */
// canon:16nmcn — Determination
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
const determination: Shape<CaseDetermination> = chosen<CaseDetermination>((row) =>
  has(row, "rules")
    ? object({
        ...determinationFields,
        norms: noNorms,
        rules: list(ruleShape(extent, binding, saidAndShown, judged, shownHere)),
        effect: orNull(saidAndShown),
      })
    : object({ ...determinationFields, norms: list(normJudged) }),
);
type Putting = Extract<CaseOutcome, { readonly is: "harm_addressed" }>["how"];
const carriedFields = { on: day, says: text, shownBy, carriedBy: credit, carriedAt: moment };
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
const outcome: Shape<CaseOutcome> = tagged<CaseOutcome, "is">("is", {
  success: object({
    ...carriedFields,
    is: word("success"),
    success: id("GAIN"),
  }),
  harm_addressed: object({
    ...carriedFields,
    is: word("harm_addressed"),
    consequence: id("HARM"),
    breach: judged,
    how: orNull(
      oneOf<Exclude<Putting, null>>({
        remedied: true,
        mitigated: true,
        compensated: true,
        acknowledged: true,
        cannot_be_undone: true,
      }),
    ),
  }),
  cure: object({ ...carriedFields, is: word("cure"), breach: judged, curedBy: judged }),
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  undone: object({
    ...carriedFields,
    ...{ is: word("undone"), breach: judged, shows: wordsIn(extent), dated: wordsIn(extent) },
  }),
});

// ---- what the case discloses ----

const stake: Shape<DeclaredStake> = object({ says: text, since: moment });
const stakes: Shape<Stakes> = object({ team: orNull(stake), matter: orNull(stake) });

const statementWriter = chosen<StatementWriter>((row) =>
  has(row, "undetermined")
    ? object({ undetermined: yes })
    : object({ by: credit, from: oneOf<"draft" | "publishing">({ draft: true, publishing: true }) }),
);
const acknowledgments: Shape<Acknowledgments> = object({
  read: list(object({ by: reader, at: moment })),
  leftOut: object({ writer: count, publisher: count, undetermined: count }),
  draft: orNull(object({ tiedBy: credit, at: moment })),
});
const lensStatement: Shape<LensStatement> = object({
  id: text,
  kind: oneOf<LensStatement["kind"]>({ scrutiny: true, inference: true, pattern: true }),
  subject: text,
  text,
  justification: text,
  citations: list(text),
  withheld: count,
});
const scope = oneOf<"team" | "project">({ team: true, project: true });
const lens: Shape<BiasManifest> = object({
  sets: list(object({ set: text, revision: ordinal, scope })),
  statements: keyed(lensStatement, "id"),
  fingerprint: digest,
  pinsNotAdopted: list(
    object({
      set: text,
      revision: ordinal,
      scope,
      state: oneOf<"draft" | "proposed" | "retired">({ draft: true, proposed: true, retired: true }),
    }),
  ),
});
const sideAlone = { at: cite, says: text };
type SideWith<Mark extends keyof CarriedSide> = Pick<CarriedSide, "at" | "says" | Mark>;
/** No side is two of these: an amount that a member entered, by its own passage or by that of the figure it rests on, or
 *  one without words of its own. */
const side: Shape<CarriedSide> = chosen<CarriedSide>((row) =>
  has(row, "notInText")
    ? object<SideWith<"notInText">>({ ...sideAlone, notInText: yes })
    : has(row, "beneathNotInText")
      ? object<SideWith<"beneathNotInText">>({ ...sideAlone, beneathNotInText: yes })
      : has(row, "noWords")
        ? object<SideWith<"noWords">>({ ...sideAlone, noWords: yes })
        : object<SideWith<"at">>(sideAlone),
);
type BothSides = Exclude<DisclosedContradiction, { readonly standing: "not_shown" }>["sides"];
const bothSides: Shape<BothSides> = (value, at) => {
  if (!Array.isArray(value) || value.length !== 2) return at;
  const other = isRow(value[1]) && has(value[1], "notCarried") ? object({ notCarried: yes }) : side;
  return side(value[0], `${at}[0]`) ?? other(value[1], `${at}[1]`);
};
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
const oneSide: Shape<readonly [CarriedSide]> = (value, at) =>
  Array.isArray(value) && value.length === 1 ? side(value[0], `${at}[0]`) : at;
// canon:kz6rn4 — The disclosure is stated and attributed
const disclosed = {
  findings: list(text),
  acknowledged: object({ by: credit, at: moment }),
  publisherSays: orNull(text),
};
const contradiction: Shape<DisclosedContradiction> = tagged<DisclosedContradiction, "standing">("standing", {
  in_tension: object({ ...disclosed, standing: word("in_tension"), sides: bothSides }),
  explained: object({ ...disclosed, standing: word("explained"), sides: bothSides }),
  held_irreconcilable: object({ ...disclosed, standing: word("held_irreconcilable"), sides: bothSides }),
  not_shown: object({ ...disclosed, standing: word("not_shown"), sides: oneSide }),
});
const personFields = {
  name: orNull(text),
  basis: oneOf<NamedPerson["basis"]>({
    act: true,
    position: true,
    tie: true,
    interest: true,
    consent: true,
    already_public: true,
    private_party: true,
  }),
  cites: list(cite),
};
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
const person = chosen<NamedPerson>((row) => {
  const said = { ...(has(row, "title") && { title: text }), ...(has(row, "beside") && { beside: text }) };
  return object({ ...personFields, ...said } as Parameters<typeof object<NamedPerson>>[0]);
});
const personFact: Shape<PersonFact> = object({ fact: text, why: text, cites: list(cite) });
/** What a case calls material of people: one that calls nothing so leaves it out. */
const personFacts: Shape<readonly PersonFact[]> = (value, at) =>
  Array.isArray(value) && value.length === 0 ? at : list(personFact)(value, at);
const tie: Shape<TieAttestation> = object({ by: credit, at: moment, signs: flag, ties: list(text) });
const PARTS: Readonly<Record<Extract<DraftablePart, string>, true>> = {
  title: true,
  addressed: true,
  area: true,
  exclusions: true,
  says: true,
  why_this_subject: true,
  scope: true,
  left_out: true,
  acknowledgment: true,
  what_changed: true,
  account: true,
  accepted_work: true,
  determinations: true,
  outcomes: true,
  materials: true,
  calculations: true,
  timeline: true,
  actions: true,
  searched: true,
  lens: true,
  contradictions: true,
  people: true,
  ties: true,
  thinking: true,
  comments: true,
  related_work: true,
};
const machineDraft: Shape<MachineDraft> = object<MachineDraft>({
  part: (value, at) => (isRow(value) ? object({ finding: text })(value, at) : oneOf(PARTS)(value, at)),
  then: oneOf<MachineDraft["then"]>({ revised: true, adopted: true }),
});
const whyLeftOut = object({ leftOut: word("says_of_a_rule") });
const whyActed: Shape<string | { readonly leftOut: "says_of_a_rule" } | null> = (value, at) =>
  isRow(value) ? whyLeftOut(value, at) : orNull(text)(value, at);
const actedOn = <W extends "ruled_out" | "hunch_cleared" | "concluded" | "taken_back">(is: W) =>
  object({ is: word(is), text, why: whyActed, by: credit, at: moment });
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
const thinking: Shape<OpenedThinking> = tagged<OpenedThinking, "is">("is", {
  question: object({ is: word("question"), text }),
  ruled_out: actedOn("ruled_out"),
  hunch_cleared: actedOn("hunch_cleared"),
  concluded: actedOn("concluded"),
  taken_back: actedOn("taken_back"),
  withheld: object({
    is: word("withheld"),
    for: oneOf<"source" | "limited_material">({ source: true, limited_material: true }),
  }),
});
const previous = object<PreviousEdition>({
  edition: ordinal,
  document: digest,
  preparedAt: moment,
  title: text,
  findings: list(
    object<PreviousEdition["findings"][number]>({ inquiry: id("INQ"), claim: text, role: findingRole, strength }),
  ),
});
const calculation: Shape<CaseCalculation> = calculationMalformedAt;
const relatedWork: Shape<RelatedWork> = object({ team: text, title: text, address: text });

// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
const barFields = { declaredAt: moment, reason: text };
const captureBar = oneOf<Exclude<GradeLetter, "D">>({ A: true, B: true, C: true });
const bar = chosen<Bar & { readonly declaredAt: CaseMoment; readonly reason: string }>((row) =>
  row["capture"] === null
    ? object({ ...barFields, capture: none, connection: letter })
    : object({ ...barFields, capture: captureBar, connection: orNull(letter) }),
);
const statements: Shape<CaseDocument["statements"]> = object<CaseDocument["statements"]>({
  says: list(sentence),
  why_this_subject: list(sentence),
  scope: list(sentence),
  left_out: list(sentence),
  acknowledgment: list(sentence),
  what_changed: list(sentence),
} satisfies Readonly<Record<StatementKind, unknown>>);

const teamSlug = matching<TeamSlug>((value) => parseTeamSlug(value).ok);
const caseFormat = oneOf<CaseFormat>({ "civicsmith-case/1": true });
const caseId = id("CASE");

const things = {
  document: object({ is: word("document"), title: text, sha256: digest, place: orNull(extent) }),
  rule: object({ is: word("rule"), norm: id<string>(), title: text, citedAs: text, portion: orNull(text) }),
  published_finding: object({
    is: word("published_finding"),
    case: caseId,
    edition: ordinal,
    finding: id("INQ"),
    address: text,
  }),
} satisfies Readonly<Record<LeftOutThing["is"], unknown>>;
const paperOfNumber = tagged<NonNullable<NumberFrom["paper"]>, "is">("is", {
  document: things.document,
  rule: things.rule,
});
const thing: Shape<LeftOutThing> = tagged<LeftOutThing, "is">("is", things);
const leftOutNamed: Shape<LeftOutOfCase> = object<LeftOutOfCase>({
  rules: rulesNamed,
  evidence: list(object({ finding: text, thing })),
  suggestions: list(
    object({
      finding: text,
      by: oneOf<LeftOutOfCase["suggestions"][number]["by"]>({ ai: true, member: true }),
      claim: orNull(text),
      things: list(object({ thing, says: orNull(text) })),
      reason: orNull(text),
    }),
  ),
  events: list(object({ when: orNull(dateTime), what: text, source: object({ material: digest }) })),
  ends: list(object({ finding: text, leg: count, thing })),
  others: flag,
  othersAside: flag,
});
/** The shape of what was left out though it points the other way: something, or it isn't there. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
const leftOut: Shape<LeftOutOfCase> = (value, at) => {
  const bad = leftOutNamed(value, at);
  if (bad !== null) return bad;
  const { others, othersAside, ...named } = value as LeftOutOfCase;
  return Object.values(named).every((all) => all.length === 0) && !others && !othersAside ? at : null;
};

// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
// canon:ta68p1 — A case document without its manifest block is refused
const always: Fields<Omit<CaseDocument, "leftOut" | "personFacts">> = {
  format: caseFormat,
  language: word("en"),
  method: object({
    grading: oneOf<GradingVersion>({ "civicsmith-grading/1": true }),
    checks: oneOf<ChecksVersion>({ "civicsmith-checks/1": true }),
  }),
  team: object({ slug: teamSlug, address: text }),
  case: caseId,
  edition: ordinal,
  project: opaqueId("PROJ"),
  title: text,
  addressed: object({ to: text, for: text }),
  area: text,
  risk: oneOf<RiskTier>({
    file_freely: true,
    file_with_caution: true,
    not_without_counsel: true,
    undetermined: true,
  }),
  stakes,
  relatedWork: list(relatedWork),
  previous: orNull(previous),
  publisher: credit,
  preparedAt: moment,
  statementWriter,
  acknowledgments,
  statements,
  account: list(sentence),
  machineDrafts: list(machineDraft),
  exclusions: list(object({ what: text, why: text })),
  bar: orNull(bar),
  findings: keyed(caseFinding, "key"),
  chain: keyed(chainFinding, "key"),
  materials: keyed(material, "sha256"),
  calculations: keyed(calculation, "calculation"),
  searched,
  timeline: object({ theyDid: list(timelineItem), weDid: list(timelineItem) }),
  actions: list(outwardAct),
  determinations: list(determination),
  outcomes: list(outcome),
  lens,
  contradictions: list(contradiction),
  people: list(person),
  ties: list(tie),
  comments: list(object({ by: reader, at: moment, text })),
  thinking: list(thinking),
};
const fields = chosen<CaseDocument>((row) =>
  object({
    ...always,
    ...(has(row, "leftOut") ? { leftOut } : {}),
    ...(has(row, "personFacts") ? { personFacts } : {}),
  } as Fields<CaseDocument>),
);

/** Where a rule says what an edition read that isn't before this one, or `null`. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
function readNoEarlier({ edition, determinations }: CaseDocument): string | null {
  for (const [place, { rules = [] }] of determinations.entries())
    for (const [norm, { before }] of rules.entries())
      if (before !== undefined && before.edition >= edition)
        return `determinations[${place}].rules[${norm}].before.edition`;
  return null;
}
export const caseDocument: Shape<CaseDocument> = (value, at) =>
  fields(value, at) ?? readNoEarlier(value as CaseDocument);
