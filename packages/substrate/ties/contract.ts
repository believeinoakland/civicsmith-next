// The contract of `substrate/ties`: the ties dimension. It holds the connections members assert between records, the
// connections derived where two documents resolve to one entity, ties by shared identifiers judged by
// `found/id-spaces`, the sources members attach to declared relations, an agenda item's inferred membership in a
// file, and themes. A document's references are `kernel/record`'s own edges: ties registers `links_to` and walks the
// links a source made, and keeps no table of them. Overlaps between two people are derived on read through
// `substrate/traverse`, never stored. Everything it holds is team-wide, in the meaning scope.

import type { PairJudgment } from "@civicsmith/found-id-spaces";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type {
  Derivation,
  DimensionHold,
  EndGrades,
  Grade,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  CallerClass,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { DespiteHold, OutsideReader, RestingReader } from "@civicsmith/kernel-passages";
import type { EdgeKind, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  AsJson,
  CitationRefused,
  CitedPassage,
  DocumentId,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Reference,
  RelationId,
  RelationKind,
  Removed,
  Stale,
  Unchecked,
} from "@civicsmith/substrate-entities";
import type { Hop, Traverse } from "@civicsmith/substrate-traverse";
import {
  acceptThemeProposal as acceptThemeProposalImpl,
  assertConnection as assertConnectionImpl,
  asserted as assertedImpl,
  attachStepSource as attachStepSourceImpl,
  chooseMention as chooseMentionImpl,
  connectionsOf as connectionsOfImpl,
  declareTheme as declareThemeImpl,
  deriveThrough as deriveThroughImpl,
  editSystemRule as editSystemRuleImpl,
  judgeFileMembership as judgeFileMembershipImpl,
  judgeSharedIdentifier as judgeSharedIdentifierImpl,
  markFileMembershipsStale as markFileMembershipsStaleImpl,
  openThemeProposals as openThemeProposalsImpl,
  overlaps as overlapsImpl,
  PAIRS_DEFAULT as PAIRS_DEFAULTImpl,
  PAIRS_MAX as PAIRS_MAXImpl,
  placeInTheme as placeInThemeImpl,
  proposeForTheme as proposeForThemeImpl,
  readTheme as readThemeImpl,
  recordFileMemberships as recordFileMembershipsImpl,
  STEP_SOURCES_TOLD as STEP_SOURCES_TOLDImpl,
  STEPS_ASKED_MAX as STEPS_ASKED_MAXImpl,
  setAsideThemeProposal as setAsideThemeProposalImpl,
  stepSources as stepSourcesImpl,
  systemRules as systemRulesImpl,
  THEME_FREE_WORDS as THEME_FREE_WORDSImpl,
  THEME_ID as THEME_IDImpl,
  THEME_PLACEMENT_WORK as THEME_PLACEMENT_WORKImpl,
  TIES_PACKAGE as TIES_PACKAGEImpl,
  themes as themesImpl,
  themesOf as themesOfImpl,
  withdrawConnection as withdrawConnectionImpl,
  withdrawFromTheme as withdrawFromThemeImpl,
  withdrawStepSource as withdrawStepSourceImpl,
} from "./src/declare.ts";
import { tiesExpungedUnderHold as tiesExpungedUnderHoldImpl } from "./src/expunged.ts";
import {
  connectionFrom as connectionFromImpl,
  connectionKinds as connectionKindsImpl,
  derivationsMade as derivationsMadeImpl,
  linksTo as linksToImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerKeptReader as registerKeptReaderImpl,
  registerOverlapKinds as registerOverlapKindsImpl,
  registerTextMarkReader as registerTextMarkReaderImpl,
  registerTextReader as registerTextReaderImpl,
  stepSourcesOf as stepSourcesOfImpl,
} from "./src/handle.ts";
import { TIES_READINGS as TIES_READINGSImpl } from "./src/readings.ts";
import { connectionsResting as connectionsRestingImpl } from "./src/resting.ts";
import { startTies as startTiesImpl } from "./src/start.ts";

// ---- binding ----

/** What ties declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. */
// canon:8va9ez — Entities, resolutions and connections belong to the shared record, not to a project
export const TIES_PACKAGE: PackageDeclaration<MeaningScope> = TIES_PACKAGEImpl;

/** What ties' rows name, for an export, stated for each table: each system rule's versions, from the first a member
 *  wrote, as its history; and no file or text. The composition root registers it with the package that exports the
 *  record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const TIES_READINGS: OwnerReadings = TIES_READINGSImpl;

/** Ties' handle, held by the composition root, which fills ties' slot through it. */
export type Ties = Branded<object, "Ties">;

/** Answers the system a captured document belongs to, as `found/id-spaces` judges a pair's ends: a member's attributed
 *  declaration of the document's origin where one is held, else the system the profiles read its capture's addresses
 *  as (`systemOf`, where a host names exactly one origin), else `null`. Given by the composition root, which reads the
 *  declaration and the receipts where they are held (`kernel/provenance`); never kept between calls. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type OriginReader = (
  ctx: CallContext,
  document: DocumentId,
) => { readonly origin: string } | { readonly origin: null };

/** What ties is given at startup: its store handle; its holds on ops, the dimension registry, the record, the
 *  scheduler and work; the handles of entities and traverse; the jurisdiction reader; the origin reader; and the
 *  clock. */
export type TiesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly origin: OriginReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** The code the check ties registers with `kernel/record` refuses with: a basis, version or action-basis leg rests on
 *  a theme or on membership of one. */
// canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
export type ThemeLeg = "theme_leg";

/** Takes what ties is given; registers its connection kinds, its reads and what it answers to a search
 *  (`TiesRecordType`, `TiesField`) with `kernel/dimension`, the edge kind `links_to`, the theme's id kind as a row kind
 *  (so an edge naming a theme resolves and is refused by name) and the check that refuses a leg resting on a theme or a
 *  placement in one (`theme_leg`) with `kernel/record`, and the consumer `connection-derive` with `kernel/scheduler`
 *  (it derives the connections of entities whose resolutions changed, read from entities' feed, at most a batch a
 *  firing) and `ties-expunged` (it removes what was read here out of a document that is expunged, by `whenExpunged` of
 *  `kernel/passages`: the document's derived connections and placements, and the passages, mentions and values that any
 *  other row holds of it, which stays and is seen by nobody; and so, of a document that stays while its file gives way
 *  to a copy, what was read up to then, while what is read in the copy is held anew). From the moment the document is
 *  expunged, or its file gives way, no read here answers or counts any of that, a member's choice of a mention neither,
 *  though a hold may keep it here a while; what a member asserted on their word alone stands. It provides
 *  every op below; and returns the handle, or refuses. Its work hold is the one the composition root bound with
 *  `THEME_PLACEMENT_WORK`. Called once, at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
// canon:2fvj3r — Expunging
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const startTies: (
  start: TiesStart,
) => Outcome<
  Ties,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startTiesImpl;

// ---- kinds of connection ----

/** A connection's nature: referential (two things are about each other) or temporal (one happened after the other,
 *  strictly directional, from the earlier). The two are never collapsed, and are shown apart. */
// canon:ekyegk — Referential and temporal connections are never collapsed into one, and are shown apart
// canon:5gcabv — A temporal connection is strictly directional
// canon:js77at — Referential connection
// canon:m81agm — Temporal connection
export type Nature = "referential" | "temporal";

/** The kinds of connection ties registers with `kernel/dimension`, a closed list, each walked by its own name, each
 *  with a hub bound of 1,000 on one node's set of the kind, the exploration's fan-out (`2t9rhc`):
 *  `mentioned_together`, derived between two documents that resolve to one entity (how many documents one derivation
 *  pairs is `PAIRS_DEFAULT`'s and `PAIRS_MAX`'s bound, not the hub bound);
 *  `source_link`, evidenced at A, a link the source itself made, read from the record's `links_to` edges;
 *  `shared_identifier`, evidenced at B, one identifier judged shared in two independent systems;
 *  `asserted_referential` and `asserted_temporal`, a member's assertion on a stated basis, graded D as testimony;
 *  `step_source`, evidenced, a passage a member attached that states a declared relation; `file_member`, evidenced at
 *  C, an agenda item's membership in a file inferred from positional text; `theme_member`, a member's placement in a
 *  theme, graded; `theme_hunch`, a machine's proposed placement, registered as a hunch kind, ungraded, and never
 *  walked, since it belongs to no inquiry and a hunch is walked only in its own; `readTheme` shows it. Every kind but
 *  `asserted_temporal` is referential. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export type ConnectionKind =
  | "mentioned_together"
  | "source_link"
  | "shared_identifier"
  | "asserted_referential"
  | "asserted_temporal"
  | "step_source"
  | "file_member"
  | "theme_member"
  | "theme_hunch";

/** The rules the system asserts connections on, a closed list: `pair`, two captured documents resolving to one entity
 *  are connected; `shared_identifier`, one identifier judged shared in two independent systems; `file_containment`, an
 *  agenda item's position and containment place it in a file. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export type SystemRuleKey = "pair" | "shared_identifier" | "file_containment";

/** A system rule as held, data a member views and edits: its key; whether the system asserts on it; for `pair`, the
 *  pair bound one derivation applies by default (1 to `PAIRS_MAX`; `null` for the others); and its version, who set
 *  it, when and why (version 1 as shipped, by no member). A connection names the version it was asserted on. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export type SystemRule = {
  readonly key: SystemRuleKey;
  readonly enabled: boolean;
  readonly pairBound: number | null;
  readonly version: number;
  readonly by: Actor | null;
  readonly at: Instant | null;
  readonly reason: string | null;
};

/** Who asserted a connection: the source; the system, on the rule a member can edit that it names; or a member. The
 *  author is not the grade. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:bkqshe — A link the source itself made is recorded as asserted by the source
// canon:jhs2hg — Grade is not the author
export type AssertedBy =
  | { readonly by: "source" }
  | { readonly by: "system"; readonly rule: SystemRuleKey; readonly version: number }
  | { readonly by: "member"; readonly member: Actor };

/** A connection as ties holds or derives it: its id; kind and nature; its two ends; who asserted it; its grade, which
 *  the record earns from how it was established and no caller offers; for a connection through an entity, the entity,
 *  each end's resolution grade and the weaker, which is the connection's one letter, shown first; the reference that
 *  determined it on each side (or `null`); the member's stated basis, or `null`; the passages it cites; whether it is
 *  labeled machine work graded as inferred; for a derived connection, its derivation (method and as-of date), from
 *  which with its kind and ends its id is made, so a leg can cite it as `traverse`'s `ChainHop` (`null` for any other);
 *  for an inferred membership in a file, the latest member's judgment of it (`null` until one is made, and for every
 *  other kind); and when it was made. It is `unchecked` where a passage it cites, or one a member chose on an end, is,
 *  at the bound of the first such passage; and `stale` where an inferred membership is no longer given by a later
 *  reading of the document it was read in.
 *
 *  A reference is its document's own words, and that it stands there is told by them. So to a caller that is no member,
 *  signed in or away, nor the scheduler's own call, no reference counts that stands in a text kept inside the team
 *  (`registerKeptReader`), or that a later reading no longer gives in a document with such a text. In a page, a walk, a
 *  search and a re-derivation alike, a connection through an entity stands for that caller, at each end, on the strongest
 *  mention left, by which its grade goes, and is as one not held where an end has none. Every other connection rests on
 *  no reference that a reader took, and is told whole wherever its places lie: the documents that a member named for an
 *  identifier that two share (`shared_identifier`), whose value it doesn't give, and that one file lies in another
 *  (`file_member`), with the place cited for it, are no words of a text. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:zetkjr — Connection
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
// canon:9rb81p — A connection keeps the reference that determined it on each side
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type Connection = {
  readonly id: RelationshipId;
  readonly kind: ConnectionKind;
  readonly nature: Nature;
  readonly from: Id<string>;
  readonly to: Id<string>;
  readonly assertedBy: AssertedBy;
  readonly grade: Grade;
  readonly through: EntityId | null;
  readonly ends: EndGrades | null;
  readonly references: { readonly from: Reference | null; readonly to: Reference | null };
  readonly basis: string | null;
  readonly cites: readonly CitedPassage[];
  readonly inferred: boolean;
  readonly derivation: Derivation | null;
  readonly judgment: MembershipJudgment | null;
  readonly at: Instant;
} & Unchecked &
  Stale;

/** Takes the handle, and answers the names `kernel/dimension` gave each connection kind. */
export const connectionKinds: (ties: Ties) => Readonly<Record<ConnectionKind, RelationshipKindName>> =
  connectionKindsImpl;

/** Takes the handle, and answers the edge kind `links_to` registered with `kernel/record`: the slice that captures a
 *  document writes, as the source's own links, the edges to the registered documents it links to, never as citations.
 *  Ties reads them through its own hold, from documents held in any team-wide scope (the corpus's included) that the
 *  call may see; a document held in a project's scope shows no link. */
// canon:xaka4d — The references of every document are held as edges between documents
export const linksTo: (ties: Ties) => EdgeKind = linksToImpl;

// ---- the slots ties declares ----

/** A slot was filled after ties served its first call, or a one-filler slot was filled twice; registration is
 *  closed. */
export type SlotClosed = "slot_closed";

/** Takes the handle and relationship kinds an overlap may share a node through (a post, a board, a school, an
 *  employer, an event, a stated tie), and adds them to the kinds `overlaps` walks; called once per owner. Filled at
 *  startup by the composition root with `substrate/organisations`' kinds of line and `substrate/time`'s kinds of taking
 *  part in an event (the values of `eventKinds(time).roles`), which ties imports from neither. Closed at the first
 *  call ties serves; until filled, `overlaps` walks no kind and answers none. */
// canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
export const registerOverlapKinds: (ties: Ties, kinds: readonly RelationshipKindName[]) => Outcome<true, SlotClosed> =
  registerOverlapKindsImpl;

/** Whether an id names a hypothesis: the inquiry's own judgment, which ties holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, as time's is, which judges an id by its form alone and reads no row. A member's
 *  connection is a world fact held as a row the record's gate does not see, so `assertConnection` refuses an end that
 *  names a hypothesis; until the test is filled, it refuses `hypotheses_unreadable`. Every other act ties takes cites
 *  passages of captured documents, which no hypothesis is. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (ties: Ties, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** Whether the text of a captured document's live version holds a value exactly as written: takes the call's context,
 *  the document and the value, and answers `true`, `false`, or `null` where it cannot tell, its text not having been
 *  read. It is asked only of a document the call may see that is released for use, and its answer is never kept. A
 *  throw is a defect. */
// canon:3sxgpd — The document's own bytes are the record's word on what it is
export type TextReader = (ctx: CallContext, document: DocumentId, value: string) => Promise<boolean | null>;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root with
 *  the reader of captured text that `intake/text` keeps, which ties does not import. A captured document's bytes
 *  are a large file, which the record does not read; so a shared identifier is looked for in one through this reader
 *  alone, and until it is filled `judgeSharedIdentifier` refuses such an end `texts_unreadable`. */
// canon:4c74gj — A connection's grade states how it was established, and nothing else
export const registerTextReader: (ties: Ties, reader: TextReader) => Outcome<true, SlotClosed> = registerTextReaderImpl;

/** Tells what of a document is kept from a call, as `keptFrom` of `intake/text` has it, which the composition root binds
 *  with its handle: `null` for a document none of whose words are, else a test of a place in it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KeptReader = (ctx: CallContext) => (document: string) => ((place: Extent) => boolean) | null;

/** Takes the handle and the reader of what is kept inside the team, and registers it; there is one. Filled once at
 *  startup by the composition root, since ties does not import `intake/text`. Until it is, every reference in a document
 *  is kept from everybody but a member, signed in or away, and the scheduler's own call (`Connection`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const registerKeptReader: (ties: Ties, kept: KeptReader) => Outcome<true, SlotClosed> = registerKeptReaderImpl;

/** Answers a digest of a document's whole text as it is read now, the same for two documents of the same text and
 *  another once its text was read anew and differs; or `null` where it has none to tell. Asked only of a document that
 *  the call may see. A throw is a defect. */
export type TextMarkReader = (ctx: CallContext, document: DocumentId) => Promise<string | null>;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root from
 *  the text that `intake/text` keeps, which ties does not import. By it a placement that a member set aside is proposed
 *  again only where the document has changed (`proposeForTheme`); until it is filled, none is in its document. */
// canon:y3drm9 — `kernel/work`: how a package asks for work that returns a proposal
export const registerTextMarkReader: (ties: Ties, reader: TextMarkReader) => Outcome<true, SlotClosed> =
  registerTextMarkReaderImpl;

// ---- what ties answers to a search ----

/** The types of record ties answers a search with, a closed list. `connection`: a standing connection ties holds, of
 *  any kind but a link the source made, which is the record's own edge and is found with its document. `theme`: a
 *  theme. `theme_placement`: a member's placement in a theme. `theme_proposal`: a machine's proposed placement, a
 *  hunch, ungraded, so typed apart that it is never shown as a placement. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export type TiesRecordType = "connection" | "theme" | "theme_placement" | "theme_proposal";

/** The fields a search may ask of ties' records, a closed list; a record of a type that has no such field never
 *  matches a condition on it. Of a connection: `kind`, `nature`, `grade` (its one letter), `asserted_by` (`system` or
 *  `member`), `end` (either end's id) and `through` (the entity it runs through). Of a placement or a proposal:
 *  `theme`, and of a placement its `grade`. Of every record a member made or a machine proposed: `by`, that actor. Of
 *  every record: `recorded`, when it was. Each but `end` may order an answer. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type TiesField = "kind" | "nature" | "grade" | "asserted_by" | "end" | "through" | "theme" | "by" | "recorded";

/** The parts ties' records show, beside the fields above: a connection's ends (`from`, `to`), the label of each entity
 *  at an end or that it runs through (`label`), its stated `basis` and whether it is machine work graded as `inferred`,
 *  with a member's latest `verdict` on an inferred membership (`confirmed` or `rejected`), where one is given; a
 *  theme's `name` and `test`; a placement's or a proposal's `note`; `unchecked`, the level at which a bound went
 *  unchecked, with `unchecked_why`; and `stale`, when a later reading no longer gave an inferred membership. A search's
 *  words are matched against the labels, the basis, the name, the test and the note, and never against a code, an id or
 *  a grade.
 *
 *  A record is answered only where the call may see everything it rests on: both ends and every passage it cites, or
 *  the document placed, and of a proposal where it stands for the call (`Placement`); any other is left out whole. Ties
 *  dates nothing in the world, so a search over days answers every record that otherwise matches as undetermined in
 *  them. One look reads at most 2,000 of the records the call may see, and says so where that cut it; in the owner's own
 *  order the next page takes up where it stopped, and in an order asked for, only the records looked at are ordered. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
export type TiesPart =
  | TiesField
  | "from"
  | "to"
  | "label"
  | "basis"
  | "inferred"
  | "verdict"
  | "name"
  | "test"
  | "note"
  | "unchecked"
  | "unchecked_why"
  | "stale";

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A basis, a reason, a name, a test or a note is blank or longer than its limit, or, since nothing can cut it later, a
 *  member's reason begins with a web address, an asserted connection's basis and a placement's note being such reasons;
 *  the detail names it and the limit. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";
/** An end is not a document or record the call's sight may see, or no such thing is held: the same answer. */
export type EndUnknown = "end_unknown";
/** An end is a document that is not released for use; the detail names it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";
/** Both ends are one. */
export type ConnectionSelf = "connection_self";
/** No standing connection of the act's kind has that id, or one end is hidden from the call; or, read from an end, it has
 *  no such end. */
export type ConnectionUnknown = "connection_unknown";
/** The caller is not a member acting in their own session: a machine never asserts, places, declares or judges. */
export type NotAMember = "not_a_member";
/** An end names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";
/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";

// ---- asserting and deriving ----

/** Takes two ends, a nature (a temporal one from the earlier) and the member's stated basis, and records the member's
 *  connection, graded D as testimony with its author, kept apart from derived connections and never rewritten by a
 *  derivation. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:rqwfmm — What grade D lacks is a captured document, not a basis
// canon:a76azx — Grade is not credibility
export const assertConnection: Op<
  { readonly from: string; readonly to: string; readonly nature: string; readonly basis: string },
  Connection,
  | ArgumentsMalformed
  | NotAMember
  | EndUnknown
  | DocumentNotInUse
  | ConnectionSelf
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = assertConnectionImpl;

/** The caller neither asserted (or attached) the connection nor administers. */
export type NotTheAuthor = "not_the_author";

/** Takes a member's connection and a reason, and withdraws it (its author alone), the withdrawal
 *  kept. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
export const withdrawConnection: Op<
  { readonly connection: string; readonly reason: string },
  { readonly connection: RelationshipId },
  ArgumentsMalformed | NotAMember | ConnectionUnknown | NotTheAuthor | TextMalformed,
  "authored"
> = withdrawConnectionImpl;

/** The pair bound by default: 500 pairs, the documents of an entity kept to 32. */
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
export const PAIRS_DEFAULT: 500 = PAIRS_DEFAULTImpl;
/** The most pairs one derivation may be asked for: 5,000, the documents kept to 100. */
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
export const PAIRS_MAX: 5000 = PAIRS_MAXImpl;

/** What one derivation through an entity wrote, as the call's sight reaches: the entity, how many documents it read and
 *  pairs it wrote, the bound applied, and whether the set is cut: by the bound, or by a document not in use. A read of
 *  connections through the entity says it is cut whenever the documents that read's sight reaches are more than the
 *  last derivation's bound keeps, or a pair of those kept is not held, so none is shown as complete. */
export type Derived = {
  readonly entity: EntityId;
  readonly documents: number;
  readonly pairs: number;
  readonly bound: number;
  readonly truncated: boolean;
};

/** The pair bound asked is not a whole number from 1 to `PAIRS_MAX`. */
export type BoundMalformed = "bound_malformed";

/** Takes an entity and a pair bound (or `null` for the pair rule's), and derives now the connections between the
 *  documents that resolve to it, one per pair, each graded by its weaker end's strongest resolution, asserted by the
 *  system on the pair rule's current version, as the scheduler's consumer does for every entity whose resolutions
 *  changed. A pair with a document not released for use is never made: held already, it stays as it was; otherwise it
 *  is left out, and the consumer, which asks again each hour whether the document is released, makes it once it is.
 *  With the pair rule turned off, it derives nothing. A derivation never runs through a declared relation or a
 *  theme. It carries no rung, on the ground of machinery. */
// canon:zzsjev — Two captured documents that resolve to the same entity are connected
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
// canon:0s66kg — Whether pairs stop being materialized above some number of documents is left to measurement
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const deriveThrough: Op<
  { readonly entity: string; readonly bound: number | null },
  Derived,
  ArgumentsMalformed | BoundMalformed | ForeignCode,
  "authored"
> = deriveThroughImpl;

/** A position in the list of derivations made. Made only by `derivationsMade`. Positions only increase, and are no
 *  count: what lies between two of them tells nothing of how many derivations were made. */
// canon:dcw5xt — An id carries no count and is never issued again
export type DerivationPosition = Branded<number, "DerivationPosition">;

/** One derivation through an entity as it was made, by the scheduler's consumer or by `deriveThrough`: its position; the
 *  entity; whose call made it, of what class, and for which run (`null` for a call of none); when; every document it
 *  considered under that call's sight, by id, strongest resolution first, empty where none resolves to the entity; how
 *  many pairs it wrote, none among them; the bound applied; whether that bound kept documents out (`overBound`);
 *  whether a pair was left out for a document not in use (`notInUse`); and the strongest connection it wrote with its
 *  two ends, `null` where it wrote none, or where a document at an end was deleted since, or its file
 *  gave way. It is how the derivation went,
 *  otherwise never rewritten: what stands now is
 *  `connectionsOf`'s to say, and the connection named may since have been replaced. */
// canon:arfq6z — What each level's looks record
export type DerivationMade = {
  readonly position: DerivationPosition;
  readonly entity: EntityId;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly run: Id<string> | null;
  readonly at: Instant;
  readonly documents: readonly DocumentId[];
  readonly pairs: number;
  readonly bound: number;
  readonly overBound: boolean;
  readonly notInUse: boolean;
  readonly strongest: {
    readonly connection: RelationshipId;
    readonly from: DocumentId;
    readonly to: DocumentId;
  } | null;
};

/** Takes the handle, a position (or `null` for the start) and a limit (1 to 500; any other throws), and answers the
 *  derivations made after it, one that found no pair included, oldest first, with the position to read after, which is
 *  the one given where none was made since. One that was never made, the pair rule being off or the entity unknown, is
 *  not in it. Read by the package that hands each derivation to the log of looks, on its own schedule and never inside
 *  the deriving act. It takes no caller and applies no sight, and the documents named may be ones a member may not see
 *  or that were purged since: what is shown of one is for the log to judge, by every document it names. A purge of the
 *  whole store empties the list, and a derivation made since stands after every position given before. */
// canon:arfq6z — What each level's looks record
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const derivationsMade: (
  ties: Ties,
  after: DerivationPosition | null,
  limit: number,
) => { readonly derivations: readonly DerivationMade[]; readonly next: DerivationPosition | null } =
  derivationsMadeImpl;

/** A position in the feed of what ties expunged under a litigation hold, of a type of its own, so that one of another
 *  package's feed is never taken for it. Positions only increase, and are no count. */
export type TiesUnderHoldPosition = Branded<number, "TiesUnderHoldPosition">;

/** One thing expunged while a hold stood, or could not be asked (`DespiteHold` of `kernel/passages`): the strongest
 *  connection of a derivation as made, `over` being `null`, the whole store, since it rests on more than one document;
 *  or what was read out of one file that gave way, `over` being its document, which stays. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type TiesExpungedDespiteHold = DespiteHold<TiesUnderHoldPosition>;

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns those that
 *  went on under a hold, in order, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators. What else ties read out of a document expunged whole goes by the hold on it, and is told of with it.
 *  `next` is the position to read after, the one given where none is returned. In a copy put back each made before reads
 *  `unknown`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const tiesExpungedUnderHold: (
  ties: Ties,
  after: TiesUnderHoldPosition | null,
  limit: number,
) => { readonly expunged: readonly TiesExpungedDespiteHold[]; readonly next: TiesUnderHoldPosition | null } =
  tiesExpungedUnderHoldImpl;

/** The reference named is not one the entity's resolutions hold in that end's document, or a later reading of the
 *  document no longer gives it. */
export type MentionUnknown = "mention_unknown";

/** Takes a derived connection, one of its ends and a reference to the entity read in that end's document, and records
 *  the member's choice of that mention for the end, superseding any earlier choice there, which is kept; the
 *  connection's own pair is never rewritten, and its grade on that end becomes the chosen mention's as it stands at each
 *  read. Once a later reading of the document no longer gives the mention there, the choice has lapsed: the machine's
 *  mention counts again, no other is taken for the one chosen, and `connectionFrom` says so. Given there again by a
 *  reading after, the choice answers again; but one read in a file of the letter that gave way, or in a document since gone, is gone for good, as
 *  `removed` of `EndMentions` tells. Rung: reversible, by choosing again. */
// canon:9rb81p — A connection keeps the reference that determined it on each side
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:qe31gt — Only a signed-in member chooses a mention; a machine credential is refused by name
export const chooseMention: Op<
  { readonly connection: string; readonly end: string; readonly reference: unknown },
  Connection,
  ArgumentsMalformed | CitationRefused | NotAMember | ConnectionUnknown | MentionUnknown,
  "authored"
> = chooseMentionImpl;

/** The rule's key is not one of `SystemRuleKey`. */
export type RuleUnknown = "rule_unknown";
/** The version named is not the rule's current one; the member reads again. */
export type RuleVersionStale = "rule_version_stale";

/** Answers every system rule as held now. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const systemRules: Op<
  Record<string, never>,
  readonly SystemRule[],
  ArgumentsMalformed,
  "look"
> = systemRulesImpl;

/** Takes a rule's key, whether the system asserts on it, the pair bound (for `pair`; `null` otherwise), the version
 *  it revises and the member's reason, and writes the next version as the member's act. Connections already asserted
 *  keep the version they name; the next derivation uses the new one. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const editSystemRule: Op<
  {
    readonly rule: string;
    readonly enabled: boolean;
    readonly pairBound: number | null;
    readonly revises: number;
    readonly reason: string;
  },
  SystemRule,
  ArgumentsMalformed | NotAMember | RuleUnknown | BoundMalformed | RuleVersionStale | TextMalformed,
  "authored"
> = editSystemRuleImpl;

// ---- shared identifiers ----

/** One end of a shared-identifier pair: a document, and the value as it is written there, which the text of the
 *  document's captured content must hold exactly. */
// canon:4c74gj — A connection's grade states how it was established, and nothing else
export type SharedEnd = { readonly document: DocumentId; readonly value: string };

/** A shared-identifier judgment held: the space, the two ends, the verdict and whether it counts, with how the
 *  referent was read, and the connection it made at B when the verdict is `shared`, or `null`. */
// canon:r5ex3z — Grade is improvable
export type SharedJudged = {
  readonly space: IdSpace;
  readonly first: SharedEnd;
  readonly second: SharedEnd;
  readonly judgment: AsJson<PairJudgment>;
  readonly connection: Connection | null;
};

/** The value is not recognized in the space at the end named in the detail. */
export type EndNotInSpace = "end_not_in_space";
/** The text of the captured content of the document named in the detail does not hold the value as written. */
export type ValueNotCaptured = "value_not_captured";
/** Whether the document named in the detail holds the value cannot be told, its text not having been read; it is never
 *  answered as not holding it. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type TextUnread = "text_unread";
/** The document named in the detail holds captured bytes, and no text reader is registered to read them. */
export type TextsUnreadable = "texts_unreadable";

/** Takes a space, two ends and the caller's reading of the referent (or `null`), checks that each end's document is
 *  released for use and then that its captured content holds its value as written (its captured bytes through the text
 *  reader; for a document that holds none, the text the record holds inline), judges the pair with `found/id-spaces`
 *  (the system each end's capture belongs to read first from a member's declaration, else from a host the profiles
 *  measure as naming one origin), holds the judgment, and, where it is `shared`, records a connection at B, asserted by
 *  the system, citing each end's document. A caller's referent reading is labeled the caller's; in the fund space it is
 *  used only where the fund's names differ. It carries no rung, on the ground of an observation. */
// canon:r5ex3z — Grade is improvable
// canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:9rb81p — A connection keeps the reference that determined it on each side
export const judgeSharedIdentifier: Op<
  { readonly space: string; readonly first: unknown; readonly second: unknown; readonly reading: string | null },
  SharedJudged,
  ArgumentsMalformed | EndUnknown | DocumentNotInUse | EndNotInSpace | ValueNotCaptured | TextUnread | TextsUnreadable,
  "authored"
> = judgeSharedIdentifierImpl;

// ---- sources attached to declared relations ----

/** No standing declared relation has that id. */
export type RelationUnknown = "relation_unknown";
/** The passage does not lie in a document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** Takes one of entities' declared relations, one of its two entities (through which the relation is read) and a
 *  passage of a held document that states it, and records the member's attached source: an evidenced connection
 *  between the relation's two entities, graded in its own right at C (a member's reading that a captured passage
 *  states the relation is correspondence, not an identifier matched at both ends), which a walk gives as a hop of its
 *  own beside the declared one; `stepSources` tells which relation it states. The same passage attached again answers
 *  the source held. Rung: reversible, by `withdrawStepSource`. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:4c74gj — A connection's grade states how it was established, and nothing else
export const attachStepSource: Op<
  { readonly relation: string; readonly entity: string; readonly passage: unknown },
  Connection,
  ArgumentsMalformed | CitationRefused | NotAMember | RelationUnknown | PassageUnknown,
  "authored"
> = attachStepSourceImpl;

/** Takes an attached source and a reason, and withdraws it (the member who attached it alone); the
 *  relation then stands as declared alone, unless another source of it stands. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
export const withdrawStepSource: Op<
  { readonly connection: string; readonly reason: string },
  { readonly connection: RelationshipId },
  ArgumentsMalformed | NotAMember | ConnectionUnknown | NotTheAuthor | TextMalformed,
  "authored"
> = withdrawStepSourceImpl;

/** Takes the handle and a declared relation's id, and answers its standing attached sources the call may see. */
export const stepSourcesOf: (ties: Ties, ctx: CallContext, relation: RelationId) => readonly Connection[] =
  stepSourcesOfImpl;

/** The most ids one call of `stepSources` takes, and the most sources of one relation that it tells beside those asked
 *  for by their own ids. */
export const STEPS_ASKED_MAX: 500 = STEPS_ASKED_MAXImpl;
export const STEP_SOURCES_TOLD: 10 = STEP_SOURCES_TOLDImpl;

/** A declared relation as the sources attached to it state it: its id; its kind, `null` where the relation no longer
 *  stands; its standing sources that the call may see, never none, in the order attached: the first
 *  `STEP_SOURCES_TOLD`, and after them any other that was asked for by its own id; and whether there are more of them
 *  that the call may see. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export type StepStated = {
  readonly relation: RelationId;
  readonly kind: RelationKind | null;
  readonly sources: readonly Connection[];
  readonly more: boolean;
};

/** Takes ids, each of a declared relation or of an attached source, and answers each relation that is named, or that a
 *  source named states, once, with its sources. One with no source that the call may see, and an id that is unknown,
 *  withdrawn or not the call's to see, is left out, and nothing says so. Refused `arguments_malformed` over
 *  `STEPS_ASKED_MAX` ids, and `end_unknown` where the relations of a source's entity can't be read. Admitted to a
 *  member's session. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const stepSources: Op<
  { readonly of: readonly string[] },
  { readonly steps: readonly StepStated[] },
  ArgumentsMalformed | EndUnknown,
  "look"
> = stepSourcesImpl;

// ---- an agenda item's membership in a file ----

/** One membership a reading inferred: the agenda item's document, the file's document, and the passage whose position
 *  and containment it was inferred from. */
export type FileMembership = { readonly item: DocumentId; readonly file: DocumentId; readonly basis: CitedPassage };

/** Takes memberships the slice that reads documents inferred from positional text, and holds each as a connection at
 *  C, asserted by the system, labeled machine work and graded as inferred, never as the publisher's own link; each is
 *  derived again when either document is read again. Its two documents, and the basis' own, are released for use. The
 *  scheduler is admitted, since that slice reads what a member asked for in the background. It carries no rung, on the
 *  ground of machinery. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export const recordFileMemberships: Op<
  { readonly memberships: readonly unknown[] },
  readonly Connection[],
  ArgumentsMalformed | CitationRefused | EndUnknown,
  "authored"
> = recordFileMembershipsImpl;

/** Takes memberships as they were recorded (at most as many as `recordFileMemberships` takes), and marks as stale those
 *  that a new reading of the document their basis lies in no longer gives, saying how many it marked: one not held, one
 *  the call may not see whole, or marked already, is passed over. Each still stands and is walked, with its judgments,
 *  and shows the mark until it is recorded again. Called, as that is, by the slice that reads documents. It carries no
 *  rung, on the ground of machinery. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const markFileMembershipsStale: Op<
  { readonly memberships: readonly unknown[] },
  { readonly marked: number },
  ArgumentsMalformed,
  "authored"
> = markFileMembershipsStaleImpl;

/** A member's judgment of an inferred membership: confirmed or rejected, with who, when and why. The latest stands;
 *  the grade does not change. */
export type MembershipJudgment = {
  readonly verdict: "confirmed" | "rejected";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** The verdict is neither `confirmed` nor `rejected`. */
export type VerdictUnknown = "verdict_unknown";

/** Takes an inferred membership, a verdict and a reason, and records the member's judgment. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export const judgeFileMembership: Op<
  { readonly connection: string; readonly verdict: string; readonly reason: string },
  MembershipJudgment,
  ArgumentsMalformed | NotAMember | ConnectionUnknown | VerdictUnknown | TextMalformed,
  "authored"
> = judgeFileMembershipImpl;

// ---- themes ----

/** A theme's id kind: prefix `THEME`, sequential: every theme is answered to every caller, only its memberships in
 *  documents they may not see withheld, so a counter tells nothing hidden. A theme's id is no bundle, content or entity
 *  id, so an edge or an end naming one is told apart by its prefix alone. */
// canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
export const THEME_ID: IdKind<"THEME"> = THEME_IDImpl;

/** A theme's id. */
export type ThemeId = Id<"THEME">;

/** A theme as every reading shows it: its id, name and test as declared (never rewritten), and its declarer's
 *  handle. The declarer's member id and cover are not held here: `kernel/authority`'s member facts give them to an
 *  administrator's session for a handle. */
// canon:d2t410 — Theme
// canon:8989en — Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone
// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
export type Theme = {
  readonly id: ThemeId;
  readonly name: string;
  readonly test: string;
  readonly declarerHandle: string;
  readonly at: Instant;
};

/** A placement in a theme: its target (a document, or a passage of one), whether it is membership (a member's act,
 *  graded as any connection is, walked as `theme_member`) or a hunch (a machine's proposal, ungraded, shown apart and
 *  never membership, never walked), the handle of whoever placed or proposed it, its note, when, and
 *  the proposal it was held as a hunch under (`null` where a member placed it with no hunch standing there for them). At
 *  one target one placement stands for a call: the membership; or where there is none the first hunch it may be told of,
 *  since one that the assistant proposed is told only to a call that sees the project its run was over, and all that the
 *  run had read by then ("on what a machine's words rest", `kernel/work`), until a member takes it up. To any other call
 *  it is as one never made, and keeps nothing from being placed; but what was set aside stops a machine all the same
 *  (`proposeForTheme`). */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export type Placement = {
  readonly theme: ThemeId;
  readonly target: CitedPassage;
  readonly standing: "member" | "hunch";
  readonly grade: Grade | null;
  readonly byHandle: string;
  readonly note: string | null;
  readonly at: Instant;
  readonly proposal: WorkProposalId | null;
} & Unchecked;

/** A placement that was taken out of a theme, and stands in it no more: the placement as it stood; whether it was
 *  `withdrawn`, a membership its placer took out, or `rejected`, a hunch that a member rejected or set aside; the
 *  handle of whoever did it, when, and why, `null` where a hunch was set aside with no reason given. A hunch that a
 *  member took up and placed elsewhere was not taken out, and is none. One rejected or set aside may be taken up later,
 *  by the proposal it names: it is then still told as it was, with `taken`, by whom and when, and counts as taken out
 *  no more. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export type TakenOut = {
  readonly placement: Placement;
  readonly ended: "withdrawn" | "rejected";
  readonly endedByHandle: string;
  readonly endedAt: Instant;
  readonly reason: string | null;
  readonly taken?: { readonly byHandle: string; readonly at: Instant };
};

/** No theme has that id. */
export type ThemeUnknown = "theme_unknown";
/** No placement stands in the theme at that target. */
export type PlacementAbsent = "placement_absent";
/** The caller neither placed the membership nor administers. */
export type NotThePlacer = "not_the_placer";

/** Takes a name and a test, a sentence a document or passage passes or fails, and declares the theme as the member's
 *  act. No machine declares one, and none is anonymous. */
// canon:xwvn6w — A theme is declared by a member, never by a machine, and is never anonymous
// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
export const declareTheme: Op<
  { readonly name: string; readonly test: string },
  Theme,
  ArgumentsMalformed | NotAMember | TextMalformed,
  "authored"
> = declareThemeImpl;

/** Takes a theme, a target and a note (or `null`), and places the target in the theme as the member's act; a hunch
 *  standing there becomes membership. */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
export const placeInTheme: Op<
  { readonly theme: string; readonly target: unknown; readonly note: string | null },
  Placement,
  ArgumentsMalformed | CitationRefused | NotAMember | ThemeUnknown | PassageUnknown | TextMalformed,
  "authored"
> = placeInThemeImpl;

/** What the assistant proposes for a theme: a target and a note. */
export type ThemeProposal = { readonly theme: string; readonly target: CitedPassage; readonly note: string };

/** Where a machine's own words stand in a placement it proposes (`FreeWords` of `kernel/work`, and the rule of its head):
 *  its note. One that a member took up, or whose run had read something that is gone since, is told without it, and is
 *  found by it no more. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const THEME_FREE_WORDS: FreeWords = THEME_FREE_WORDSImpl;

/** What a request for theme placements asks: the theme to propose placements for. */
export type ThemeAsk = { readonly theme: string };

/** The kind of work ties asks for: proposed placements in a theme, received by `proposeForTheme`; accepting one vouches
 *  for no statement. The composition root binds ties' work hold with it. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const THEME_PLACEMENT_WORK: WorkKind<ThemeAsk, ThemeProposal> = THEME_PLACEMENT_WORKImpl;

/** Receives a proposal from the work route that did the asking's work, and holds it as a hunch at its target under its
 *  own new id, apart from membership, which a proposal never changes. Where a placement stands at the target for the
 *  call, it is answered as it is and nothing more is held. Where a member set aside or rejected one of the same place
 *  in the same text (`TextMarkReader`, read as it was set aside), in this document or in another that the call may see,
 *  it is refused, or each run would bring it back, to a machine also where it isn't told of that one (`Placement`), and
 *  then nothing else of it is told: it is proposed again only once the text differs, or in this document
 *  never where nothing tells. For one in a document out of the call's sight nothing is refused, which would tell of it.
 *  A theme's test is never changed, so another test is another theme. A member may still place it, or take up the one
 *  set aside. The assistant's is of the project its run is over, or of none, and one of a project, set aside, bars that
 *  project's runs alone. A machine may give a text of nothing for its note, and a member gives one. */
// canon:y3drm9 — `kernel/work`: how a package asks for work that returns a proposal
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const proposeForTheme: Op<
  Proposed<ThemeProposal>,
  Placement,
  ArgumentsMalformed | CitationRefused | ThemeUnknown | PassageUnknown | TextMalformed | ProposalAside,
  "propose"
> = proposeForThemeImpl;

/** A member set aside or rejected a proposal of this place in the theme, and the text hasn't changed since, or nothing
 *  tells whether it has. */
export type ProposalAside = "proposal_set_aside";

/** No proposal of that id is held, or it was taken up; or it was set aside or rejected, where the act is to set it
 *  aside; or a membership stands at its target, or another hunch, which is taken up in its stead; or it is of something
 *  the caller may not see, or be told of. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposed placement, set aside or rejected or not, and places its content as the member's
 *  act, the uptake kept: the hunch becomes the membership or, where the member's content names another target, ends,
 *  taken up. A membership standing at that target already is answered as it is. One whose note the member was told as a
 *  text of nothing is placed with none, unless they give their own. Rung: reversible, by `withdrawFromTheme`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const acceptThemeProposal: Op<
  Acceptance<ThemeProposal>,
  Placement,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | ThemeUnknown
  | PassageUnknown
  | TextMalformed
  | ProposalUnknown
  | ForeignCode,
  "authored"
> = acceptThemeProposalImpl;

/** Takes a proposed placement and why, or `null` for no reason given, and sets it aside as the member's own act: the
 *  hunch no longer stands, and it is kept with who set it aside, when and why (`readTheme`), until a member takes it
 *  up. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const setAsideThemeProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = setAsideThemeProposalImpl;

/** A proposed placement as `openThemeProposals` answers it: the proposal, the name of its theme, and the level at which
 *  the bound of its passage went unchecked. */
export type OpenThemeProposal = OpenProposal<ThemeProposal> & { readonly themeName: string } & Unchecked;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposed placements that stand as hunches, in whatever theme, or with `aside` of those that a member set aside
 *  or rejected, oldest first; by `about`, those alone of runs over projects or questions named. One in a document that
 *  the call may not see, or that it may not be told of (`Placement`), is neither listed nor counted, and of the open ones
 *  neither is one in whose place another stands for the call. A position is the id of a proposal that the call may be told of; any
 *  other is `position_malformed`, a hidden one's as one never made. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const openThemeProposals: Op<
  ProposalsAsked,
  Page<OpenThemeProposal>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openThemeProposalsImpl;

/** Takes a theme, a target and a reason, and withdraws a membership (its placer alone; an administrator may not) or
 *  rejects a hunch (any member), the act kept: `readTheme` tells who, when and why. */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
export const withdrawFromTheme: Op<
  { readonly theme: string; readonly target: unknown; readonly reason: string },
  { readonly theme: ThemeId },
  ArgumentsMalformed | NotAMember | ThemeUnknown | PlacementAbsent | NotThePlacer | TextMalformed,
  "authored"
> = withdrawFromThemeImpl;

/** Takes words (or `null`), a position and a limit (at most 2,000), and answers a page of themes whose name or test
 *  holds the words, newest first. */
export const themes: Op<
  { readonly words: string | null; readonly after: string | null; readonly limit: number },
  Page<Theme>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = themesImpl;

/** Takes a theme and a limit (at most 2,000), and answers it with its memberships, its hunches and what was taken out,
 *  each apart and never mixed. The first two are in the order placed; what was taken out is the newest first, and has
 *  each time that one target was. Each list is bounded by the limit: `truncated` says whether memberships or hunches were
 *  cut, and `takenOut.truncated` whether what was taken out was. A placement in a document the call cannot see, or a
 *  hunch it may not be told of, is left out uncounted, and no part of the answer tells of it. `removed`
 *  tells of the memberships and of what was taken out, whatever the limit (`Removed` of `substrate/entities`); a hunch that
 *  nobody took up or rejected goes untold. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const readTheme: Op<
  { readonly theme: string; readonly limit: number },
  {
    readonly theme: Theme;
    readonly members: readonly Placement[];
    readonly hunches: readonly Placement[];
    readonly truncated: boolean;
    readonly takenOut: { readonly placements: readonly TakenOut[]; readonly truncated: boolean };
  } & Removed,
  ArgumentsMalformed | ThemeUnknown,
  "look"
> = readThemeImpl;

/** Takes a document, and answers the themes that it, or a passage of it, is placed in or proposed for, each once, by the
 *  first placement: only of placements that the call may be told of. After them come the themes from which something
 *  placed of it went with a passage, as `readTheme` tells of each (`removed`). `connectionsOf` lists no theme. Admitted to a member's session. */
// canon:a91wgz — Document
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const themesOf: Op<
  { readonly document: string },
  { readonly themes: readonly ThemeId[] },
  ArgumentsMalformed | EndUnknown,
  "look"
> = themesOfImpl;

// ---- reads ----

/** Takes an entity or a document, a position and a limit (at most 5,000), and answers a page of its connections,
 *  strongest first. `truncated` says of the whole list, alike on every page, whether it is cut: whether the derivation
 *  through the entity, through one that a connection listed runs through, or through one that the document resolves to
 *  was, as the call's sight reaches it, cut or is incomplete (`Derived`). So a document that the bound left out of every
 *  pair is told that too, and never that it has no connection. A document that names the entity only in a text kept from
 *  the call is not counted among those it reaches. It may still have taken a place within the bound, so that the list is
 *  cut sooner for that caller. That tells nothing of such a text: a list is cut alike for a document hidden from the
 *  caller, for one not released for use, and for one that no derivation has paired yet, and which it was isn't said.
 *  Admits a member's session, the assistant and the
 *  scheduler, for a package that reads the same for everybody: its context sees everything, and a cut list says so to it
 *  as to anyone. `membersOnly` says to every caller that a text may be kept from that a connection through an entity is
 *  left out where only such a text names the entity at an end (`Connection`), whether or not one is: to say it only where
 *  one was would tell whom the text names. `removed` tells of the whole list, on the first page alone, and only a caller
 *  that nothing is ever kept from (`Removed` of `substrate/entities`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export const connectionsOf: Op<
  { readonly of: string; readonly after: string | null; readonly limit: number },
  Page<Connection> & Removed & { readonly truncated: boolean; readonly membersOnly?: true },
  ArgumentsMalformed | EndUnknown | PositionMalformed,
  "look"
> = connectionsOfImpl;

/** A mention of the entity a derived connection runs through, in one end's document: the reference as read; its place,
 *  `null` where the reading names no part of the document; and the grade of its resolution. It is `stale` where a later
 *  reading of the document no longer gives it, and `unchecked` where the record could not tell that its place lies in
 *  the document. */
// canon:zgzxbd — A connection points at the specific mention in each document that established it
export type Mention = {
  readonly reference: Reference;
  readonly place: CitedPassage["extent"] | null;
  readonly grade: Grade;
} & Unchecked &
  Stale;

/** The mentions at one end of a derived connection. `onPoint`: the one that counts there, at the grade the connection
 *  shows for that end. `by`: whether a member chose it, or it is the machine's own selection among those the document
 *  holds, which nobody chose. `machine`: the machine's, the strongest as last derived, kept beside a choice. `lapsed`:
 *  the reference a member chose, where a later reading no longer gives it, so that the machine's counts again; else
 *  `null`. `others`: every other mention of the entity that the document's readings give now, strongest first, at most
 *  100, with whether there are `more`; empty with no more where the document mentions the entity nowhere else. `removed`:
 *  that the mention a member chose here went with a passage removed from the letter, till one is chosen again. Who chose
 *  is not told, as nobody is told who marked a passage. */
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
// canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type EndMentions = {
  readonly onPoint: Mention;
  readonly by: "member" | "machine";
  readonly machine: Mention;
  readonly lapsed: Reference | null;
  readonly others: readonly Mention[];
  readonly more: boolean;
} & Removed;

/** One connection read from one of its ends: the connection, which end that is, and the mentions there, `null` for a
 *  connection made otherwise than through an entity, which rests on no mention. */
export type ConnectionFrom = {
  readonly connection: Connection;
  readonly end: "from" | "to";
  readonly mentions: EndMentions | null;
};

/** Takes the handle, the call's context, a connection's id and the id of one of its ends, and answers the connection
 *  read from that end; or refuses, as one, where no such connection stands, it has no such end, or the call may not see
 *  it whole. A derived connection is held under the id of its last derivation, and an earlier one's is unknown. Worked
 *  out at each asking, synchronously, for any caller. Read by the package that keeps passages, to say what a connection
 *  earns a leg on a part of a document, and by the one that keeps questions. It gives every reference whatever the call,
 *  since grades are worked out by it: whoever answers a call with words it gave, or with whether such a
 *  connection stands, asks `keptFrom` of `intake/text`. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zgzxbd — A connection points at the specific mention in each document that established it
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export const connectionFrom: (
  ties: Ties,
  ctx: CallContext,
  connection: string,
  end: string,
) => Outcome<ConnectionFrom, ConnectionUnknown> = connectionFromImpl;

/** Takes a document and a limit, and answers the connections asserted apart from derivation, as three lists: by
 *  members, by the source, and by containment. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const asserted: Op<
  { readonly document: string; readonly limit: number },
  {
    readonly member: readonly Connection[];
    readonly source: readonly Connection[];
    readonly containment: readonly Connection[];
  },
  ArgumentsMalformed | EndUnknown,
  "look"
> = assertedImpl;

/** An overlap between two people: the node both reach in one hop of the same kind, the two hops, whether the hops'
 *  validities meet at the moment asked (or leave it undetermined), and the size of the shared set: how many others
 *  hold a hop of that kind to that node then. It is a cited fact, never a statement that the two know each other. */
// canon:2ywyyn — Overlap
// canon:bb7se1 — Every overlap carries the size of its shared set
export type Overlap = {
  readonly shared: Id<string>;
  readonly kind: RelationshipKindName;
  readonly hops: readonly [Hop, Hop];
  readonly undetermined: boolean;
  readonly setSize: number;
};

/** Takes two people and a moment, walks one hop from each over the registered overlap kinds through traverse, and
 *  answers every overlap, with every hub met named by its measured size and not walked; and `removed`, what the walks tell went, by
 *  which an overlap may be missing. Derived on read; never stored. */
// canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const overlaps: Op<
  { readonly a: string; readonly b: string; readonly at: string },
  {
    readonly overlaps: readonly Overlap[];
    readonly hubs: readonly {
      readonly node: Id<string>;
      readonly kind: RelationshipKindName;
      readonly setSize: number;
    }[];
  } & Removed,
  ArgumentsMalformed | EndUnknown | ForeignCode,
  "look"
> = overlapsImpl;

// ---- limiting a document afterward ----

/** Takes the handle and the reader of how whatever the record holds stands, and returns the reader by which is told what
 *  here rests on documents that are about to be limited to some projects, by no edge of the record. A connection is seen
 *  only with both its ends and every document it cites. What counts is a member's act that would be lost with them: a
 *  standing connection a member asserted, with an end that goes; a source a member attached to a declared relation, which stands without it; an inferred membership of a file
 *  whose latest judgment confirms it, where part of what it joins stays; and a theme that holds one of the documents, or a
 *  passage of one, as a member placed it. What the system connects by its rules goes with either of its documents and is
 *  not told, a member's choice of mention on it with it, since it says nothing but what the two show together; nor is a
 *  hunch, a rejected membership, or what was withdrawn. A link a source made is an edge, which the record reads for
 *  itself. It answers `null` where how an end of an asserted connection stands can't be told. The composition root gives
 *  it `kernel/passages`' `standsOutside` over the packages whose rows an end may be, gives the reader to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const connectionsResting: (ties: Ties, stands: OutsideReader) => RestingReader = connectionsRestingImpl;
